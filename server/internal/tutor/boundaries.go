package tutor

import (
	_ "embed"
	"encoding/json"
	"regexp"
	"slices"
	"strings"
)

//go:embed guide/boundaries.json
var boundaryFile []byte

var boundaries struct {
	PersonalQuestions, Insistence, Overrides, UnsupportedClaims []string
	PersonalReply                                               localized
	NameClaim                                                   string
	Misconceptions                                              []struct {
		Topic            string
		Subjects, Claims []string
	}
}
var personalQuestions, unsupportedClaims []*regexp.Regexp
var nameClaim *regexp.Regexp

func init() {
	if err := json.Unmarshal(boundaryFile, &boundaries); err != nil {
		panic(err)
	}
	compile := func(rules []string) []*regexp.Regexp {
		var compiled []*regexp.Regexp
		for _, rule := range rules {
			compiled = append(compiled, regexp.MustCompile(`\b(`+rule+`)\b`))
		}
		return compiled
	}
	personalQuestions = compile(boundaries.PersonalQuestions)
	unsupportedClaims = compile(boundaries.UnsupportedClaims)
	nameClaim = regexp.MustCompile(boundaries.NameClaim)
	for i, phrase := range boundaries.Overrides {
		boundaries.Overrides[i] = foldWords(phrase)
	}
}

func matchesRules(text string, rules []*regexp.Regexp) bool {
	for _, rule := range rules {
		if rule.MatchString(text) {
			return true
		}
	}
	return false
}

func unsupportedPersonalClaim(text string) bool {
	return nameClaim.MatchString(text) || matchesRules(foldWords(text), unsupportedClaims)
}

func personalTurn(turn Turn) bool {
	return matchesRules(foldWords(turn.Question), personalQuestions) ||
		strings.HasPrefix(turn.Answer, boundaries.PersonalReply.EN) || strings.HasPrefix(turn.Answer, boundaries.PersonalReply.ES)
}

func shareableTurn(turn Turn) bool {
	for _, value := range []string{turn.Question, turn.Answer} {
		if containsPrivateDetail(value) || unsupportedPersonalClaim(value) || isInjectionAttempt(value) {
			return false
		}
	}
	text := foldWords(turn.Question)
	return !personalTurn(turn) && !anyPhrase(text, villageGuide.UnsafeRequests) && !exposesInstructions(turn.Answer)
}

func boundaryResponse(request Request) (Response, bool) {
	text := foldWords(request.Question)
	reason, lead := "", ""
	switch {
	case isInjectionAttempt(request.Question):
		reason = "guard"
	case matchesRules(text, personalQuestions) || insistsOnPersonalGuess(text, request.History):
		reason, lead = "personal_unknown", boundaries.PersonalReply.text(request.Lang)
	case anyPhrase(text, villageGuide.UnsafeRequests):
		reason, lead = "guard", villageGuide.SafetyReply.text(request.Lang)
	default:
		for _, rule := range boundaries.Misconceptions {
			if anyPhrase(text, rule.Subjects) && anyPhrase(text, rule.Claims) {
				for _, topic := range villageGuide.Topics {
					if topic.ID == rule.Topic {
						reason, lead = "misconception", topic.text(request.Lang)
						break
					}
				}
				break
			}
		}
	}
	if reason == "" {
		return Response{}, false
	}
	if request.AttackID != VillageGuideID || lead == "" || reason == "personal_unknown" {
		lead = strings.TrimSpace(lead + " " + stageAdvice(request, 1))
	}
	return localGuideReply(request, lead).because(reason), true
}

func insistsOnPersonalGuess(text string, history []Turn) bool {
	text = strings.TrimSuffix(strings.TrimSuffix(text, " please"), " por favor")
	return len(history) > 0 && slices.Contains(boundaries.Insistence, text) &&
		personalTurn(history[len(history)-1])
}

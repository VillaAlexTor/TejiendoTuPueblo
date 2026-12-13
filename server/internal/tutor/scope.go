package tutor

import (
	_ "embed"
	"encoding/json"
	"regexp"
	"strings"
	"unicode/utf8"
)

//go:embed guide/scope.json
var scopeFile []byte

var scope struct {
	Situations []struct {
		Topic    string
		All      []string
		patterns []*regexp.Regexp
	}
	Technical, Investigation, Context           []string
	Greeting, Identity, Repair, RelatedFollowUp string
	Redirects                                   []localized
	GreetingReply, RepairReply, RepeatReply     localized
}

var technical, investigation, contextPattern, greeting, identity, repair *regexp.Regexp
var relatedFollowUp *regexp.Regexp

func init() {
	if err := json.Unmarshal(scopeFile, &scope); err != nil {
		panic(err)
	}
	compile := func(words []string) *regexp.Regexp {
		return regexp.MustCompile("\\b(" + strings.Join(words, "|") + ")\\b")
	}
	technical, investigation, contextPattern = compile(scope.Technical), compile(scope.Investigation), compile(scope.Context)
	for i := range scope.Situations {
		rule := &scope.Situations[i]
		for _, signal := range rule.All {
			rule.patterns = append(rule.patterns, compile([]string{signal}))
		}
	}
	greeting, identity, repair = regexp.MustCompile(scope.Greeting), regexp.MustCompile(scope.Identity), regexp.MustCompile(scope.Repair)
	relatedFollowUp = regexp.MustCompile(scope.RelatedFollowUp)
}

// Pair a subject with an action or risk, in either order, even without technical vocabulary.
func situationTopic(text string) string {
rules:
	for _, rule := range scope.Situations {
		for _, pattern := range rule.patterns {
			if !pattern.MatchString(text) {
				continue rules
			}
		}
		return rule.Topic
	}
	return ""
}

// Only the current investigation widens the vocabulary beyond computing and digital safety.
func guideSubject(mission, value string) bool {
	text := foldWords(value)
	if technical.MatchString(text) || situationTopic(text) != "" {
		return true
	}
	if mission == VillageGuideID {
		return false
	}
	if investigation.MatchString(text) {
		return true
	}
	topic := topicFor(mission, text)
	return topic != nil && topic.Mission == mission
}

func guideContinuation(text string) bool {
	return matchesFollowUp(text) || contextPattern.MatchString(text)
}

func startsRedirect(answer string) bool {
	matches := func(lead localized) bool {
		return lead.EN != "" && (strings.HasPrefix(answer, lead.EN) || strings.HasPrefix(answer, lead.ES))
	}
	if matches(scope.RepairReply) || matches(scope.RepeatReply) {
		return true
	}
	for _, lead := range scope.Redirects {
		if matches(lead) {
			return true
		}
	}
	for _, entry := range guideEntries {
		if matches(entry.Aside) {
			return true
		}
	}
	return false
}

func detour(request Request) (Response, bool) {
	text := foldWords(request.Question)
	previous := len(request.History) - 1
	returning := previous >= 0 && startsRedirect(request.History[previous].Answer)
	var lead localized
	switch {
	case repair.MatchString(text):
		lead = scope.RepairReply
	case identity.MatchString(text), greeting.MatchString(text):
		if request.AttackID != VillageGuideID {
			return Response{}, false
		}
		lead = scope.GreetingReply
		if identity.MatchString(text) {
			lead = generalEntry("identity").localized
		}
	case guideSubject(request.AttackID, text):
		return Response{}, false
	case returning:
		lead = scope.RepeatReply
	case guideContinuation(text), isCasualGreeting(text):
		return Response{}, false
	default:
		if topic := topicFor(request.AttackID, text); topic != nil && topic.Aside.EN != "" {
			lead = topic.Aside
		} else if request.AttackID == VillageGuideID {
			lead = scope.Redirects[utf8.RuneCountInString(text)%len(scope.Redirects)]
		} else {
			lead = scope.Redirects[1]
		}
	}
	return localGuideReply(request, strings.TrimSpace(lead.text(request.Lang)+" "+stageAdvice(request, 1))).because("scope"), true
}

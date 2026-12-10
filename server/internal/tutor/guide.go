package tutor

import (
	_ "embed"
	"encoding/json"
	"strings"
	"unicode"
)

//go:embed guide/answers.json
var guideFile []byte

//go:embed guide/intents.json
var intentFile []byte

type localized struct{ EN, ES string }

func (l localized) text(lang string) string {
	if lang == "es" {
		return l.ES
	}
	return l.EN
}

type guideEntry struct {
	localized
	Mission, ID   string
	Words, Stages []string
	Cue, Example  localized
}

var guideEntries []guideEntry
var intents struct{ Direction, Example, Follow, Solution []string }

func init() {
	if err := json.Unmarshal(guideFile, &guideEntries); err != nil {
		panic(err)
	}
	if err := json.Unmarshal(intentFile, &intents); err != nil {
		panic(err)
	}
	for i := range guideEntries {
		for j, w := range guideEntries[i].Words {
			guideEntries[i].Words[j] = foldWords(w)
		}
	}
	for _, list := range [][]string{intents.Direction, intents.Example, intents.Follow, intents.Solution} {
		for j, word := range list {
			list[j] = foldWords(word)
		}
	}
}

var accents = strings.NewReplacer("á", "a", "é", "e", "í", "i", "ó", "o", "ú", "u", "ü", "u", "ñ", "n")

func foldWords(s string) string {
	s = accents.Replace(strings.ToLower(s))
	s = strings.Map(func(r rune) rune {
		if unicode.IsMark(r) {
			return -1
		}
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			return r
		}
		return ' '
	}, s)
	return strings.Join(strings.Fields(s), " ")
}
func hasPhrase(folded, phrase string) bool {
	return strings.Contains(" "+folded+" ", " "+phrase+" ")
}
func anyPhrase(folded string, phrases []string) bool {
	for _, phrase := range phrases {
		if hasPhrase(folded, phrase) {
			return true
		}
	}
	return false
}
func matchesFollowUp(text string) bool {
	text = strings.TrimSuffix(strings.TrimSuffix(text, " please"), " por favor")
	for _, phrase := range intents.Follow {
		if text == phrase {
			return true
		}
	}
	return false
}

func asksForWorkedExample(question string) bool {
	text := foldWords(question)
	if !anyPhrase(text, intents.Example) {
		return false
	}
	return len(strings.Fields(text)) <= 3 || anyPhrase(text, []string{"give me", "show me", "can you give", "could you give", "example of", "another example", "everyday example", "give an example", "dame", "me das", "ponme", "ejemplo de", "puedes darme", "podrias darme", "otro ejemplo"})
}

func topicFor(mission, text string) *guideEntry {
	var best *guideEntry
	score := 0
	for i := range guideEntries {
		entry := &guideEntries[i]
		if entry.Mission != "" && entry.Mission != mission {
			continue
		}
		for _, word := range entry.Words {
			weight := len([]rune(word))
			if entry.Mission != "" {
				weight += 12
			}
			if weight > score && hasPhrase(text, word) {
				best, score = entry, weight
			}
		}
	}
	return best
}

// The browser and the API use the same authored stage cues, concepts and worked examples.
func stageTopic(mission, stage string) *guideEntry {
	var first *guideEntry
	for i := range guideEntries {
		entry := &guideEntries[i]
		if entry.Mission != mission || len(entry.Stages) == 0 {
			continue
		}
		if first == nil {
			first = entry
		}
		for _, name := range entry.Stages {
			if name == stage {
				return entry
			}
		}
	}
	return first
}

func guideTopic(request Request) (*guideEntry, bool) {
	text := foldWords(request.Question)
	topic := topicFor(request.AttackID, text)
	example := anyPhrase(text, intents.Example)
	follow := matchesFollowUp(text)
	if !follow && !example {
		return topic, false
	}
	if topic == nil || follow || topic.ID == "greet" {
		topic = nil
		for i := len(request.History) - 1; i >= 0; i-- {
			previous := topicFor(request.AttackID, foldWords(request.History[i].Question))
			if previous != nil && (previous.Mission != "" || (previous.ID != "repair" && previous.ID != "greet" && previous.ID != "thanks" && previous.ID != "frustration")) {
				topic = previous
				break
			}
		}
	}
	if topic == nil {
		topic = stageTopic(request.AttackID, missionStep(request))
	}
	if topic != nil && len(request.History) > 0 && request.History[len(request.History)-1].Answer == topic.text(request.Lang) {
		example = true
	}
	return topic, example
}

func matchedGuideAnswer(request Request) string {
	topic, example := guideTopic(request)
	if topic == nil {
		return ""
	}
	if topic.ID == "greet" && anyPhrase(foldWords(request.Question), intents.Direction) {
		return ""
	}
	if example && topic.Example.text(request.Lang) != "" {
		return topic.Example.text(request.Lang)
	}
	return topic.text(request.Lang)
}

func stageAdvice(request Request, level int) string {
	entry := stageTopic(request.AttackID, missionStep(request))
	if entry == nil {
		return ""
	}
	switch level {
	case 1:
		return entry.Cue.text(request.Lang)
	case 2:
		return entry.text(request.Lang)
	default:
		return entry.Example.text(request.Lang)
	}
}

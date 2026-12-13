package tutor

import (
	_ "embed"
	"encoding/json"
	"slices"
	"strings"
	"unicode"
)

//go:embed guide/answers.json
var guideFile []byte

//go:embed guide/intents.json
var intentFile []byte

//go:embed guide/village.json
var villageFile []byte

const VillageGuideID = "village_general"

var villageGuide struct {
	Suggestions    map[string][]string
	Topics         []guideEntry
	UnsafeRequests []string
	SafetyReply    localized
	UnknownReply   localized
}

type localized struct{ EN, ES string }

func (l localized) text(lang string) string {
	if lang == "es" {
		return l.ES
	}
	return l.EN
}

type guideEntry struct {
	localized
	Mission, ID                      string
	Words, Stages                    []string
	Cue, Example, Alternative, Aside localized
}

var guideEntries []guideEntry
var intents struct{ Direction, Example, Follow, Solution, ExampleSubject, Reference []string }

func init() {
	if err := json.Unmarshal(guideFile, &guideEntries); err != nil {
		panic(err)
	}
	if err := json.Unmarshal(intentFile, &intents); err != nil {
		panic(err)
	}
	if err := json.Unmarshal(villageFile, &villageGuide); err != nil {
		panic(err)
	}
	for _, topic := range villageGuide.Topics {
		topic.Mission = VillageGuideID
		guideEntries = append(guideEntries, topic)
	}
	for i := range guideEntries {
		for j, w := range guideEntries[i].Words {
			guideEntries[i].Words[j] = foldWords(w)
		}
	}
	for _, list := range [][]string{intents.Direction, intents.Example, intents.Follow, intents.Solution, intents.ExampleSubject, intents.Reference, villageGuide.UnsafeRequests} {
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
	if relatedFollowUp.MatchString(text) {
		return true
	}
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

func namesNewExampleSubject(text string) bool {
	for _, prefix := range intents.ExampleSubject {
		if _, subject, ok := strings.Cut(" "+text, " "+prefix+" "); ok {
			subject = strings.TrimSuffix(strings.TrimSuffix(subject, " please"), " por favor")
			for _, reference := range intents.Reference {
				if reference == subject {
					return false
				}
			}
			return true
		}
	}
	return false
}

func generalEntry(id string) *guideEntry {
	return entryByID("", id)
}

func entryByID(mission, id string) *guideEntry {
	for i := range guideEntries {
		if guideEntries[i].Mission == mission && guideEntries[i].ID == id {
			return &guideEntries[i]
		}
	}
	return nil
}

func priorTopic(request Request, turn Turn) *guideEntry {
	for i := range guideEntries {
		entry := &guideEntries[i]
		if entry.Mission != "" && entry.Mission != request.AttackID {
			continue
		}
		if turn.Answer != "" && (turn.Answer == entry.text(request.Lang) || turn.Answer == entry.Example.text(request.Lang) || turn.Answer == entry.Alternative.text(request.Lang)) {
			return entry
		}
	}
	return topicFor(request.AttackID, foldWords(turn.Question))
}

func workedExample(topic *guideEntry, request Request) string {
	for _, candidate := range []string{topic.Example.text(request.Lang), topic.Alternative.text(request.Lang)} {
		if candidate == "" {
			continue
		}
		seen := false
		for _, turn := range request.History {
			if turn.Answer == candidate {
				seen = true
			}
		}
		if !seen {
			return candidate
		}
	}
	return generalEntry("clarify-example").text(request.Lang)
}

func topicFor(mission, text string) *guideEntry {
	if mission == VillageGuideID {
		if id := situationTopic(text); id != "" {
			return entryByID(mission, id)
		}
	}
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
	if mission == "sixth_thread_transfer" && (best == nil || best.Mission != mission) && situationTopic(text) == "verification" {
		return entryByID(mission, "contact")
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
	if example && topic == nil && namesNewExampleSubject(text) {
		return nil, false
	}
	if !follow && !example {
		return topic, false
	}
	if topic == nil || follow || topic.ID == "greet" {
		topic = nil
		for i := len(request.History) - 1; i >= 0; i-- {
			previous := priorTopic(request, request.History[i])
			if previous != nil && !slices.Contains([]string{"repair", "greet", "thanks", "frustration", "unknown", "clarify-example"}, previous.ID) {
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
	if request.AttackID == VillageGuideID {
		intro := stageTopic(VillageGuideID, "plaza")
		if topic == nil {
			return villageGuide.UnknownReply.text(request.Lang)
		}
		if topic.ID == "plaza" && example && len(request.History) > 0 {
			return intro.text(request.Lang)
		}
		if topic.Aside.text(request.Lang) != "" {
			return topic.Aside.text(request.Lang) + " " + intro.Cue.text(request.Lang)
		}
		if topic.ID == "greet" || topic.ID == "thanks" {
			return intro.Cue.text(request.Lang)
		}
	}
	if topic == nil {
		return ""
	}
	if topic.ID == "greet" && anyPhrase(foldWords(request.Question), intents.Direction) {
		return ""
	}
	if example && topic.Example.text(request.Lang) != "" {
		return workedExample(topic, request)
	}
	if request.Level == 1 && topic.Mission == "seventh_thread_qr_payment" && topic.ID == "payment" {
		return topic.Cue.text(request.Lang)
	}
	return topic.text(request.Lang)
}

// Keep established lesson facts consistent while leaving the player's decision open.
func groundedLessonAnswer(request Request) string {
	topic := topicFor(request.AttackID, foldWords(request.Question))
	if topic == nil {
		return ""
	}
	if topic.Mission == "fourth_thread_cia" && (topic.ID == "record-accuracy" || topic.ID == "access-rights") {
		return topic.text(request.Lang)
	}
	if request.Level != 1 {
		return ""
	}
	switch {
	case topic.Mission == "fifth_thread_phishing" && topic.ID == "sender",
		topic.Mission == "third_piece_device_basics" && topic.ID == "permission",
		topic.Mission == "second_thread_cookie" && topic.ID == "preference":
		return topic.text(request.Lang)
	case topic.Mission == "seventh_thread_qr_payment" && topic.ID == "payment":
		return topic.Cue.text(request.Lang)
	}
	return ""
}

func safeTransferResponse(request Request, topic *guideEntry) Response {
	if topic != nil && topic.Mission == request.AttackID {
		return localGuideReply(request, matchedGuideAnswer(request))
	}
	return localGuideReply(request, stageTopic(request.AttackID, "decision").Cue.text(request.Lang))
}

func transferAside(request Request, topic *guideEntry) Response {
	if topic != nil && topic.Mission == request.AttackID {
		return safeTransferResponse(request, topic)
	}
	return contextualAside(request, topic)
}

func contextualAside(request Request, topic *guideEntry) Response {
	if topic == nil || topic.Aside.text(request.Lang) == "" {
		topic = generalEntry("unknown")
	}
	cue := stageAdvice(request, 1)
	return localGuideReply(request, topic.Aside.text(request.Lang)+" "+cue)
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

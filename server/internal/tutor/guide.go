package tutor

import (
	_ "embed"
	"encoding/json"
	"strings"
	"unicode"
)

//go:embed guide/answers.json
var guideFile []byte

type guideEntry struct {
	Mission string
	Words   []string
	EN      string
	ES      string
}

var guideEntries = func() []guideEntry {
	var entries []guideEntry
	if err := json.Unmarshal(guideFile, &entries); err != nil {
		panic(err)
	}
	return entries
}()

// The browser bundles the same curated answers for a completely disconnected game.
func matchedGuideAnswer(request Request) string {
	folded := strings.NewReplacer("á", "a", "é", "e", "í", "i", "ó", "o", "ú", "u", "ü", "u", "ñ", "n").Replace(normalizeQuestion(request.Question))
	q := strings.Map(func(r rune) rune {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			return r
		}
		return ' '
	}, folded)
	q = " " + strings.Join(strings.Fields(q), " ") + " "
	score := 0
	answer := ""
	for _, entry := range guideEntries {
		if entry.Mission != "" && entry.Mission != request.AttackID {
			continue
		}
		for _, word := range entry.Words {
			weight := len(word)
			if entry.Mission != "" {
				weight += 12
			}
			if weight <= score || !strings.Contains(q, " "+word+" ") {
				continue
			}
			score = weight
			answer = entry.EN
			if request.Lang == "es" {
				answer = entry.ES
			}
		}
	}
	return answer
}

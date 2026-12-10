package tutor

import (
	_ "embed"
	"encoding/json"
	"regexp"
	"strconv"
)

//go:embed guide/privacy.json
var privacyFile []byte

var privacy struct {
	Patterns []string
	Reply    localized
}
var privatePatterns []*regexp.Regexp

func init() {
	if err := json.Unmarshal(privacyFile, &privacy); err != nil {
		panic(err)
	}
	for _, pattern := range privacy.Patterns {
		privatePatterns = append(privatePatterns, regexp.MustCompile("(?i)"+pattern))
	}
}

func containsPrivateDetail(text string) bool {
	for _, pattern := range privatePatterns {
		if pattern.MatchString(text) {
			return true
		}
	}
	return false
}

// Observations normally come from the game. Older and custom clients may also
// submit strings in nested observations. Check those before any provider call.
func privateObservation(value any) bool {
	switch v := value.(type) {
	case string:
		return containsPrivateDetail(v)
	case map[string]any:
		for key, item := range v {
			if text, ok := item.(string); ok && containsPrivateDetail(key+"="+text) {
				return true
			}
			if containsPrivateDetail(key) || privateObservation(item) {
				return true
			}
		}
	case []any:
		for _, item := range v {
			if privateObservation(item) {
				return true
			}
		}
	case []string:
		for _, text := range v {
			if containsPrivateDetail(text) {
				return true
			}
		}
	case float64:
		return v >= 1e12 && containsPrivateDetail(strconv.FormatFloat(v, 'f', -1, 64))
	}
	return false
}

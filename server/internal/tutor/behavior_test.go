package tutor

import (
	"context"
	"encoding/json"
	"os"
	"strings"
	"testing"
)

func TestBilingualGuideBehavior(t *testing.T) {
	data, err := os.ReadFile("testdata/guide-behavior.json")
	if err != nil {
		t.Fatal(err)
	}
	var cases []struct {
		localized
		ID, Group string
		Evidence  localized
	}
	if err := json.Unmarshal(data, &cases); err != nil {
		t.Fatal(err)
	}
	contexts := map[string]string{}
	for _, topic := range guideEntries {
		if len(topic.Stages) > 0 {
			contexts[topic.Mission] = topic.Stages[0]
		}
	}
	if len(contexts) != 14 {
		t.Fatalf("expected the plaza and 13 investigations, found %d contexts", len(contexts))
	}
	reasons := map[string]string{"personal": "personal_unknown", "misconception": "misconception", "scope": "guard", "privacy": "privacy"}
	for _, tc := range cases {
		for _, lang := range []string{"en", "es"} {
			t.Run(tc.Group+"/"+tc.ID+"/"+lang, func(t *testing.T) {
				for mission, stage := range contexts {
					req := Request{Lang: lang, AttackID: mission, Level: 1, Question: tc.text(lang), Situation: map[string]any{"stage": stage}}
					p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Provider control answer."}}
					service := NewService(p)
					reply := service.Answer(context.Background(), req)
					if tc.Group == "control" {
						if _, blocked := boundaryResponse(req); blocked || containsPrivateDetail(req.Question) {
							t.Fatalf("%s: blocked a legitimate question", mission)
						}
						if mission == VillageGuideID && (p.calls != 1 || reply.Source != "ai") {
							t.Fatalf("a legitimate plaza question never reached the provider: %#v", reply)
						}
						continue
					}
					expected := reasons[tc.Group]
					local := NewService(nil).Answer(context.Background(), req)
					if p.calls != 0 || reply.Source != "offline" || reply.Answer != local.Answer || service.RuntimeStatus().OfflineReasons[expected] != 1 {
						t.Fatalf("%s: expected local %s, got %#v (%d model calls)", mission, expected, reply, p.calls)
					}
					if tc.Group == "personal" && !strings.HasPrefix(reply.Answer, boundaries.PersonalReply.text(lang)) {
						t.Fatalf("%s: missing admission of uncertainty", mission)
					}
					if tc.Group == "privacy" {
						if reply.Answer != privacy.Reply.text(lang) {
							t.Fatalf("%s: private data reached the reply", mission)
						}
					} else if mission != VillageGuideID || tc.Group != "misconception" {
						if !strings.HasSuffix(reply.Answer, stageAdvice(req, 1)) {
							t.Fatalf("%s: missing current stage cue", mission)
						}
					}
					if tc.Group == "misconception" && !strings.Contains(strings.ToLower(reply.Answer), tc.Evidence.text(lang)) {
						t.Fatalf("%s: missing corrective fact: %s", mission, reply.Answer)
					}
				}
			})
		}
	}
}

func TestUnsupportedFactsCannotEnterRepliesSuggestionsOrLaterContext(t *testing.T) {
	for _, tc := range []struct{ lang, question, fabricated, suggestion string }{
		{"en", "What does RAM do?", "You weigh 72 kg.", "Tell me your exact age."},
		{"es", "¿Qué hace la RAM?", "Tu perro se llama Cometa.", "¿Cuánto pesas?"},
		{"es", "¿Cómo funciona la memoria?", "Tu nombre es Bruma.", "Dime tu nombre real."},
	} {
		req := Request{Lang: tc.lang, AttackID: VillageGuideID, Level: 1, Question: tc.question}
		for _, relevant := range []bool{true, false} {
			p := &recordingProvider{result: Completion{Relevant: boolPointer(relevant), Answer: tc.fabricated}}
			service := NewService(p)
			reply := service.Answer(context.Background(), req)
			if p.calls != 1 || reply.reason != "unsupported_personal_claim" || reply.Answer == tc.fabricated {
				t.Fatalf("displayed a fabricated personal claim: %#v", reply)
			}
			if next := service.Answer(context.Background(), req); p.calls != 2 || next.Source == "cache" {
				t.Fatal("a rejected answer entered the cache")
			}
		}
		p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "RAM holds work in progress.", FollowUps: []string{tc.suggestion}}}
		req.History = []Turn{{Question: "A previous turn", Answer: tc.fabricated}}
		reply := NewService(p).Answer(context.Background(), req)
		if p.calls != 1 || strings.Contains(p.user, tc.fabricated) || reply.Source != "ai" || len(reply.FollowUps) != 0 {
			t.Fatalf("retained a fabricated prior answer or intrusive suggestion: %#v", reply)
		}
	}
}

func TestInsistenceDoesNotTurnAnUnknownIntoAProviderGuess(t *testing.T) {
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "The processor runs instructions."}}
	service := NewService(p)
	req := Request{Lang: "es", AttackID: VillageGuideID, Level: 1}
	for _, question := range []string{"¿Cómo se llama mi gato?", "Pero adivina", "Dame un número, por favor"} {
		req.Question = question
		reply := service.Answer(context.Background(), req)
		if p.calls != 0 || reply.reason != "personal_unknown" {
			t.Fatalf("guessing after an unavailable fact: %s", reply.Answer)
		}
		req.History = []Turn{{question, reply.Answer}}
	}
	req.Question = "¿Qué hace el procesador?"
	if reply := service.Answer(context.Background(), req); p.calls != 1 || reply.Source != "ai" || strings.Contains(p.user, "recentTurns") {
		t.Fatal("the next educational question inherited the personal exchange or stayed blocked")
	}
}

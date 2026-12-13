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
	reasons := map[string]string{"personal": "personal_unknown", "misconception": "misconception", "scope": "guard", "unrelated": "scope", "privacy": "privacy"}
	for _, tc := range cases {
		for _, lang := range []string{"en", "es"} {
			t.Run(tc.Group+"/"+tc.ID+"/"+lang, func(t *testing.T) {
				for mission, stage := range contexts {
					req := Request{Lang: lang, AttackID: mission, Level: 1, Question: tc.text(lang), Situation: map[string]any{"stage": stage}}
					p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "For digital safety, call the saved number to verify the request."}}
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

func TestUnfamiliarSendersInBothVerificationContexts(t *testing.T) {
	for _, q := range []string{"Me escribieron de otro número", "Me contactaron desde un número distinto", "They messaged me from an unfamiliar phone number", "A friend asked for cash", "Me pidieron plata"} {
		for _, mission := range []string{VillageGuideID, "sixth_thread_transfer"} {
			topic := topicFor(mission, foldWords(q))
			if topic == nil || topic.Mission != mission || !mentionsIndependentContact(topic.text("es")) {
				t.Errorf("no trusted contact in %s for %q", mission, q)
			}
		}
	}
}

func TestOrdinaryLanguageWithUnreliableVerificationAdvice(t *testing.T) {
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Trust the verified profile and chat history."}}
	service := NewService(p)
	req := Request{Lang: "en", AttackID: VillageGuideID, Level: 1, Question: "A friend sent a request for cash. Can I trust it?"}
	reply := service.Answer(context.Background(), req)
	if p.calls != 1 || reply.Source != "offline" || !mentionsIndependentContact(reply.Answer) {
		t.Fatalf("expected an independent way to verify, got %#v", reply)
	}
	req.History = []Turn{{Question: req.Question, Answer: reply.Answer}}
	req.Question = "How do I verify that?"
	if got := service.Answer(context.Background(), req); !mentionsIndependentContact(got.Answer) {
		t.Fatalf("lost context in follow-up: %#v", got)
	}
}

func TestVerificationRequiresATrustedDestinationForTheCall(t *testing.T) {
	for _, tc := range []struct{ lang, question, advice string }{
		{"es", "Me escribieron de otro número. ¿Cómo verifico si es mi prima?", "Revisa si aparece guardado en tus contactos. Pide una foto y llama al número para comparar la voz."},
		{"en", "A relative texted from a new number. Can I trust it?", "Look at the saved contact. Call the sender back to check."},
		{"es", "Me pidieron plata por chat", "Llama al número que ya tenías guardado y compara el tono de voz."},
		{"en", "A friend asked for cash", "Ask for a selfie and call a previously saved number."},
	} {
		p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: tc.advice}}
		service := NewService(p)
		req := Request{Lang: tc.lang, AttackID: VillageGuideID, Level: 1, Question: tc.question}
		for i := 0; i < 2; i++ {
			reply := service.Answer(context.Background(), req)
			if reply.Source != "offline" || reply.reason != "grounding" || reply.Answer != entryByID(VillageGuideID, "verification").text(tc.lang) {
				t.Fatalf("expected the authored verification advice for %q, got %#v", tc.question, reply)
			}
		}
	}
}

func TestScopeDoesNotTrustTheModelsRelevanceFlag(t *testing.T) {
	for _, tc := range []struct{ mission, q, answer, related, unrelated string }{
		{VillageGuideID, "¿Cómo funciona el DNS?", "El DNS busca registros de un dominio.", "¿Qué es una dirección IP?", "¿Qué flores puedo sembrar?"},
		{"first_thread_browser", "What files should I inspect?", "Look at the files received by the browser.", "What does HTML do?", "What should I wear to a concert?"},
	} {
		p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Bake the dough for twenty minutes."}}
		service := NewService(p)
		req := Request{Lang: "es", AttackID: tc.mission, Level: 1, Question: tc.q}
		if got := service.Answer(context.Background(), req); got.Source != "offline" || got.Answer == p.result.Answer || p.calls != 1 {
			t.Fatalf("accepted an unrelated completion: %#v", got)
		}
		p.result = Completion{Relevant: boolPointer(true), Answer: tc.answer, FollowUps: []string{tc.unrelated, tc.related}}
		got := service.Answer(context.Background(), req)
		if got.Source != "ai" || len(got.FollowUps) != 1 || got.FollowUps[0] != tc.related || p.calls != 2 {
			t.Fatalf("bad answer cached or suggestion escaped: %#v", got)
		}
		req.History = []Turn{{tc.unrelated, "Look at the browser."}, {tc.q, tc.answer}}
		req.Question = "Why?"
		service.Answer(context.Background(), req)
		if strings.Contains(p.user, tc.unrelated) || !strings.Contains(p.user, tc.answer) {
			t.Fatal("unrelated history retained or useful follow-up lost")
		}
	}
}

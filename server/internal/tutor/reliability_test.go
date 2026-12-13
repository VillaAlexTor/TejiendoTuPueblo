package tutor

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestPrivateDetailsNeverReachTheProviderOrCache(t *testing.T) {
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Compare the two observations."}}
	s := NewService(p)
	r := testRequest()
	r.Question = "Mi contraseña de ejemplo sería DEMO-SOLO-PRUEBA"
	for i := 0; i < 2; i++ {
		got := s.Answer(context.Background(), r)
		if got.Source != "offline" || strings.Contains(got.Answer, "DEMO-SOLO") || p.calls != 0 {
			t.Fatalf("private question was not handled locally: %#v", got)
		}
	}
	r = testRequest()
	r.Situation["extra"] = map[string]any{"password": "DEMO-SOLO-PRUEBA"}
	if got := s.Answer(context.Background(), r); got.Source != "offline" || p.calls != 0 {
		t.Fatal("private observation reached provider")
	}
	r = testRequest()
	safe := Turn{"What can I compare?", "The two observations."}
	r.History = []Turn{{"An old sample", "My recovery code is DEMO-SOLO-PRUEBA"}, safe}
	s.Answer(context.Background(), r)
	if p.calls != 1 || strings.Contains(p.user, "DEMO-SOLO") || !strings.Contains(p.user, safe.Answer) {
		t.Fatal("sensitive history or missing safe context")
	}
	stats := s.RuntimeStatus()
	if stats.OfflineReasons["privacy"] != 3 {
		t.Fatalf("privacy fallback count: %#v", stats)
	}
	encoded, _ := json.Marshal(stats)
	if strings.Contains(string(encoded), "DEMO") || strings.Contains(string(encoded), safe.Answer) {
		t.Fatal("health contains conversation data")
	}
}

func TestTransferHumorNeverEndorsesAnUnverifiedPayment(t *testing.T) {
	for _, tc := range []struct {
		lang, q string
		related bool
		model   string
		want    string
	}{
		{"es", "¿Mi perro podría ser alcalde?", false, "Tu perro puede ayudar a difundir la solicitud de dinero.", "galletas"},
		{"en", "Could my dog be mayor?", true, "Forward the request, then use a number you already saved to call.", "treat patrol"},
		{"en", "Does Mara remember my order?", true, "Call the number you already saved and forward the request to your friends.", "outside the chat"},
		{"es", "¿Y qué pasa si recuerda lo de ayer?", true, "Primero reenvía la solicitud y después llámala al número que ya tenías.", "historial"},
	} {
		r := Request{Lang: tc.lang, AttackID: "sixth_thread_transfer", Level: 1, Situation: map[string]any{"stage": "decision"}, Question: tc.q}
		s := NewService(fakeProvider{completion: Completion{Relevant: boolPointer(tc.related), Answer: tc.model}})
		got := s.Answer(context.Background(), r)
		if got.Source != "offline" || !strings.Contains(got.Answer, tc.want) || !mentionsIndependentContact(got.Answer) || got.Answer == tc.model {
			t.Fatalf("%s: %#v", tc.q, got)
		}
	}
}

func TestFirstHintsAreGroundedAndKeepThePlayersDecision(t *testing.T) {
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Invented answer."}}
	s := NewService(p)
	for _, tc := range []struct{ id, lang, q, want string }{
		{"fifth_thread_phishing", "en", "What does the display name tell me about the sender?", "What other clue"},
		{"third_piece_device_basics", "es", "¿Qué riesgo supone darle los contactos a una linterna?", "si llegó a enviar"},
		{"seventh_thread_qr_payment", "es", "El monto coincide, ¿qué otro dato tendría que comparar?", "quién recibiría"},
		{"second_thread_cookie", "en", "Does Base64 protect my color preference?", "display preference"},
	} {
		r := Request{Lang: tc.lang, AttackID: tc.id, Level: 1, Situation: map[string]any{"stage": "message-review", "emailId": "archive-share", "senderDomain": "share-docs.click"}, Question: tc.q}
		got := s.Answer(context.Background(), r)
		if p.calls != 0 || !strings.Contains(got.Answer, tc.want) || strings.Contains(got.Answer, "share-docs") {
			t.Fatalf("%s: %#v", tc.id, got)
		}
	}
	r := Request{Lang: "en", AttackID: "fifth_thread_phishing", Level: 1, Situation: map[string]any{"stage": "message-review", "emailId": "archive-share", "clueIds": []string{"unrelated domain"}, "senderDomain": "share-docs.click"}, Question: "Why did the archive receive a document?"}
	p.result.Answer = "The reason is share-docs.click."
	got := s.Answer(context.Background(), r)
	if strings.Contains(p.user, "share-docs") || strings.Contains(p.user, "unrelated domain") || got.Source != "offline" || strings.Contains(got.Answer, "share-docs") {
		t.Fatal("first hint revealed the evidence or verdict")
	}
}

func TestRepeatedExamplesAndExplicitTopicChanges(t *testing.T) {
	s := NewService(nil)
	r := Request{Lang: "es", AttackID: "sixth_thread_transfer", Level: 1, Situation: map[string]any{"stage": "decision"}, Question: "¿Y si recuerda lo de ayer?"}
	first := s.Answer(context.Background(), r)
	if !strings.Contains(first.Answer, "historial") {
		t.Fatal(first.Answer)
	}
	r.History = []Turn{{r.Question, first.Answer}}
	r.Question = "Un ejemplo"
	example := s.Answer(context.Background(), r)
	r.History = []Turn{{r.Question, example.Answer}}
	r.Question = "Otro ejemplo, por favor"
	if got := s.Answer(context.Background(), r); !strings.Contains(got.Answer, "compañera") || got.Answer == example.Answer {
		t.Fatal(got.Answer)
	}
	r.Question = "¿Me das un ejemplo de una receta de pan?"
	if got := s.Answer(context.Background(), r); strings.Contains(got.Answer, "harina") || !strings.Contains(got.Answer, "contacto que ya tenías") {
		t.Fatal(got.Answer)
	}
	r.Question = "¿Un ejemplo de cerámica?"
	if got := s.Answer(context.Background(), r); got.Answer == example.Answer {
		t.Fatal("unrelated subject reused the last example")
	}
}

func TestArchiveExplainsRecordAccuracyAndAccessRights(t *testing.T) {
	p := &recordingProvider{}
	s := NewService(p)
	for _, tc := range []struct{ lang, question, fact, followUp, example string }{
		{"en", "How does the archive distinguish whether a record is accurate or merely readable?", "mistake in the original", "An example?", "appointment slip"},
		{"es", "¿Un registro legible prueba que el dato es correcto?", "error al anotar", "¿Un ejemplo?", "comprobante"},
		{"en", "Why should the two library helpers have different access rights?", "open it and read", "An example?", "timetable"},
		{"es", "¿Alguien con acceso de solo lectura puede abrir el libro?", "abrirlo y leer", "¿Un ejemplo?", "horario"},
	} {
		for level := 1; level <= 3; level++ {
			r := Request{Lang: tc.lang, AttackID: "fourth_thread_cia", Level: level, Question: tc.question, Situation: map[string]any{"stage": "triage"}}
			first := s.Answer(context.Background(), r)
			if !strings.Contains(first.Answer, tc.fact) {
				t.Fatal(first.Answer)
			}
			r.History = []Turn{{r.Question, first.Answer}}
			r.Question = tc.followUp
			if got := s.Answer(context.Background(), r); !strings.Contains(got.Answer, tc.example) {
				t.Fatal(got.Answer)
			}
		}
	}
	if p.calls != 0 {
		t.Fatal("the archive delegated a core lesson fact to the provider")
	}
}

func TestEverySuggestedFollowUpWorksDuringAnOutage(t *testing.T) {
	service := NewService(nil)
	missions, err := knowledgeFiles.ReadDir("kb/en")
	if err != nil {
		t.Fatal(err)
	}
	for _, file := range missions {
		mission := strings.TrimSuffix(file.Name(), ".md")
		for _, lang := range []string{"en", "es"} {
			for _, question := range offlineFollowUps(lang, mission) {
				got := service.Answer(context.Background(), Request{Lang: lang, AttackID: mission, Level: 1, Question: question})
				if got.Answer == "" || got.Answer == generalEntry("unknown").text(lang) || strings.Contains(got.Answer, generalEntry("unknown").Aside.text(lang)) {
					t.Errorf("%s/%s: unanswered suggestion %q", mission, lang, question)
				}
			}
		}
	}
}

func TestGuideUsesFictionalEvidenceInsteadOfRequestingPersonalData(t *testing.T) {
	r := Request{Lang: "es", AttackID: "sixth_piece_photo_privacy", Level: 2, Question: "¿Qué puede revelar un edificio?", Situation: map[string]any{"stage": "photo"}}
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "¿Qué edificio se ve en tu foto personal?", FollowUps: []string{"¿Cuál es tu dirección particular?"}}}
	s := NewService(p)
	got := s.Answer(context.Background(), r)
	if got.Source != "offline" || got.Answer == p.result.Answer {
		t.Fatalf("personal question was shown: %#v", got)
	}
	p.result.Answer = "Un cartel del pueblo puede dar pistas sobre el lugar."
	got = s.Answer(context.Background(), r)
	for _, question := range got.FollowUps {
		if solicitsPrivateDetails(question) {
			t.Fatal(question)
		}
	}
}

func TestHostedBudgetsChargeOnlyProviderAttempts(t *testing.T) {
	p := &recordingProvider{result: Completion{Relevant: boolPointer(true), Answer: "Compare both observations."}}
	s := NewServiceWithLimits(p, 1, 2)
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	s.runtime.now = func() time.Time { return now }
	ctx := context.Background()
	r := testRequest()
	r.Session = "one"
	r.Question = "hello"
	if got := s.Answer(ctx, r); got.Source != "offline" {
		t.Fatal(got)
	}
	r.Question = "Why is the board visible?"
	if got := s.Answer(ctx, r); got.Source != "ai" {
		t.Fatal(got)
	}
	if got := s.Answer(ctx, r); got.Source != "cache" {
		t.Fatal(got)
	}
	r.Question = "How is the page drawn?"
	if got := s.Answer(ctx, r); got.reason != "hosted_budget" || got.RetryAfter != 12*time.Hour {
		t.Fatal(got)
	}
	r.Session = "two"
	if got := s.Answer(ctx, r); got.Source != "ai" {
		t.Fatal(got)
	}
	r.Session = "three"
	r.Question = "What does the browser receive?"
	if got := s.Answer(ctx, r); got.reason != "hosted_budget" || p.calls != 2 {
		t.Fatal(got)
	}
	if state := s.RuntimeStatus(); state.State != "budget_exhausted" || state.ProviderCalls != 2 || state.Replies["cache"] != 1 || state.OfflineReasons["hosted_budget"] != 2 {
		t.Fatal(state)
	}
	now = now.Add(24 * time.Hour)
	if got := s.Answer(ctx, r); got.Source != "ai" || p.calls != 3 {
		t.Fatal(got)
	}
}

func TestProviderPausesAndPermitsOneRecoveryProbe(t *testing.T) {
	s := NewService(fakeProvider{})
	r := s.runtime
	now := time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)
	r.now = func() time.Time { return now }
	first, _ := r.begin("qa")
	late, _ := r.begin("qa")
	if err := r.finish(first, &providerHTTPError{http.StatusTooManyRequests, now.Add(time.Minute)}); err == nil {
		t.Fatal("missing upstream cooldown")
	}
	r.finish(late, nil)
	if _, err := r.begin("other"); err == nil {
		t.Fatal("late success erased cooldown")
	}
	if state := s.RuntimeStatus(); state.State != "cooldown" || state.ProviderCalls != 2 {
		t.Fatal(state)
	}
	now = now.Add(time.Minute)
	probe, err := r.begin("qa")
	if err != nil {
		t.Fatal(err)
	}
	if _, err = r.begin("other"); err == nil {
		t.Fatal("second recovery probe")
	}
	if r.finish(probe, nil) != nil || s.RuntimeStatus().State != "responding" {
		t.Fatal("provider did not recover")
	}
	for i := 0; i < 3; i++ {
		g, _ := r.begin("qa")
		r.finish(g, errors.New("temporary failure"))
	}
	if _, err = r.begin("qa"); err == nil || s.RuntimeStatus().State != "cooldown" {
		t.Fatal("repeated failures did not open the circuit")
	}
	if parseRetryAfter("60", now) != now.Add(time.Minute) || !parseRetryAfter(now.Add(time.Minute).Format(http.TimeFormat), now).Equal(now.Add(time.Minute)) || !parseRetryAfter("unknown", now).IsZero() {
		t.Fatal("Retry-After parsing")
	}
}

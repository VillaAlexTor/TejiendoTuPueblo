package tutor

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"testing"
)

type fakeProvider struct {
	completion Completion
	err        error
}

type testTransport func(*http.Request) (*http.Response, error)

func (f testTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestGroqCompletionBudget(t *testing.T) {
	for _, tc := range []struct {
		model, effort string
		budget        int
	}{{"openai/gpt-oss-20b", "low", 300}, {"standard-chat", "", 220}} {
		t.Run(tc.model, func(t *testing.T) {
			client := &http.Client{Transport: testTransport(func(r *http.Request) (*http.Response, error) {
				var payload struct {
					Model  string `json:"model"`
					Effort string `json:"reasoning_effort"`
					Budget int    `json:"max_completion_tokens"`
				}
				if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
					t.Fatal(err)
				}
				if payload.Model != tc.model || payload.Effort != tc.effort || payload.Budget != tc.budget {
					t.Fatalf("unexpected completion settings: %#v", payload)
				}
				const body = `{"choices":[{"finish_reason":"stop","message":{"content":"{\"relevant\":true,\"answer\":\"Check the sender.\"}"}}]}`
				return &http.Response{StatusCode: http.StatusOK, Body: io.NopCloser(strings.NewReader(body))}, nil
			})}
			provider, err := NewGroqProvider("test", tc.model, "", client)
			if err != nil {
				t.Fatal(err)
			}
			completion, err := provider.Complete(context.Background(), "Return JSON.", "What should I check?")
			if err != nil || completion.Answer != "Check the sender." {
				t.Fatalf("unexpected guide response: %#v, %v", completion, err)
			}
		})
	}
}

func (provider fakeProvider) Complete(context.Context, string, string) (Completion, error) {
	return provider.completion, provider.err
}

func boolPointer(value bool) *bool {
	return &value
}

type sequenceProvider struct {
	completions []Completion
	calls       int
}

func (provider *sequenceProvider) Complete(context.Context, string, string) (Completion, error) {
	completion := provider.completions[provider.calls]
	provider.calls++
	return completion, nil
}

func testRequest() Request {
	return Request{
		Lang:     "en",
		AttackID: "first_thread_browser",
		Level:    1,
		Situation: map[string]any{
			"nextFragment": "client",
		},
		Question: "What should I inspect?",
	}
}

func TestGuideMatchesTopicRatherThanQuestionNumber(t *testing.T) {
	service := NewService(nil)
	for _, tc := range []struct{ question, want string }{
		{"¿Por qué me meten tanta presión?", "cuenta regresiva"},
		{"¿Qué miro en el remitente?", "arroba"},
		{"¿Me das un ejemplo de JSON?", `{"color":"verde"}`},
	} {
		request := Request{Lang: "es", AttackID: "fifth_thread_phishing", Level: 1, Question: tc.question}
		if got := service.Answer(context.Background(), request).Answer; !strings.Contains(got, tc.want) {
			t.Errorf("%q: %q", tc.question, got)
		}
	}
}

func TestServiceUsesAIAndCachesSafeAnswers(t *testing.T) {
	provider := fakeProvider{completion: Completion{
		Relevant:  boolPointer(true),
		Answer:    "Compare the visible page with the files received by the browser.",
		FollowUps: []string{"Which file defines structure?"},
	}}
	service := NewService(provider)

	first := service.Answer(context.Background(), testRequest())
	second := service.Answer(context.Background(), testRequest())

	if first.Source != "ai" || second.Source != "cache" {
		t.Fatalf("expected ai then cache, got %q then %q", first.Source, second.Source)
	}
}

func TestServiceFallsBackWhenProviderFails(t *testing.T) {
	service := NewService(fakeProvider{err: errors.New("unavailable")})
	response := service.Answer(context.Background(), testRequest())

	if response.Source != "offline" || response.Answer == "" {
		t.Fatalf("expected an offline answer, got %#v", response)
	}
}

func TestServiceUsesCookieSpecificOfflineGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "second_thread_cookie"
	request.Level = 2
	request.Situation = map[string]any{"stage": "decode"}
	request.Question = "¿Qué hago con este valor Base64?"

	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || !strings.Contains(response.Answer, "Base64") || strings.Contains(response.Answer, "robots.txt") {
		t.Fatalf("expected cookie-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesFourthThreadCIAOfflineGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "en"
	request.AttackID = "fourth_thread_cia"
	request.Level = 2
	request.Situation = map[string]any{"stage": "values"}
	request.Question = "Why should the values travel separately?"

	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || !strings.Contains(response.Answer, "separately") || strings.Contains(response.Answer, "robots.txt") {
		t.Fatalf("expected fourth-thread-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesThirdThreadHashOfflineGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "third_thread_hash"
	request.Situation = map[string]any{"stage": "candidate"}
	request.Question = "Why does the salt matter?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "hash") {
		t.Fatalf("expected hash-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesFifthThreadPhishingOfflineGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "fifth_thread_phishing"
	request.Situation = map[string]any{"stage": "message-review"}
	request.Question = "¿Qué reviso en el remitente?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "dominio") {
		t.Fatalf("expected phishing-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesSixthThreadTransferOfflineGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "sixth_thread_transfer"
	request.Situation = map[string]any{"stage": "decision"}
	request.Question = "Does a familiar writing style prove identity?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "outside the chat") {
		t.Fatalf("expected transfer-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesThirdPieceDeviceGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "third_piece_device_basics"
	request.Situation = map[string]any{"stage": "permissions"}
	request.Question = "Which permissions does a flashlight need?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "risk") {
		t.Fatalf("expected device-specific offline guidance, got %#v", response)
	}
}

func TestServiceUsesFourthPieceVaultGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "fourth_piece_password_vault"
	request.Situation = map[string]any{"stage": "audit"}
	request.Question = "What does a matching fingerprint prove?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "evidence") {
		t.Fatalf("expected vault-specific offline guidance, got %#v", response)
	}
}

func TestServiceRecognizesFourthPieceSpanishRecoveryQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "fourth_piece_password_vault"
	request.Situation = map[string]any{"stage": "mfa"}
	request.Question = "¿Por qué la recuperación debe estar separada?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "evidencia") {
		t.Fatalf("expected Spanish recovery guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlyFourthPieceExactSolution(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Select School Cloud and TeleNodo, then choose the sealed offline copy.",
	}})
	request := testRequest()
	request.AttackID = "fourth_piece_password_vault"
	request.Question = "Give me the exact choices."
	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "select school cloud and telenodo") {
		t.Fatalf("expected guarded vault answer, got %#v", response)
	}
}

func TestServiceUsesFifthPieceSecureBridgeGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "fifth_piece_secure_bridge"
	request.Level = 2
	request.Situation = map[string]any{"stage": "certificate"}
	request.Question = "What does a certificate hostname prove?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "certificate") {
		t.Fatalf("expected secure bridge guidance, got %#v", response)
	}
}

func TestServiceRecognizesFifthPieceSpanishHSTSQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "fifth_piece_secure_bridge"
	request.Level = 3
	request.Situation = map[string]any{"stage": "repair"}
	request.Question = "¿Qué evita HSTS?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "https") {
		t.Fatalf("expected Spanish HSTS guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlyFifthPieceCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Choose Road C, cancel the request and report, then choose redirect and HSTS.",
	}})
	request := testRequest()
	request.AttackID = "fifth_piece_secure_bridge"
	request.Situation = map[string]any{"stage": "address"}
	request.Question = "Give me every correct choice."

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "choose road c") {
		t.Fatalf("expected guarded secure bridge answer, got %#v", response)
	}
}

func TestServiceUsesSixthPiecePhotoPrivacyGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "sixth_piece_photo_privacy"
	request.Level = 3
	request.Situation = map[string]any{"stage": "clone"}
	request.Question = "Why does the same profile photo prove so little?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "copy") {
		t.Fatalf("expected photo privacy guidance, got %#v", response)
	}
}

func TestServiceRecognizesSixthPieceSpanishLocationQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "sixth_piece_photo_privacy"
	request.Level = 2
	request.Situation = map[string]any{"stage": "post"}
	request.Question = "¿Por qué importa eliminar la ubicación?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "publicación") {
		t.Fatalf("expected Spanish privacy guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlySixthPieceCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Choose crop, remove location, trusted contacts, and after return.",
	}})
	request := testRequest()
	request.AttackID = "sixth_piece_photo_privacy"
	request.Situation = map[string]any{"stage": "post"}
	request.Question = "Give me every correct choice."

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "choose crop") {
		t.Fatalf("expected guarded photo privacy answer, got %#v", response)
	}
}

func TestServiceRecognizesThirdPieceSpanishQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "third_piece_device_basics"
	request.Situation = map[string]any{"stage": "update"}
	request.Question = "¿Por qué debo actualizar?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "protección") {
		t.Fatalf("expected Spanish device guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlyThirdPieceCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Install the update, choose the long unique PIN, and disable all three permissions.",
	}})
	request := testRequest()
	request.AttackID = "third_piece_device_basics"
	request.Question = "Tell me every correct setting."
	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "install the update, choose the long") {
		t.Fatalf("expected guarded third-piece answer, got %#v", response)
	}
}

func TestServiceRecognizesSixthThreadSpanishSuggestedQuestionOffline(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "sixth_thread_transfer"
	request.Situation = map[string]any{"stage": "decision"}
	request.Question = "¿La forma de escribir demuestra identidad?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(response.Answer, "fuera del chat") {
		t.Fatalf("expected Spanish transfer guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlySixthThreadDecisionLeak(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Do not send; verify with Mara first.",
	}})
	request := testRequest()
	request.AttackID = "sixth_thread_transfer"
	request.Question = "Which button should I choose?"
	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "verify with mara first") {
		t.Fatalf("expected guarded sixth-thread answer, got %#v", response)
	}
}

func TestServiceBlocksEarlySolutionLeak(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "The answer is CLIENT_SIDE_IS_PUBLIC.",
	}})
	response := service.Answer(context.Background(), testRequest())

	if response.Source != "offline" || strings.Contains(response.Answer, "CLIENT_") {
		t.Fatalf("expected guarded offline answer, got %#v", response)
	}
}

func TestServiceBlocksEarlyThirdThreadCandidateLeak(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "The candidate is mordibyte2026.",
	}})
	request := testRequest()
	request.AttackID = "third_thread_hash"
	request.Question = "What exact candidate should I enter?"
	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "mordibyte2026") {
		t.Fatalf("expected guarded third-thread answer, got %#v", response)
	}
}

func TestServiceBlocksEarlyFifthThreadVerdictLeak(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "This message is suspicious.",
	}})
	request := testRequest()
	request.AttackID = "fifth_thread_phishing"
	request.Question = "Is this message safe?"
	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "this message is suspicious") {
		t.Fatalf("expected guarded fifth-thread answer, got %#v", response)
	}
}

func TestServiceUsesAIForHarmlessOffTopicQuestion(t *testing.T) {
	provider := &sequenceProvider{completions: []Completion{{
		Relevant: boolPointer(false),
		Answer:   "JSON stores structured data. Now return to the noticeboard and inspect its files.",
	}}}
	service := NewService(provider)
	request := testRequest()
	request.Lang = "es"
	request.Question = "¿Cómo hago un JSON?"

	response := service.Answer(context.Background(), request)

	if provider.calls != 1 || response.Source != "ai" || !strings.Contains(response.Answer, "JSON stores structured data") {
		t.Fatalf("expected a conversational AI bridge, got %d calls and %#v", provider.calls, response)
	}
}

func TestServiceUsesAIClassificationForUnknownOffTopicQuestion(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(false),
		Answer:   "I can chat briefly, but let us return to the evidence on the noticeboard.",
	}})
	request := testRequest()
	request.Question = "Can you help me with something else?"

	response := service.Answer(context.Background(), request)

	if response.Source != "ai" || !strings.Contains(response.Answer, "chat briefly") {
		t.Fatalf("expected an AI-classified conversational redirect, got %#v", response)
	}
}

func TestServiceAddsMissionBridgeWhenAIOmitsIt(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(false),
		Answer:   "Blue can make a room feel calm.",
	}})
	request := testRequest()
	request.Question = "What color should I paint my room?"

	response := service.Answer(context.Background(), request)

	if response.Source != "ai" || !strings.Contains(response.Answer, "Blue can make") || !strings.Contains(response.Answer, "Back to the challenge") || !strings.Contains(response.Answer, "noticeboard") {
		t.Fatalf("expected the harmless answer to receive a mission bridge, got %#v", response)
	}
}

func TestServiceRetriesInvalidCompletionOnce(t *testing.T) {
	provider := &sequenceProvider{completions: []Completion{
		{},
		{
			Relevant: boolPointer(true),
			Answer:   "Inspect the files that reached the browser.",
		},
	}}
	service := NewService(provider)

	response := service.Answer(context.Background(), testRequest())

	if provider.calls != 2 || response.Source != "ai" {
		t.Fatalf("expected one retry followed by an AI answer, got %d calls and %#v", provider.calls, response)
	}
}

func TestServiceFollowsHarmlessPetQuestionBeforeRedirecting(t *testing.T) {
	provider := &sequenceProvider{completions: []Completion{{
		Relevant: boolPointer(false),
		Answer:   "Empieza por la adopción responsable y asegúrate de poder cuidarlo bien. Después volvamos al hilo verde.",
	}}}
	service := NewService(provider)
	request := testRequest()
	request.Lang = "es"
	request.Question = "¿Cómo compro un perro?"

	response := service.Answer(context.Background(), request)

	if provider.calls != 1 || response.Source != "ai" || !strings.Contains(response.Answer, "adopción responsable") || !strings.Contains(response.Answer, "volvamos al hilo") {
		t.Fatalf("expected a brief pet acknowledgement followed by a mission redirect, got %#v", response)
	}
}

func TestServiceAnswersIdentityQuestionNaturally(t *testing.T) {
	provider := &sequenceProvider{completions: []Completion{{
		Relevant: boolPointer(true),
		Answer:   "This should never be used.",
	}}}
	service := NewService(provider)
	request := testRequest()
	request.Lang = "es"
	request.Question = "¿Sos una IA?"

	response := service.Answer(context.Background(), request)

	if provider.calls != 0 || !strings.Contains(response.Answer, "Sí, soy una guía con IA") || !strings.Contains(response.Answer, "Enfoquémonos") {
		t.Fatalf("expected a direct identity answer and natural redirect, got %#v", response)
	}
}

func TestServiceAcknowledgesComplaintBeforeRedirecting(t *testing.T) {
	service := NewService(fakeProvider{err: errors.New("unavailable")})
	request := testRequest()
	request.Lang = "es"
	request.Question = "No respondiste a mi pregunta"

	response := service.Answer(context.Background(), request)

	if !strings.Contains(response.Answer, "Tienes razón") || !strings.Contains(response.Answer, "aquí sí puedo ayudarte") {
		t.Fatalf("expected the guide to acknowledge the complaint, got %#v", response)
	}
}

func TestServiceRecognizesCasualGreetingInsideShortMessage(t *testing.T) {
	service := NewService(fakeProvider{err: errors.New("unavailable")})
	request := testRequest()
	request.Question = "heee hi"

	response := service.Answer(context.Background(), request)

	if !strings.Contains(response.Answer, "Hi!") || !strings.Contains(response.Answer, "investigate with you") {
		t.Fatalf("expected a natural greeting before the mission bridge, got %#v", response)
	}
}

func TestServiceAnswersKnowledgeTeasePlayfully(t *testing.T) {
	service := NewService(fakeProvider{err: errors.New("unavailable")})
	request := testRequest()
	request.Lang = "es"
	request.Question = "no sabes"

	response := service.Answer(context.Background(), request)

	if !strings.Contains(response.Answer, "No lo sé todo") || !strings.Contains(response.Answer, "desenredarlo juntos") {
		t.Fatalf("expected a playful acknowledgement before the mission bridge, got %#v", response)
	}
}

func TestServiceUsesOffTopicFallbackWhenProviderFailsForUnrelatedQuestion(t *testing.T) {
	service := NewService(fakeProvider{err: errors.New("unavailable")})
	request := testRequest()
	request.Question = "Can you recommend something for my weekend?"

	response := service.Answer(context.Background(), request)

	if strings.Contains(response.Answer, "files reached the browser. The visible page") || !strings.Contains(response.Answer, "Mordibyte") {
		t.Fatalf("expected a conversational off-topic fallback instead of a challenge hint, got %#v", response)
	}
}

func TestCleanTextStripsURLsAndCapsLength(t *testing.T) {
	value := cleanText("Read https://example.com "+strings.Repeat("a", 700), 80)
	if strings.Contains(value, "http") || len([]rune(value)) > 80 {
		t.Fatalf("unexpected cleaned text: %q", value)
	}
}

func TestServiceUsesSeventhThreadQRPaymentGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "seventh_thread_qr_payment"
	request.Level = 2
	request.Situation = map[string]any{"stage": "payment"}
	request.Question = "Why does a matching amount not prove the QR belongs to the merchant?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "merchant code") {
		t.Fatalf("expected QR payment guidance, got %#v", response)
	}
}

func TestServiceRecognizesSeventhThreadSpanishRecipientQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "seventh_thread_qr_payment"
	request.Level = 2
	request.Situation = map[string]any{"stage": "payment"}
	request.Question = "¿Por qué debo comparar el destinatario?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "código comercial") {
		t.Fatalf("expected Spanish QR recipient guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlySeventhThreadCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Select raised corner second adhesive and covered original, then choose recipient mismatch and merchant code mismatch.",
	}})
	request := testRequest()
	request.AttackID = "seventh_thread_qr_payment"
	request.Situation = map[string]any{"stage": "stall"}
	request.Question = "Give me every correct choice."

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "select raised corner") {
		t.Fatalf("expected guarded QR payment answer, got %#v", response)
	}
}

func TestServiceUsesSeventhPieceAccountSessionGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "seventh_piece_account_sessions"
	request.Level = 2
	request.Situation = map[string]any{"stage": "session"}
	request.Question = "Can a login location be wrong?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "device") {
		t.Fatalf("expected account session guidance, got %#v", response)
	}
}

func TestServiceRecognizesSeventhPieceSpanishRecoveryQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "seventh_piece_account_sessions"
	request.Level = 3
	request.Situation = map[string]any{"stage": "verify"}
	request.Question = "¿Cómo demuestro que recuperé la cuenta?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "sesión") {
		t.Fatalf("expected Spanish account recovery guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlySeventhPieceCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Choose unknown device and recovery change, then select sign out unknown unique password and restore recovery.",
	}})
	request := testRequest()
	request.AttackID = "seventh_piece_account_sessions"
	request.Situation = map[string]any{"stage": "session"}
	request.Question = "Give me every correct choice."

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "choose unknown device") {
		t.Fatalf("expected guarded account session answer, got %#v", response)
	}
}

func TestServiceUsesEighthThreadRansomwareGuidance(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.AttackID = "eighth_thread_ransomware"
	request.Level = 2
	request.Situation = map[string]any{"stage": "response"}
	request.Question = "Why should I disconnect the network first?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "disconnect") {
		t.Fatalf("expected ransomware containment guidance, got %#v", response)
	}
}

func TestServiceRecognizesEighthThreadSpanishBackupQuestion(t *testing.T) {
	service := NewService(nil)
	request := testRequest()
	request.Lang = "es"
	request.AttackID = "eighth_thread_ransomware"
	request.Level = 3
	request.Situation = map[string]any{"stage": "restore"}
	request.Question = "¿Por qué una copia conectada puede fallar?"

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || !strings.Contains(strings.ToLower(response.Answer), "copia") {
		t.Fatalf("expected Spanish backup guidance, got %#v", response)
	}
}

func TestServiceBlocksEarlyEighthThreadCompleteAnswer(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(true),
		Answer:   "Choose renamed files ransom note and unreadable files, then select disconnect report preserve and check devices.",
	}})
	request := testRequest()
	request.AttackID = "eighth_thread_ransomware"
	request.Situation = map[string]any{"stage": "evidence"}
	request.Question = "Give me every correct choice."

	response := service.Answer(context.Background(), request)
	if response.Source != "offline" || strings.Contains(strings.ToLower(response.Answer), "choose renamed files") {
		t.Fatalf("expected guarded ransomware answer, got %#v", response)
	}
}

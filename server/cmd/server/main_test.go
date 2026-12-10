package main

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"tejiendo-tu-pueblo/server/internal/tutor"
)

type healthyGuideProvider struct{}

func (healthyGuideProvider) Complete(context.Context, string, string) (tutor.Completion, error) {
	relevant := true
	return tutor.Completion{Relevant: &relevant, Answer: "Compare the two observations."}, nil
}

func TestHostedBudgetReturnsLocalHelpAndAnExposedDeadline(t *testing.T) {
	app := testApp()
	app.tutor = tutor.NewServiceWithLimits(healthyGuideProvider{}, 1, 10)
	handler := app.cors(http.HandlerFunc(app.hintHandler))
	for i, question := range []string{"Why can a browser draw this board?", "What is the browser reading?"} {
		payload, _ := json.Marshal(tutor.Request{Lang: "en", AttackID: "first_thread_browser", Level: 1, Question: question})
		request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
		request.Header.Set("Origin", publicGameOrigin)
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		var reply tutor.Response
		if response.Code != 200 || json.Unmarshal(response.Body.Bytes(), &reply) != nil {
			t.Fatal(response.Code)
		}
		if i == 0 && (reply.Source != "ai" || response.Header().Get("Retry-After") != "") {
			t.Fatal(reply)
		}
		if i == 1 && (reply.Source != "offline" || reply.Answer == "" || response.Header().Get("Retry-After") == "" || response.Header().Get("Access-Control-Expose-Headers") != "Retry-After") {
			t.Fatal(reply)
		}
	}
	r := httptest.NewRecorder()
	healthHandler(app.tutor)(r, httptest.NewRequest(http.MethodGet, "/api/health", nil))
	var info healthResponse
	if json.Unmarshal(r.Body.Bytes(), &info) != nil || info.AI != "configured" || info.Runtime.ProviderCalls != 1 || info.Runtime.State != "responding" || info.Runtime.OfflineReasons["hosted_budget"] != 1 {
		t.Fatal(info)
	}
}

func testApp() *app {
	return &app{
		tutor: tutor.NewService(nil),
		guard: newTrafficGuard(10),

		allowedOrigins: allowedOrigins(""),
	}
}

func TestGameAddressOpensThePublishedFrontend(t *testing.T) {
	server := newServer(":0")
	recorder := httptest.NewRecorder()
	server.Handler.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/", nil))
	if recorder.Code != http.StatusTemporaryRedirect || recorder.Header().Get("Location") != publicGameURL {
		t.Fatalf("game redirect: %d %q", recorder.Code, recorder.Header().Get("Location"))
	}
	missing := httptest.NewRecorder()
	server.Handler.ServeHTTP(missing, httptest.NewRequest(http.MethodGet, "/api/unknown", nil))
	if missing.Code != http.StatusNotFound {
		t.Fatalf("unknown API route: %d", missing.Code)
	}
}

func TestHealthHandler(t *testing.T) {
	request := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	recorder := httptest.NewRecorder()
	healthHandler(tutor.NewService(nil))(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, recorder.Code)
	}
	var response healthResponse
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.AI != "offline" || response.Provider != "groq" {
		t.Fatalf("unexpected response: %#v", response)
	}
}

func TestHealthHandlerRejectsOtherMethods(t *testing.T) {
	request := httptest.NewRequest(http.MethodPost, "/api/health", nil)
	recorder := httptest.NewRecorder()
	healthHandler(tutor.NewService(nil))(recorder, request)

	if recorder.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected status %d, got %d", http.StatusMethodNotAllowed, recorder.Code)
	}
}

func TestHintHandlerReturnsOfflineAnswerWithoutProvider(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"first_thread_browser","level":1,"situation":{"nextFragment":"client"},"question":"What should I inspect?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "test-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
	var response tutor.Response
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.Source != "offline" || response.Answer == "" {
		t.Fatalf("unexpected response: %#v", response)
	}
}

func TestHintHandlerSupportsSecondThreadCookieTutor(t *testing.T) {
	payload := []byte(`{"lang":"es","attackId":"second_thread_cookie","level":2,"situation":{"stage":"decode"},"question":"¿Qué hago con esta cookie?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "second-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
	var response tutor.Response
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.Source != "offline" || !strings.Contains(response.Answer, "Base64") {
		t.Fatalf("unexpected second-thread response: %#v", response)
	}
}

func TestVillageGuideNeedsNoMissionProgress(t *testing.T) {
	payload := []byte(`{"lang":"es","attackId":"village_general","level":1,"question":"¿Qué es la RAM?"}`)
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload)))
	var reply tutor.Response
	if recorder.Code != http.StatusOK || json.Unmarshal(recorder.Body.Bytes(), &reply) != nil || !strings.Contains(reply.Answer, "espacio temporal") || len(reply.FollowUps) != 2 {
		t.Fatal(recorder.Code, reply)
	}
}

func TestHintHandlerSupportsFourthThreadCIATutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"fourth_thread_cia","level":2,"situation":{"stage":"query"},"question":"How should I repair this boundary?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "fourth-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
	var response tutor.Response
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.Source != "offline" || !strings.Contains(response.Answer, "placeholders") {
		t.Fatalf("unexpected response: %#v", response)
	}
}

func TestHintHandlerSupportsFifthThreadPhishingTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"fifth_thread_phishing","level":2,"situation":{"stage":"message-review"},"question":"What should I inspect in the sender?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "fifth-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsSixthThreadTransferTutor(t *testing.T) {
	payload := []byte(`{"lang":"es","attackId":"sixth_thread_transfer","level":2,"situation":{"stage":"decision"},"question":"¿Qué demuestra la identidad fuera del chat?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "sixth-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsThirdPieceDeviceTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"third_piece_device_basics","level":2,"situation":{"stage":"permissions"},"question":"Which permissions does a flashlight need?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "third-piece-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsFourthPieceVaultTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"fourth_piece_password_vault","level":2,"situation":{"stage":"audit"},"question":"What does a matching fingerprint prove?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "fourth-piece-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsFifthPieceSecureBridgeTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"fifth_piece_secure_bridge","level":2,"situation":{"stage":"certificate"},"question":"What does the certificate hostname prove?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "fifth-piece-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsSixthPiecePhotoPrivacyTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"sixth_piece_photo_privacy","level":2,"situation":{"stage":"photo"},"question":"What can a background reveal?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "sixth-piece-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsSeventhThreadQRPaymentTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"seventh_thread_qr_payment","level":2,"situation":{"stage":"payment"},"question":"Why compare the recipient?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "seventh-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerSupportsSeventhPieceAccountTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"seventh_piece_account_sessions","level":2,"situation":{"stage":"session"},"question":"Can a login location be wrong?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "seventh-piece-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d: %s", http.StatusOK, recorder.Code, recorder.Body.String())
	}
}

func TestHintHandlerRejectsUnknownFields(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"first_thread_browser","level":1,"situation":{},"question":"Help","secret":"no"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, recorder.Code)
	}
}

func TestHintHistoryLimitsAtHTTPBoundary(t *testing.T) {
	good := tutor.Turn{Question: "Which address?", Answer: "Check the sender field."}
	for _, tc := range []struct {
		name   string
		turns  []tutor.Turn
		status int
	}{
		{"older client", nil, 200}, {"two turns", []tutor.Turn{good, good}, 200}, {"too many", []tutor.Turn{good, good, good}, 400},
		{"missing reply", []tutor.Turn{{Question: "Why?"}}, 400}, {"long reply", []tutor.Turn{{Question: "Why?", Answer: strings.Repeat("ñ", 601)}}, 400},
		{"long question", []tutor.Turn{{Question: strings.Repeat("á", 361), Answer: "Reply"}}, 400},
	} {
		t.Run(tc.name, func(t *testing.T) {
			payload, err := json.Marshal(tutor.Request{Lang: "en", AttackID: "fifth_thread_phishing", Level: 1, Question: "Why?", History: tc.turns})
			if err != nil {
				t.Fatal(err)
			}
			recorder := httptest.NewRecorder()
			testApp().hintHandler(recorder, httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload)))
			if recorder.Code != tc.status {
				t.Fatalf("status %d: %s", recorder.Code, recorder.Body.String())
			}
		})
	}
}

func TestBudgetGuardLimitsRequestsPerMinute(t *testing.T) {
	guard := newTrafficGuard(2)
	now := time.Date(2026, 12, 1, 12, 0, 0, 0, time.UTC)
	for index := 0; index < 2; index++ {
		if allowed, _ := guard.Allow("127.0.0.1", now); !allowed {
			t.Fatal("expected request to be allowed")
		}
	}
	if allowed, _ := guard.Allow("127.0.0.1", now); allowed {
		t.Fatal("expected third request to be limited")
	}
}

func TestHintHandlerAllowsMoreThanSixQuestionsInOneMission(t *testing.T) {
	application := testApp()
	payload := []byte(`{"lang":"en","attackId":"first_thread_browser","level":1,"situation":{"nextFragment":"client"},"question":"What should I inspect?"}`)

	for index := 0; index < 7; index++ {
		request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
		request.Header.Set("X-Game-Session", "returning-player")
		recorder := httptest.NewRecorder()
		application.hintHandler(recorder, request)

		expected := http.StatusOK
		if recorder.Code != expected {
			t.Fatalf("request %d: expected status %d, got %d", index+1, expected, recorder.Code)
		}
	}
}

func TestCORSAllowsLocalDevelopmentOrigins(t *testing.T) {
	application := testApp()
	handler := application.cors(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))

	for _, origin := range []string{"http://localhost:5173", "http://127.0.0.1:5173", publicGameOrigin} {
		request := httptest.NewRequest(http.MethodOptions, "/", nil)
		request.Header.Set("Origin", origin)
		recorder := httptest.NewRecorder()
		handler.ServeHTTP(recorder, request)

		if recorder.Code != http.StatusNoContent {
			t.Fatalf("origin %q: expected status %d, got %d", origin, http.StatusNoContent, recorder.Code)
		}
		if got := recorder.Header().Get("Access-Control-Allow-Origin"); got != origin {
			t.Fatalf("origin %q: unexpected allowed origin %q", origin, got)
		}
		if recorder.Header().Get("Access-Control-Expose-Headers") != "Retry-After" {
			t.Fatal("browser clients cannot read the cooldown")
		}
	}
}

func TestCORSAllowsConfiguredOriginsAndRejectsUnknownOrigins(t *testing.T) {
	application := testApp()
	application.allowedOrigins = allowedOrigins("https://game.example, https://preview.example/")
	handler := application.cors(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))

	for _, origin := range []string{"https://game.example", "https://preview.example"} {
		request := httptest.NewRequest(http.MethodOptions, "/", nil)
		request.Header.Set("Origin", origin)
		recorder := httptest.NewRecorder()
		handler.ServeHTTP(recorder, request)
		if recorder.Code != http.StatusNoContent {
			t.Fatalf("origin %q: expected status %d, got %d", origin, http.StatusNoContent, recorder.Code)
		}
	}

	request := httptest.NewRequest(http.MethodOptions, "/", nil)
	request.Header.Set("Origin", "https://unknown.example")
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, request)
	if recorder.Code != http.StatusForbidden {
		t.Fatalf("expected status %d, got %d", http.StatusForbidden, recorder.Code)
	}
}

func TestHintHandlerSupportsEighthThreadRansomwareTutor(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"eighth_thread_ransomware","level":2,"situation":{"stage":"restore"},"question":"Why can a connected backup fail?"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	request.Header.Set("X-Game-Session", "eighth-thread-session")
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, recorder.Code)
	}
}

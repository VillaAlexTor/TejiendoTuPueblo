package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"tejiendo-tu-pueblo/server/internal/tutor"
)

func testApp() *app {
	return &app{
		tutor:            tutor.NewService(nil),
		guard:            newBudgetGuard(10, 40, 900),
		missionQuestions: newMissionQuestionGuard(6),
		allowedOrigin:    "http://localhost:5173",
	}
}

func TestHealthHandler(t *testing.T) {
	request := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	recorder := httptest.NewRecorder()
	healthHandler(false)(recorder, request)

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
	healthHandler(false)(recorder, request)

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

func TestHintHandlerRejectsUnknownFields(t *testing.T) {
	payload := []byte(`{"lang":"en","attackId":"first_thread_browser","level":1,"situation":{},"question":"Help","secret":"no"}`)
	request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
	recorder := httptest.NewRecorder()
	testApp().hintHandler(recorder, request)

	if recorder.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, recorder.Code)
	}
}

func TestBudgetGuardLimitsRequestsPerMinute(t *testing.T) {
	guard := newBudgetGuard(2, 40, 900)
	now := time.Date(2026, 12, 1, 12, 0, 0, 0, time.UTC)
	for index := 0; index < 2; index++ {
		if allowed, _ := guard.Allow("127.0.0.1", "session", now); !allowed {
			t.Fatal("expected request to be allowed")
		}
	}
	if allowed, _ := guard.Allow("127.0.0.1", "session", now); allowed {
		t.Fatal("expected third request to be limited")
	}
}

func TestHintHandlerEnforcesMissionQuestionLimit(t *testing.T) {
	application := testApp()
	payload := []byte(`{"lang":"en","attackId":"first_thread_browser","level":1,"situation":{"nextFragment":"client"},"question":"What should I inspect?"}`)

	for index := 0; index < 7; index++ {
		request := httptest.NewRequest(http.MethodPost, "/api/hint", bytes.NewReader(payload))
		request.Header.Set("X-Game-Session", "mission-limit-session")
		recorder := httptest.NewRecorder()
		application.hintHandler(recorder, request)

		expected := http.StatusOK
		if index == 6 {
			expected = http.StatusTooManyRequests
		}
		if recorder.Code != expected {
			t.Fatalf("request %d: expected status %d, got %d", index+1, expected, recorder.Code)
		}
	}
}

func TestCORSAllowsOnlyConfiguredOrigin(t *testing.T) {
	application := testApp()
	handler := application.cors(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	}))
	request := httptest.NewRequest(http.MethodGet, "/", nil)
	request.Header.Set("Origin", "http://localhost:5173")
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, request)

	if got := recorder.Header().Get("Access-Control-Allow-Origin"); got != "http://localhost:5173" {
		t.Fatalf("unexpected allowed origin: %q", got)
	}
}

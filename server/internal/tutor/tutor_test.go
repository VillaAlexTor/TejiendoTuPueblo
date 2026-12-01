package tutor

import (
	"context"
	"errors"
	"strings"
	"testing"
)

type fakeProvider struct {
	completion Completion
	err        error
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

func TestServiceRedirectsClearlyOffTopicQuestionWithoutCallingProvider(t *testing.T) {
	provider := &sequenceProvider{completions: []Completion{{
		Relevant: boolPointer(true),
		Answer:   "This should never be used.",
	}}}
	service := NewService(provider)
	request := testRequest()
	request.Lang = "es"
	request.Question = "¿Cómo hago un JSON?"

	response := service.Answer(context.Background(), request)

	if provider.calls != 0 {
		t.Fatalf("expected the deterministic guard to skip the provider, got %d calls", provider.calls)
	}
	if response.Source != "offline" || !strings.Contains(response.Answer, "Mordibyte") {
		t.Fatalf("expected a playful built-in redirect, got %#v", response)
	}
}

func TestServiceUsesAIClassificationForUnknownOffTopicQuestion(t *testing.T) {
	service := NewService(fakeProvider{completion: Completion{
		Relevant: boolPointer(false),
		Answer:   "",
	}})
	request := testRequest()
	request.Question = "Can you help me with something else?"

	response := service.Answer(context.Background(), request)

	if response.Source != "offline" || !strings.Contains(response.Answer, "Mordibyte") {
		t.Fatalf("expected an AI-classified playful redirect, got %#v", response)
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
		Relevant: boolPointer(true),
		Answer:   "This should never be used.",
	}}}
	service := NewService(provider)
	request := testRequest()
	request.Lang = "es"
	request.Question = "¿Cómo compro un perro?"

	response := service.Answer(context.Background(), request)

	if provider.calls != 0 || !strings.Contains(response.Answer, "adopción responsable") || !strings.Contains(response.Answer, "volvamos al hilo") {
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

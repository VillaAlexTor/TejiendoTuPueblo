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
	service := NewService(fakeProvider{completion: Completion{Answer: "The answer is CLIENT_SIDE_IS_PUBLIC."}})
	response := service.Answer(context.Background(), testRequest())

	if response.Source != "offline" || strings.Contains(response.Answer, "CLIENT_") {
		t.Fatalf("expected guarded offline answer, got %#v", response)
	}
}

func TestCleanTextStripsURLsAndCapsLength(t *testing.T) {
	value := cleanText("Read https://example.com "+strings.Repeat("a", 700), 80)
	if strings.Contains(value, "http") || len([]rune(value)) > 80 {
		t.Fatalf("unexpected cleaned text: %q", value)
	}
}

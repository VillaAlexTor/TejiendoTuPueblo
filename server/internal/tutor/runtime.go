package tutor

import (
	"context"
	"errors"
	"maps"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Only actual provider attempts, including a format retry, consume these budgets.
// The HTTP handler has a separate traffic limit that also covers cached requests.
type providerRuntime struct {
	mu                       sync.Mutex
	now                      func() time.Time
	configured               bool
	sessionLimit, dailyLimit int
	day                      time.Time
	today                    int
	bySession                map[string]int

	generation               uint64
	failures                 int
	resumeAt                 time.Time
	probing                  bool
	lastSuccess, lastFailure time.Time

	calls          uint64
	answers        map[string]uint64
	responseTimeMS map[string]uint64
	fallback       map[string]uint64
}

type providerPause struct {
	reason string
	wait   time.Duration
}

func (p *providerPause) Error() string { return p.reason }

type providerHTTPError struct {
	status  int
	retryAt time.Time
}

func (e *providerHTTPError) Error() string { return "provider HTTP " + strconv.Itoa(e.status) }

func parseRetryAfter(value string, now time.Time) time.Time {
	value = strings.TrimSpace(value)
	if seconds, err := strconv.ParseUint(value, 10, 32); err == nil {
		return now.Add(time.Duration(seconds) * time.Second)
	}
	if date, err := http.ParseTime(value); err == nil && date.After(now) {
		return date
	}
	return time.Time{}
}

func newProviderRuntime(configured bool, sessionLimit, dailyLimit int) *providerRuntime {
	return &providerRuntime{
		now: time.Now, configured: configured,
		sessionLimit: sessionLimit, dailyLimit: dailyLimit,
		bySession: make(map[string]int), answers: make(map[string]uint64),
		responseTimeMS: make(map[string]uint64), fallback: make(map[string]uint64),
	}
}

func (r *providerRuntime) begin(session string) (uint64, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	now := r.now().UTC()
	day := now.Truncate(24 * time.Hour)
	if day != r.day {
		r.day, r.today, r.bySession = day, 0, make(map[string]int)
	}
	if r.today >= r.dailyLimit || r.bySession[session] >= r.sessionLimit {
		return 0, &providerPause{"hosted_budget", day.Add(24 * time.Hour).Sub(now)}
	}
	if r.resumeAt.After(now) {
		return 0, &providerPause{"provider_cooldown", r.resumeAt.Sub(now)}
	}
	if r.probing {
		return 0, &providerPause{"provider_cooldown", time.Second}
	}
	r.probing = !r.resumeAt.IsZero()
	r.bySession[session]++
	r.today++
	r.calls++
	return r.generation, nil
}

func (r *providerRuntime) finish(generation uint64, err error) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	now := r.now().UTC()
	if generation != r.generation {
		// In-flight replies cannot cancel a newer pause. A later upstream
		// deadline still applies even if its request started before the pause.
		var upstream *providerHTTPError
		if errors.As(err, &upstream) && upstream.retryAt.After(now) && upstream.retryAt.After(r.resumeAt) {
			r.resumeAt = upstream.retryAt
			r.generation++
			r.probing = false
		}
		if err != nil && r.resumeAt.After(now) {
			return &providerPause{"provider_cooldown", r.resumeAt.Sub(now)}
		}
		return err
	}
	wasProbe := r.probing
	r.probing = false
	if errors.Is(err, context.Canceled) {
		return err
	}
	if err == nil {
		r.failures, r.lastSuccess, r.resumeAt = 0, now, time.Time{}
		return nil
	}
	r.failures++
	r.lastFailure = now
	var upstream *providerHTTPError
	var until time.Time
	if errors.As(err, &upstream) {
		until = upstream.retryAt
		if upstream.status == http.StatusTooManyRequests && !until.After(now) {
			until = now.Add(time.Minute)
		}
	}
	if !until.After(now) && (wasProbe || r.failures >= 3) {
		until = now.Add(30 * time.Second)
	}
	if until.After(now) {
		r.resumeAt = until
		r.generation++
		return &providerPause{"provider_cooldown", until.Sub(now)}
	}
	return err
}

func (r *providerRuntime) recordReply(reply Response, delay time.Duration) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.answers[reply.Source]++
	r.responseTimeMS[reply.Source] += uint64(delay.Milliseconds())
	if reply.Source == "offline" {
		reason := reply.reason
		if reason == "" {
			reason = "lesson"
		}
		r.fallback[reason]++
	}
}

type RuntimeStatus struct {
	State          string            `json:"state"`
	ProviderCalls  uint64            `json:"providerCalls"`
	LastSuccess    string            `json:"lastSuccess,omitempty"`
	LastFailure    string            `json:"lastFailure,omitempty"`
	RetryAt        string            `json:"retryAt,omitempty"`
	Replies        map[string]uint64 `json:"replies"`
	ReplyTimeMS    map[string]uint64 `json:"totalReplyTimeMs"`
	OfflineReasons map[string]uint64 `json:"offlineReasons"`
}

func (s *Service) RuntimeStatus() RuntimeStatus {
	r := s.runtime
	r.mu.Lock()
	defer r.mu.Unlock()
	now := r.now().UTC()
	state := "untried"
	var until time.Time
	switch {
	case !r.configured:
		state = "not_configured"
	case r.today >= r.dailyLimit && now.Truncate(24*time.Hour) == r.day:
		state, until = "budget_exhausted", r.day.Add(24*time.Hour)
	case r.resumeAt.After(now):
		state, until = "cooldown", r.resumeAt
	case r.probing:
		state = "probing"
	case r.failures > 0:
		state = "degraded"
	case !r.lastSuccess.IsZero():
		state = "responding"
	}
	return RuntimeStatus{
		State: state, ProviderCalls: r.calls,
		LastSuccess: utcTimestamp(r.lastSuccess), LastFailure: utcTimestamp(r.lastFailure),
		RetryAt: utcTimestamp(until), Replies: maps.Clone(r.answers),
		ReplyTimeMS: maps.Clone(r.responseTimeMS), OfflineReasons: maps.Clone(r.fallback),
	}
}

func utcTimestamp(t time.Time) string {
	if t.IsZero() {
		return ""
	}
	return t.UTC().Format(time.RFC3339)
}

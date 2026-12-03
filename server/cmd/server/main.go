package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"tejiendo-tu-pueblo/server/internal/tutor"
)

const maxHintBodyBytes = 8 << 10

type healthResponse struct {
	Status   string `json:"status"`
	AI       string `json:"ai"`
	Provider string `json:"provider"`
}

type app struct {
	tutor            *tutor.Service
	guard            *budgetGuard
	missionQuestions *missionQuestionGuard
	allowedOrigins   map[string]struct{}
	aiConfigured     bool
}

func healthHandler(aiConfigured bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
			return
		}

		aiStatus := "offline"
		if aiConfigured {
			aiStatus = "configured"
		}
		writeJSON(w, http.StatusOK, healthResponse{
			Status:   "ok",
			AI:       aiStatus,
			Provider: "groq",
		})
	}
}

func (application *app) hintHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
		return
	}

	clientIP := requestIP(r)
	sessionID := strings.TrimSpace(r.Header.Get("X-Game-Session"))
	allowed, retryAfter := application.guard.Allow(clientIP, sessionID, time.Now().UTC())
	if !allowed {
		w.Header().Set("Retry-After", strconv.Itoa(int(retryAfter.Seconds())+1))
		writeJSON(w, http.StatusTooManyRequests, map[string]string{
			"error": "The tutor is resting. Please try again shortly.",
		})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxHintBodyBytes)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	var request tutor.Request
	if err := decoder.Decode(&request); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request."})
		return
	}
	if err := validateHintRequest(request); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}
	missionSession := sessionID
	if missionSession == "" {
		missionSession = "ip:" + clientIP
	}
	if !application.missionQuestions.Allow(missionSession, request.AttackID, time.Now().UTC()) {
		writeJSON(w, http.StatusTooManyRequests, map[string]string{
			"error": "This mission's question limit has been reached.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
	defer cancel()
	writeJSON(w, http.StatusOK, application.tutor.Answer(ctx, request))
}

func validateHintRequest(request tutor.Request) error {
	if request.Lang != "en" && request.Lang != "es" {
		return errors.New("Language must be en or es.")
	}
	if request.AttackID != "first_thread_browser" &&
		request.AttackID != "second_thread_cookie" &&
		request.AttackID != "third_thread_hash" &&
		request.AttackID != "fifth_thread_phishing" &&
		request.AttackID != "sixth_thread_transfer" &&
		request.AttackID != "third_piece_device_basics" &&
		request.AttackID != "fourth_piece_password_vault" &&
		request.AttackID != "fifth_piece_secure_bridge" &&
		request.AttackID != "sixth_piece_photo_privacy" &&
		request.AttackID != "seventh_thread_qr_payment" &&
		request.AttackID != "seventh_piece_account_sessions" &&
		request.AttackID != "eighth_thread_ransomware" &&
		request.AttackID != "fourth_thread_cia" {
		return errors.New("Unknown challenge.")
	}
	questionLength := len([]rune(strings.TrimSpace(request.Question)))
	if questionLength < 2 || questionLength > 360 {
		return errors.New("Question must contain between 2 and 360 characters.")
	}
	if request.Level < 1 || request.Level > 3 {
		return errors.New("Hint level must be between 1 and 3.")
	}
	return nil
}

func (application *app) cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		_, originAllowed := application.allowedOrigins[origin]
		if origin != "" && originAllowed {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, X-Game-Session")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Vary", "Origin")
		}
		if r.Method == http.MethodOptions {
			if !originAllowed {
				http.Error(w, http.StatusText(http.StatusForbidden), http.StatusForbidden)
				return
			}
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func newServer(address string) *http.Server {
	apiKey := strings.TrimSpace(os.Getenv("GROQ_API_KEY"))
	model := strings.TrimSpace(os.Getenv("GROQ_MODEL"))
	baseURL := strings.TrimSpace(os.Getenv("GROQ_BASE_URL"))
	var provider tutor.Provider
	if apiKey != "" && model != "" {
		groq, err := tutor.NewGroqProvider(apiKey, model, baseURL, &http.Client{})
		if err != nil {
			log.Printf("AI provider disabled: %v", err)
		} else {
			provider = groq
		}
	}

	application := &app{
		tutor:            tutor.NewService(provider),
		guard:            newBudgetGuard(10, 40, envInt("GLOBAL_DAILY_LIMIT", 900)),
		missionQuestions: newMissionQuestionGuard(6),
		allowedOrigins:   allowedOrigins(envString("ALLOWED_ORIGIN", "")),
		aiConfigured:     provider != nil,
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/api/health", healthHandler(application.aiConfigured))
	mux.HandleFunc("/api/hint", application.hintHandler)

	return &http.Server{
		Addr:              address,
		Handler:           application.cors(mux),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}
}

func allowedOrigins(configured string) map[string]struct{} {
	origins := map[string]struct{}{
		"http://localhost:5173": {},
		"http://127.0.0.1:5173": {},
	}
	for _, origin := range strings.Split(configured, ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			origins[strings.TrimRight(origin, "/")] = struct{}{}
		}
	}
	return origins
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func requestIP(r *http.Request) string {
	if forwarded := strings.TrimSpace(strings.Split(r.Header.Get("X-Forwarded-For"), ",")[0]); forwarded != "" {
		return forwarded
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err == nil {
		return host
	}
	return r.RemoteAddr
}

func envString(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

func envInt(key string, fallback int) int {
	value, err := strconv.Atoi(strings.TrimSpace(os.Getenv(key)))
	if err != nil || value < 1 {
		return fallback
	}
	return value
}

type budgetGuard struct {
	mu            sync.Mutex
	ipLimit       int
	sessionLimit  int
	globalLimit   int
	minuteWindows map[string]countWindow
	sessionDays   map[string]countWindow
	globalDay     countWindow
}

type countWindow struct {
	Start time.Time
	Count int
}

type missionQuestionGuard struct {
	mu        sync.Mutex
	limit     int
	dayStart  time.Time
	questions map[string]int
}

func newMissionQuestionGuard(limit int) *missionQuestionGuard {
	return &missionQuestionGuard{
		limit:     limit,
		questions: make(map[string]int),
	}
}

func (guard *missionQuestionGuard) Allow(session, challenge string, now time.Time) bool {
	guard.mu.Lock()
	defer guard.mu.Unlock()

	dayStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	if !guard.dayStart.Equal(dayStart) {
		guard.dayStart = dayStart
		guard.questions = make(map[string]int)
	}
	key := session + ":" + challenge
	if guard.questions[key] >= guard.limit {
		return false
	}
	guard.questions[key]++
	return true
}

func newBudgetGuard(ipLimit, sessionLimit, globalLimit int) *budgetGuard {
	return &budgetGuard{
		ipLimit:       ipLimit,
		sessionLimit:  sessionLimit,
		globalLimit:   globalLimit,
		minuteWindows: make(map[string]countWindow),
		sessionDays:   make(map[string]countWindow),
	}
}

func (guard *budgetGuard) Allow(ip, session string, now time.Time) (bool, time.Duration) {
	guard.mu.Lock()
	defer guard.mu.Unlock()

	minuteStart := now.Truncate(time.Minute)
	ipWindow := guard.minuteWindows[ip]
	if !ipWindow.Start.Equal(minuteStart) {
		ipWindow = countWindow{Start: minuteStart}
	}
	if ipWindow.Count >= guard.ipLimit {
		return false, minuteStart.Add(time.Minute).Sub(now)
	}

	dayStart := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	if !guard.globalDay.Start.Equal(dayStart) {
		guard.globalDay = countWindow{Start: dayStart}
		guard.sessionDays = make(map[string]countWindow)
	}
	if guard.globalDay.Count >= guard.globalLimit {
		return false, dayStart.Add(24 * time.Hour).Sub(now)
	}

	if session == "" {
		session = "ip:" + ip
	}
	sessionWindow := guard.sessionDays[session]
	if !sessionWindow.Start.Equal(dayStart) {
		sessionWindow = countWindow{Start: dayStart}
	}
	if sessionWindow.Count >= guard.sessionLimit {
		return false, dayStart.Add(24 * time.Hour).Sub(now)
	}

	ipWindow.Count++
	sessionWindow.Count++
	guard.globalDay.Count++
	guard.minuteWindows[ip] = ipWindow
	guard.sessionDays[session] = sessionWindow
	return true, 0
}

func main() {
	port := envString("PORT", "8080")
	server := newServer(":" + port)
	log.Printf("server listening on %s", server.Addr)
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}

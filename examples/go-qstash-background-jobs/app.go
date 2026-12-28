package main

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"time"

	"github.com/upstash/qstash-go"
)

const maxBodySize = 64 << 10 // 64 KiB

// Job is the message body: published by POST /jobs or by the schedule, and
// delivered by QStash to POST /jobs/process.
type Job struct {
	Type  string `json:"type"`
	Email string `json:"email"`
}

var errUnknownJob = errors.New("unknown job type")

type app struct {
	qstash        *qstash.Client
	receiver      *qstash.Receiver
	processURL    string
	enqueueSecret string
}

func (a *app) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"ok": true})
	})
	mux.HandleFunc("POST /jobs", a.enqueue)
	mux.HandleFunc("POST /jobs/process", a.process)
	return mux
}

// enqueue publishes a job and returns right away. It stands in for whatever
// starts a job in your app.
func (a *app) enqueue(w http.ResponseWriter, r *http.Request) {
	auth := []byte(r.Header.Get("Authorization"))
	if subtle.ConstantTimeCompare(auth, []byte("Bearer "+a.enqueueSecret)) != 1 {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return
	}

	var job Job
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodySize)).Decode(&job); err != nil || job.Type == "" || job.Email == "" {
		writeError(w, http.StatusBadRequest, `expected a JSON body like {"type": "welcome", "email": "ada@example.com"}`)
		return
	}

	res, err := a.qstash.PublishJSON(qstash.PublishJSONOptions{
		Url:     a.processURL,
		Body:    map[string]any{"type": job.Type, "email": job.Email},
		Retries: qstash.RetryCount(3),
	})
	if err != nil {
		log.Printf("publish: %v", err)
		writeError(w, http.StatusBadGateway, "could not publish the job")
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"messageId": res.MessageId})
}

// process is called by QStash. The URL is public, so nothing in the request can
// be trusted before the signature is verified.
func (a *app) process(w http.ResponseWriter, r *http.Request) {
	// The signature covers the raw bytes, so read the body before parsing it.
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxBodySize))
	if err != nil {
		writeError(w, http.StatusRequestEntityTooLarge, "body too large or unreadable")
		return
	}

	// Checks the JWT signature against the current key, then the next one, and
	// its issuer, expiry, URL and body hash.
	if err := a.receiver.Verify(qstash.VerifyOptions{
		Signature: r.Header.Get("Upstash-Signature"),
		Body:      string(body),
		Url:       a.processURL,
	}); err != nil {
		writeError(w, http.StatusUnauthorized, "invalid signature")
		return
	}

	// QStash delivers at least once. The message ID stays the same across
	// retries, so use it as an idempotency key if running a job twice hurts.
	messageID := r.Header.Get("Upstash-Message-Id")

	var job Job
	err = json.Unmarshal(body, &job)
	if err == nil {
		err = runJob(r.Context(), job, messageID)
	}

	var syntaxErr *json.SyntaxError
	var typeErr *json.UnmarshalTypeError
	switch {
	case err == nil:
		writeJSON(w, http.StatusOK, map[string]any{"ok": true})
	case errors.Is(err, errUnknownJob), errors.As(err, &syntaxErr), errors.As(err, &typeErr):
		// Retrying can't fix this job. A 489 with this header moves it straight
		// to the dead letter queue.
		log.Printf("job %s rejected: %v", messageID, err)
		w.Header().Set("Upstash-NonRetryable-Error", "true")
		writeError(w, 489, err.Error())
	default:
		// Any other non-2xx status makes QStash retry later.
		log.Printf("job %s failed: %v", messageID, err)
		writeError(w, http.StatusInternalServerError, "job failed")
	}
}

// runJob does the slow work. Replace the bodies with your own.
func runJob(ctx context.Context, job Job, messageID string) error {
	switch job.Type {
	case "welcome", "daily-report":
		select {
		case <-time.After(time.Second): // call your email provider here
		case <-ctx.Done():
			return ctx.Err()
		}
		log.Printf("sent %q email to %s (message %s)", job.Type, job.Email, messageID)
		return nil
	default:
		return errUnknownJob
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]any{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, body map[string]any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("write response: %v", err)
	}
}

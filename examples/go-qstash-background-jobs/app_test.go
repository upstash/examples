package main

import (
	"crypto/sha256"
	"encoding/base64"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/upstash/qstash-go"
)

// The local QStash dev server signs with these public keys. They protect nothing.
const (
	currentKey = "sig_7kYjw48mhY7kAjqNGcy6cr29RJ6r"
	nextKey    = "sig_5ZB6DVzB1wjE8S6rZ7eenA8Pdnhs"
)

const processURL = "http://localhost:7070/jobs/process"
const validBody = `{"type":"welcome","email":"ada@example.com"}`

// A signature the dev server sent with validBody to processURL. It has expired.
const devServerSignature = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiIiLCJib2R5IjoiekpTZWh5bmpKYW0wVVU1MHNpY204VEJRcGZtMjFrREFIV3BKRHpsbFVxQT0iLCJleHAiOjE3OTg0NTI2NzEsImlhdCI6MTc5ODQ1MjM3MSwiaXNzIjoiVXBzdGFzaCIsImp0aSI6Imp3dF81bTVwTXRna0VCRkdtblRhaFM5VkJ0RzZ3NHQ5IiwibmJmIjotNjIxMzU1OTY4MDAsInN1YiI6Imh0dHA6Ly9sb2NhbGhvc3Q6NzA3MC9qb2JzL3Byb2Nlc3MifQ.7mGfuWA6oNcJmhrmq8beCl9c2wLSzbiUmvN-v2RnG0w"

// claims returns what QStash would sign for body, valid for five minutes.
func claims(body string) jwt.MapClaims {
	hash := sha256.Sum256([]byte(body))
	now := time.Now()
	return jwt.MapClaims{
		"iss":  "Upstash",
		"sub":  processURL,
		"iat":  now.Unix(),
		"nbf":  now.Unix(),
		"exp":  now.Add(5 * time.Minute).Unix(),
		"body": base64.URLEncoding.EncodeToString(hash[:]),
	}
}

func sign(t *testing.T, key string, c jwt.MapClaims) string {
	t.Helper()
	token, err := jwt.NewWithClaims(jwt.SigningMethodHS256, c).SignedString([]byte(key))
	if err != nil {
		t.Fatal(err)
	}
	return token
}

func with(c jwt.MapClaims, claim string, value any) jwt.MapClaims {
	c[claim] = value
	return c
}

func TestProcess(t *testing.T) {
	handler := (&app{
		receiver:   qstash.NewReceiver(currentKey, nextKey),
		processURL: processURL,
	}).routes()

	tests := []struct {
		name      string
		signature string
		body      string
		want      int
	}{
		{"current key", sign(t, currentKey, claims(validBody)), validBody, http.StatusOK},
		{"next key", sign(t, nextKey, claims(validBody)), validBody, http.StatusOK},
		{"unknown key", sign(t, "sig_other", claims(validBody)), validBody, http.StatusUnauthorized},
		{"no signature", "", validBody, http.StatusUnauthorized},
		{"tampered body", sign(t, currentKey, claims(validBody)), strings.Replace(validBody, "ada", "eve", 1), http.StatusUnauthorized},
		{"other URL", sign(t, currentKey, with(claims(validBody), "sub", "https://example.com/")), validBody, http.StatusUnauthorized},
		{"other issuer", sign(t, currentKey, with(claims(validBody), "iss", "someone")), validBody, http.StatusUnauthorized},
		{"expired", sign(t, currentKey, with(claims(validBody), "exp", time.Now().Add(-time.Minute).Unix())), validBody, http.StatusUnauthorized},
		{"not valid yet", sign(t, currentKey, with(claims(validBody), "nbf", time.Now().Add(time.Minute).Unix())), validBody, http.StatusUnauthorized},
		{"expired token from the dev server", devServerSignature, validBody, http.StatusUnauthorized},
		{"unknown job type", sign(t, currentKey, claims(`{"type":"nope"}`)), `{"type":"nope"}`, 489},
		{"body is not JSON", sign(t, currentKey, claims("nope")), "nope", 489},
		{"empty body", sign(t, currentKey, claims("")), "", 489},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := httptest.NewRequest(http.MethodPost, "/jobs/process", strings.NewReader(tt.body))
			r.Header.Set("Upstash-Signature", tt.signature)
			w := httptest.NewRecorder()
			handler.ServeHTTP(w, r)
			if w.Code != tt.want {
				t.Errorf("got status %d, want %d: %s", w.Code, tt.want, w.Body)
			}
		})
	}
}

// The dev server's token only fails above because of its age: a tolerance that
// covers it makes the same token pass, and a tampered body still fails.
func TestDevServerSignature(t *testing.T) {
	opts := qstash.VerifyOptions{
		Signature: devServerSignature,
		Body:      validBody,
		Url:       processURL,
		Tolerance: 100 * 365 * 24 * time.Hour,
	}
	receiver := qstash.NewReceiver(currentKey, nextKey)
	if err := receiver.Verify(opts); err != nil {
		t.Errorf("valid body: %v", err)
	}
	opts.Body += " "
	if err := receiver.Verify(opts); err == nil {
		t.Error("tampered body passed")
	}
}

func TestEnqueueNeedsSecret(t *testing.T) {
	handler := (&app{enqueueSecret: "secret"}).routes()
	r := httptest.NewRequest(http.MethodPost, "/jobs", strings.NewReader(validBody))
	r.Header.Set("Authorization", "Bearer wrong")
	w := httptest.NewRecorder()
	handler.ServeHTTP(w, r)
	if w.Code != http.StatusUnauthorized {
		t.Errorf("got status %d, want 401", w.Code)
	}
}

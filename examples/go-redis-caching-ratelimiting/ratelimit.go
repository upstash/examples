package main

import (
	"context"
	"log"
	"math"
	"net"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-redis/redis_rate/v10"
)

// rateLimit allows limit requests per client IP and answers 429 above it. The
// count lives in Redis, so all instances of the app share it.
func rateLimit(limiter *redis_rate.Limiter, limit redis_rate.Limit, trustedProxies int, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), redisTimeout)
		defer cancel()
		res, err := limiter.Allow(ctx, "ip:"+clientIP(r, trustedProxies), limit)
		if err != nil {
			// Let requests through while Redis is unreachable. Return a 503 here
			// instead if the limit protects something expensive.
			log.Printf("rate limit: %v", err)
			next.ServeHTTP(w, r)
			return
		}

		w.Header().Set("X-RateLimit-Limit", strconv.Itoa(limit.Burst))
		w.Header().Set("X-RateLimit-Remaining", strconv.Itoa(res.Remaining))
		if res.Allowed == 0 {
			w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(res.RetryAfter.Seconds()))))
			writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "too many requests"})
			return
		}
		next.ServeHTTP(w, r)
	})
}

// clientIP returns the address of the TCP peer. Behind trustedProxies proxies,
// that is a proxy, so it reads X-Forwarded-For that many entries from the right.
// Entries further left are sent by the client and can't be trusted.
func clientIP(r *http.Request, trustedProxies int) string {
	if forwarded := strings.Join(r.Header.Values("X-Forwarded-For"), ","); trustedProxies > 0 && forwarded != "" {
		ips := strings.Split(forwarded, ",")
		return strings.TrimSpace(ips[max(len(ips)-trustedProxies, 0)])
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

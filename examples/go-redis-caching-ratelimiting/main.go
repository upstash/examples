package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/go-redis/redis_rate/v10"
	"github.com/redis/go-redis/v9"
)

const productTTL = time.Minute

type Product struct {
	ID    string  `json:"id"`
	Name  string  `json:"name"`
	Price float64 `json:"price"`
}

// loadProduct stands in for a slow database query.
func loadProduct(ctx context.Context, id string) (Product, error) {
	select {
	case <-time.After(300 * time.Millisecond):
		return Product{ID: id, Name: "Product " + id, Price: 19.99}, nil
	case <-ctx.Done():
		return Product{}, ctx.Err()
	}
}

func newHandler(rdb *redis.Client, trustedProxies int) http.Handler {
	api := http.NewServeMux()

	api.HandleFunc("GET /products/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		product, hit, err := cached(r.Context(), rdb, "product:"+id, productTTL, func(ctx context.Context) (Product, error) {
			return loadProduct(ctx, id)
		})
		if err != nil {
			log.Printf("load product %s: %v", id, err)
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load the product"})
			return
		}

		w.Header().Set("X-Cache", "MISS")
		if hit {
			w.Header().Set("X-Cache", "HIT")
		}
		writeJSON(w, http.StatusOK, product)
	})

	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})
	// Everything but the health check is limited to 10 requests per minute per IP.
	mux.Handle("/", rateLimit(redis_rate.NewLimiter(rdb), redis_rate.PerMinute(10), trustedProxies, api))
	return mux
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("write response: %v", err)
	}
}

func run() error {
	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		return errors.New("REDIS_URL is not set. Copy it from the Connect section of your database in https://console.upstash.com")
	}
	// The rediss:// scheme turns on TLS.
	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		return err
	}
	// Keep a few connections open so requests skip the TCP and TLS handshake.
	opt.MinIdleConns = 2
	// Let the context deadlines in cache.go and ratelimit.go cut off slow commands.
	opt.ContextTimeoutEnabled = true
	rdb := redis.NewClient(opt)
	defer rdb.Close()

	trustedProxies := 0
	if v := os.Getenv("TRUST_PROXY"); v != "" {
		if trustedProxies, err = strconv.Atoi(v); err != nil {
			return errors.New("TRUST_PROXY must be a number")
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// Fail at startup when the URL or token is wrong.
	pingCtx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	if err := rdb.Ping(pingCtx).Err(); err != nil {
		return errors.Join(errors.New("could not connect to Redis"), err)
	}

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           newHandler(rdb, trustedProxies),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       time.Minute,
	}

	serverErr := make(chan error, 1)
	go func() { serverErr <- server.ListenAndServe() }()
	log.Printf("listening on http://localhost:%s", port)

	select {
	case err := <-serverErr:
		return err
	case <-ctx.Done():
	}

	log.Print("shutting down")
	shutdownCtx, cancelShutdown := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelShutdown()
	return server.Shutdown(shutdownCtx)
}

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

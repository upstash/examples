package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/upstash/qstash-go"
)

func run() error {
	// The signing keys matter most here: with an empty key, anyone could forge a
	// signature that passes the check.
	env := map[string]string{}
	for _, name := range []string{"QSTASH_TOKEN", "QSTASH_CURRENT_SIGNING_KEY", "QSTASH_NEXT_SIGNING_KEY", "BASE_URL", "ENQUEUE_SECRET"} {
		if env[name] = os.Getenv(name); env[name] == "" {
			return fmt.Errorf("%s is not set, see .env.example", name)
		}
	}

	app := &app{
		// The client also reads QSTASH_URL from the environment, if it is set.
		qstash: qstash.NewClientWith(qstash.Options{
			Token:  env["QSTASH_TOKEN"],
			Client: &http.Client{Timeout: 10 * time.Second},
		}),
		receiver:      qstash.NewReceiver(env["QSTASH_CURRENT_SIGNING_KEY"], env["QSTASH_NEXT_SIGNING_KEY"]),
		processURL:    strings.TrimRight(env["BASE_URL"], "/") + "/jobs/process",
		enqueueSecret: env["ENQUEUE_SECRET"],
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}
	server := &http.Server{
		Addr:              ":" + port,
		Handler:           app.routes(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		// Longer than the slowest job: QStash waits for the response.
		WriteTimeout: time.Minute,
		IdleTimeout:  time.Minute,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	serverErr := make(chan error, 1)
	go func() { serverErr <- server.ListenAndServe() }()
	log.Printf("listening on port %s, QStash delivers jobs to %s", port, app.processURL)

	select {
	case err := <-serverErr:
		return err
	case <-ctx.Done():
	}

	// Let running jobs finish. QStash retries the ones that get cut off.
	log.Print("shutting down")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); !errors.Is(err, context.DeadlineExceeded) {
		return err
	}
	return server.Close()
}

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

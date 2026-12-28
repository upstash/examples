// Command schedule creates the daily report schedule. Run it once per
// environment, for example as a deploy step. Running it again changes nothing.
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/upstash/qstash-go"
)

const cron = "0 3 * * *" // every day at 03:00 UTC

func run() error {
	token, baseURL := os.Getenv("QSTASH_TOKEN"), os.Getenv("BASE_URL")
	if token == "" || baseURL == "" {
		return fmt.Errorf("QSTASH_TOKEN and BASE_URL must be set, see .env.example")
	}
	destination := strings.TrimRight(baseURL, "/") + "/jobs/process"
	schedules := qstash.NewClientWith(qstash.Options{
		Token:  token,
		Client: &http.Client{Timeout: 10 * time.Second},
	}).Schedules()

	// Every create call adds a schedule, so look for an existing one first.
	existing, err := schedules.List()
	if err != nil {
		return fmt.Errorf("list schedules: %w", err)
	}
	for _, s := range existing {
		if s.Destination == destination && s.Cron == cron {
			fmt.Println("schedule already exists:", s.Id)
			return nil
		}
	}

	id, err := schedules.CreateJSON(qstash.ScheduleJSONOptions{
		Cron:        cron,
		Destination: destination,
		Body:        map[string]any{"type": "daily-report", "email": "admin@example.com"},
	})
	if err != nil {
		return fmt.Errorf("create schedule: %w", err)
	}
	fmt.Println("created schedule:", id)
	return nil
}

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

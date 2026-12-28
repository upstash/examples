package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/aws/aws-lambda-go/events"
	"github.com/aws/aws-lambda-go/lambda"
	"github.com/redis/go-redis/v9"
)

// A sorted set with one member per page, scored by its number of views.
const viewsKey = "page-views"

var slugPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,63}$`)

type pageViews struct {
	Page  string `json:"page"`
	Views int64  `json:"views"`
}

type handler struct {
	rdb *redis.Client
}

// handle serves the function URL:
//
//	POST /views/{page} counts a view
//	GET  /views        returns the ten most viewed pages
func (h *handler) handle(ctx context.Context, req events.LambdaFunctionURLRequest) (events.LambdaFunctionURLResponse, error) {
	method, path := req.RequestContext.HTTP.Method, strings.TrimSuffix(req.RawPath, "/")
	page, isPage := strings.CutPrefix(path, "/views/")

	switch {
	case method == http.MethodPost && isPage:
		if !slugPattern.MatchString(page) {
			return respond(http.StatusBadRequest, map[string]string{"error": "a page name has up to 64 lowercase letters, digits and dashes"})
		}
		views, err := h.rdb.ZIncrBy(ctx, viewsKey, 1, page).Result()
		if err != nil {
			return redisError(err)
		}
		return respond(http.StatusOK, pageViews{Page: page, Views: int64(views)})

	case method == http.MethodGet && path == "/views":
		top, err := h.rdb.ZRangeArgsWithScores(ctx, redis.ZRangeArgs{
			Key: viewsKey, Start: 0, Stop: 9, Rev: true,
		}).Result()
		if err != nil {
			return redisError(err)
		}
		pages := make([]pageViews, 0, len(top))
		for _, z := range top {
			pages = append(pages, pageViews{Page: z.Member.(string), Views: int64(z.Score)})
		}
		return respond(http.StatusOK, map[string][]pageViews{"top": pages})

	default:
		return respond(http.StatusNotFound, map[string]string{"error": "not found"})
	}
}

// redisError logs the cause to CloudWatch and keeps it out of the response.
func redisError(err error) (events.LambdaFunctionURLResponse, error) {
	log.Printf("redis: %v", err)
	return respond(http.StatusInternalServerError, map[string]string{"error": "could not reach the database"})
}

func respond(status int, body any) (events.LambdaFunctionURLResponse, error) {
	data, err := json.Marshal(body)
	if err != nil {
		return events.LambdaFunctionURLResponse{}, err
	}
	return events.LambdaFunctionURLResponse{
		StatusCode: status,
		Headers:    map[string]string{"Content-Type": "application/json"},
		Body:       string(data),
	}, nil
}

// main runs once per execution environment, so all invocations it serves share
// the client and its open connection.
func main() {
	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		log.Fatal("REDIS_URL is not set")
	}
	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		log.Fatal(err)
	}
	// An environment handles one invocation at a time: a small pool is enough.
	opt.PoolSize = 2
	// Stop waiting for Redis when the invocation runs out of time.
	opt.ContextTimeoutEnabled = true
	rdb := redis.NewClient(opt)

	// go-redis connects lazily. Ping here so the TCP and TLS handshake is part of
	// the cold start. A failure is not fatal: the next command tries again.
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	if err := rdb.Ping(ctx).Err(); err != nil {
		log.Printf("redis ping: %v", err)
	}
	cancel()

	lambda.Start((&handler{rdb: rdb}).handle)
}

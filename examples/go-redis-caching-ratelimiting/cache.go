package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"time"

	"github.com/redis/go-redis/v9"
)

// redisTimeout caps how long a request waits for Redis before it goes on without it.
const redisTimeout = time.Second

// cached returns the value stored under key. On a miss it calls load, stores
// the result for ttl and returns it. hit tells the two apart.
//
// A cache should not take the app down with it: when Redis is unreachable, the
// error is logged and the value comes from load.
func cached[T any](ctx context.Context, rdb *redis.Client, key string, ttl time.Duration, load func(context.Context) (T, error)) (value T, hit bool, err error) {
	getCtx, cancel := context.WithTimeout(ctx, redisTimeout)
	defer cancel()
	data, err := rdb.Get(getCtx, key).Bytes()
	if err == nil {
		var stored T
		if err = json.Unmarshal(data, &stored); err == nil {
			return stored, true, nil
		}
	}
	if !errors.Is(err, redis.Nil) {
		log.Printf("cache read %s: %v", key, err)
	}

	value, err = load(ctx)
	if err != nil {
		return value, false, err
	}

	data, err = json.Marshal(value)
	if err != nil {
		return value, false, err
	}
	setCtx, cancel := context.WithTimeout(ctx, redisTimeout)
	defer cancel()
	if err := rdb.Set(setCtx, key, data, ttl).Err(); err != nil {
		log.Printf("cache write %s: %v", key, err)
	}
	return value, false, nil
}

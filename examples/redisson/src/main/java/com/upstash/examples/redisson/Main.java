package com.upstash.examples.redisson;

import org.redisson.Redisson;
import org.redisson.api.RMap;
import org.redisson.api.RedissonClient;
import org.redisson.config.Config;

public class Main {

    public static void main(String[] args) {
        // rediss://default:YOUR_TOKEN@YOUR_ENDPOINT:6379
        String url = System.getenv("REDIS_URL");
        if (url == null || url.isBlank()) {
            System.err.println("REDIS_URL is not set");
            System.exit(1);
        }

        Config config = new Config();
        config.useSingleServer().setAddress(url);
        RedissonClient redisson = Redisson.create(config);
        try {
            RMap<String, String> map = redisson.getMap("map");
            map.put("foo", "bar");
            System.out.println(map.get("foo"));
        } finally {
            redisson.shutdown();
        }
    }
}

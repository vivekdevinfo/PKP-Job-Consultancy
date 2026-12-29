package com.pkp.careerconnect.common;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/**
 * Fixed-window rate limiter. Uses Redis so limits are shared across API instances; falls back to
 * process memory only when no Redis is configured (the dev-only "local" profile).
 */
@Component
public class RateLimiter {

    private final StringRedisTemplate redis;
    private final Map<String, Window> memory = new ConcurrentHashMap<>();

    public RateLimiter(ObjectProvider<StringRedisTemplate> redis) {
        this.redis = redis.getIfAvailable();
    }

    public void check(String bucket, String subject, int limit, Duration window) {
        String key = "rl:" + bucket + ":" + subject;
        long count = redis != null ? incrementRedis(key, window) : incrementMemory(key, window);
        if (count > limit) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED",
                    "Too many attempts. Please wait a few minutes and try again.");
        }
    }

    private long incrementRedis(String key, Duration window) {
        Long count = redis.opsForValue().increment(key);
        if (count != null && count == 1L) {
            redis.expire(key, window);
        }
        return count == null ? 0 : count;
    }

    private long incrementMemory(String key, Duration window) {
        Instant now = Instant.now();
        return memory.compute(key, (k, w) -> w == null || now.isAfter(w.resetAt)
                ? new Window(1, now.plus(window))
                : new Window(w.count + 1, w.resetAt)).count;
    }

    private record Window(long count, Instant resetAt) {
    }
}

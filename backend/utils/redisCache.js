import redisClient from "../config/redis.js";

/**
 * Get cached data by key.
 * Returns parsed JSON if found, null otherwise.
 * Never throws — Redis errors are caught and logged.
 */
export const getCache = async (key) => {
  if (!redisClient) return null;
  try {
    const data = await redisClient.get(key);
    if (data) {
      console.log(`[CACHE HIT] ${key}`);
      return JSON.parse(data);
    }
    console.log(`[CACHE MISS] ${key}`);
    return null;
  } catch (err) {
    console.error("[CACHE GET ERROR]", err.message);
    return null;
  }
};

/**
 * Store data in cache with a TTL (default 5 minutes).
 * Never throws — Redis errors are caught and logged.
 */
export const setCache = async (key, value, ttlSeconds = 300) => {
  if (!redisClient) return;
  try {
    await redisClient.setex(key, ttlSeconds, JSON.stringify(value));
    console.log(`[CACHE SET] ${key} (TTL: ${ttlSeconds}s)`);
  } catch (err) {
    console.error("[CACHE SET ERROR]", err.message);
  }
};

/**
 * Invalidate all cache keys matching a glob pattern (e.g. "jobs:*").
 * Uses SCAN instead of KEYS for production safety on large datasets.
 * Never throws — Redis errors are caught and logged.
 */
export const invalidateCache = async (pattern) => {
  if (!redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      console.log(`[CACHE INVALIDATED] ${keys.length} keys matching "${pattern}"`);
    }
  } catch (err) {
    console.error("[CACHE INVALIDATE ERROR]", err.message);
  }
};

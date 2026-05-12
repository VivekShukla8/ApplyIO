import Redis from "ioredis";

let redisClient = null;

try {
  if (process.env.REDIS_URL) {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) return null; // Stop retrying after 3 attempts
        return Math.min(times * 200, 2000);
      },
    });

    redisClient.on("connect", () => {
      console.log("✅ Redis connected successfully");
    });

    redisClient.on("error", (err) => {
      console.error("❌ Redis connection error:", err.message);
    });
  } else {
    console.warn("⚠️  REDIS_URL not set — caching disabled, app will use MongoDB directly");
  }
} catch (err) {
  console.error("❌ Redis initialization failed:", err.message);
  redisClient = null;
}

export default redisClient;

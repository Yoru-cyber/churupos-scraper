import type { Redis } from "@upstash/redis";
import { scrapeBCV } from "../utils.js";

export const getLatestRate = async (redis: Redis, forceScrape = false) => {
  const cacheKey = "bcv_rate_latest";
  const historyKey = "bcv_history";
  if (!forceScrape) {
    const cached = await redis.get(cacheKey);
    if (cached) return { value: cached, source: "cache" };
  }
  const result = await scrapeBCV();
  if (result === null) return null;
  await redis.set(cacheKey, result, { ex: 86400 });
  await redis.lpush(
    historyKey,
    JSON.stringify({
      rate: result,
      date: new Date().toISOString(),
    }),
  );
  await redis.ltrim(historyKey, 0, 6);

  return { value: result, source: "scraper" };
};

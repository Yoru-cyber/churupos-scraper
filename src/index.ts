import { Hono } from "hono";
import { Redis } from "@upstash/redis";
import { getLatestRate } from "./services/bcvService.js";
const redis = new Redis({
  url: process.env.REDIS_URL,
  token: process.env.REDIS_TOKEN,
});
const app = new Hono().basePath("/api/v1");

app.use("*", async (c, next) => {
  if (c.req.path.includes("/update")) {
    return await next();
  }
  const clientToken = c.req.header("x-api-key");
  const serverSecret = process.env.API_SECRET_TOKEN;
  if (!clientToken || clientToken !== serverSecret) {
    return c.json(
      {
        success: false,
        message: "Unauthorized: Missing or invalid API token.",
      },
      401,
    );
  }
  await next();
});
app.get("/rate/bcv", async (c) => {
  const data = await getLatestRate(redis, false);

  if (!data) return c.json({ success: false, error: "Data unavailable" }, 503);

  return c.json({ success: true, ...data });
});
app.get("/rate/bcv/update", async (c) => {
  const authHeader = c.req.header("authorization");
  if (
    !process.env.CRON_SECRET ||
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return c.json({ success: false }, 401);
  }
  const data = await getLatestRate(redis, true);
  if (!data) return c.json({ success: false, error: "Update failed" }, 502);
  return c.json({
    success: true,
    message: "History and Cache updated",
    value: data.value,
  });
});
export default app;

// Tests must never reach real services, whatever is in the local .env files.
for (const key of [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "TURNSTILE_SECRET_KEY",
  "N8N_ALERT_WEBHOOK",
  "N8N_CHAT_WEBHOOK",
  "OPS_PASSWORD",
  "CHAT_DAILY_MODEL_CALLS",
]) {
  delete process.env[key];
}

process.env.RT_VERIFY_SECRET = "test-verify-secret";
process.env.ANTHROPIC_API_KEY = "test-key";

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const lastSentByKey = new Map();

function alertWebhookUrl() {
  return process.env.N8N_ALERT_WEBHOOK || process.env.N8N_CHAT_WEBHOOK || null;
}

/**
 * Fire a throttled ops alert (email/Slack via n8n).
 * Best-effort: never throws into the request path.
 */
export async function fireOpsAlert({
  code,
  message,
  detail = null,
  key = code,
}) {
  const url = alertWebhookUrl();
  if (!url) return false;

  const now = Date.now();
  const last = lastSentByKey.get(key) || 0;
  if (now - last < ALERT_COOLDOWN_MS) return false;
  lastSentByKey.set(key, now);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "ops_alert",
        code,
        message,
        detail: detail ? String(detail).slice(0, 500) : null,
        service: "rt2026-chat",
        checked_at: new Date().toISOString(),
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      console.error(`Ops alert failed: HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Ops alert dispatch failed:", err);
    return false;
  }
}

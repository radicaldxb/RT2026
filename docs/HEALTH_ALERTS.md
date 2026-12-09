# Chat health alerts

Keep Supabase from failing silently. Two layers:

1. **External uptime monitor** (required) — knows when the site or database is down even if nobody is chatting.
2. **Optional n8n alert** — emails you when a real visitor hits a conversation-load failure.

## 1. Health endpoint

```
GET https://radical-thinking.net/api/health
```

Healthy example:

```json
{
  "ok": true,
  "service": "rt2026-chat",
  "checks": {
    "supabase": { "ok": true, "code": "ok", "latency_ms": 120 },
    "anthropic_key": true,
    "verify_secret": true
  },
  "checked_at": "2026-12-08T17:00:00.000Z"
}
```

Unhealthy responses use **HTTP 503** with `"ok": false`.

The route only probes Supabase. It does not call Anthropic, so monitors do not burn AI credits.

## 2. UptimeRobot / Better Stack

1. Create an HTTP(s) monitor for `https://radical-thinking.net/api/health`
2. Interval: **5–15 minutes**
3. Alert when status is not **200**
4. Notify by email (or Slack)

This outside ping also counts as Supabase activity and reduces free-tier pause risk.

## 3. Optional visitor-failure alert (n8n)

1. Create an n8n webhook that emails you when `event` is `ops_alert`
2. Set `N8N_ALERT_WEBHOOK` in Netlify (production)
3. Redeploy

Payload shape:

```json
{
  "event": "ops_alert",
  "code": "conversation_load_failed",
  "message": "Chat could not load a conversation (Supabase likely down or misconfigured).",
  "detail": "…",
  "service": "rt2026-chat",
  "checked_at": "…"
}
```

Alerts are throttled to **once per 15 minutes** per failure key so one outage does not spam.

## 4. Netlify env checklist

Required for chat:

- `ANTHROPIC_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RT_VERIFY_SECRET`

Required for lead handoff:

- `N8N_QUALIFIED_WEBHOOK`
- `N8N_WARM_WEBHOOK`
- `N8N_JOB_WEBHOOK`
- `N8N_VENDOR_WEBHOOK`
- `N8N_QUICK_CONTACT_WEBHOOK`

Optional for ops alerts:

- `N8N_ALERT_WEBHOOK`

## Rate limits

Shared helper: `src/lib/rateLimit.js`.

| Route | Limit | Window |
| --- | --- | --- |
| `/api/chat` | 40 | 1 min / IP |
| `/api/chat` | 150 messages | 24 h / IP |
| `/api/verify` | 20 | 1 min / IP |
| `/api/verify` | 30 new conversations | 24 h / IP |
| `/api/unsubscribe` | 10 | 1 min / IP |
| `/api/track` | 30 | 1 min / IP |

If `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set (Netlify + local), limits are global via Upstash sliding windows. If unset or Upstash errors, the helper falls back to in-memory per instance.

## Spend caps

- **Per conversation:** 40 visitor messages, then the bot points to hello@radical-thinking.net.
- **Site-wide:** `CHAT_DAILY_MODEL_CALLS` AI replies per Dubai day (default 1500). Past that, visitors get an email fallback and one `chat_daily_budget_reached` ops alert fires per day.
- **Backstop:** set a monthly spend limit in the Anthropic console.

## Funnel and /ops

Anonymous daily counters live in Redis (`rt:funnel:YYYY-MM-DD`, kept 400 days). `/ops` shows the funnel and the last 40 conversations with source, device and country. It is protected by `OPS_PASSWORD` (browser login, any username) and returns 404 when that variable is unset. Ten wrong passwords from one IP lock it for 15 minutes.

## Weekly digest (n8n)

`GET https://radical-thinking.net/api/ops/digest` returns `{ subject, text, ... }` for the last 7 days versus the 7 before, plus leads and traffic sources.

1. **Schedule Trigger**: weekly, Monday 09:00 (Asia/Dubai).
2. **HTTP Request**: GET the URL above. Authentication: Generic, Basic Auth, any user, password = `OPS_PASSWORD`.
3. **Send Email** (or Gmail): Subject `{{ $json.subject }}`, Text `{{ $json.text }}`.

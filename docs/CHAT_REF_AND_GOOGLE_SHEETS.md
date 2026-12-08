# Chat page context (ref / source)

When a visitor opens chat from a specific page, the site sends **ref** and **source** so the assistant can tailor answers.

## Current architecture (live)

The chat UI posts to **`/api/chat`**, which:

1. Verifies the human-check cookie
2. Loads/saves conversation state in **Supabase**
3. Replies with **Anthropic** using `RT-BOT-FINAL-system-prompt.md` + `rt-knowledge.md`
4. Injects page context into the model system block:

```
- ref: fluffyfriends | none
- source: portfolio | insights | services | work | about | how-we-work | intelligence | none
```

5. Fires **n8n lead webhooks** only after qualification / quick-contact rules are met  
   (`N8N_QUALIFIED_WEBHOOK`, `N8N_WARM_WEBHOOK`, `N8N_JOB_WEBHOOK`, `N8N_VENDOR_WEBHOOK`, `N8N_QUICK_CONTACT_WEBHOOK`)

Google Sheets is **not** on the live reply path. Knowledge for answers lives in `rt-knowledge.md`. Keep that file current when work or services change.

Legacy **`/api/chatbot`** still proxies to `N8N_WEBHOOK_URL` for older workflows. The public chat UI does not use it.

## What the frontend sends

**URL params:** `?ref=<slug>&source=<source>`

| Entry point | Example | source |
|-------------|---------|--------|
| Work project | `/chat?ref=fluffyfriends&source=portfolio` | `portfolio` |
| Work index | `/chat?ref=work&source=work` | `work` |
| Insight article | `/chat?ref=ai-is-rocket-fuel&source=insights` | `insights` |
| Insights index | `/chat?ref=insights&source=insights` | `insights` |
| Services | `/chat?ref=services&source=services` | `services` |
| About | `/chat?ref=about&source=about` | `about` |
| How we work | `/chat?ref=how-we-work&source=how-we-work` | `how-we-work` |
| Intelligence | `/chat?ref=intelligence&source=intelligence` | `intelligence` |

Every message to `/api/chat` includes:

- `chatInput` – user message
- `sessionId` – session id
- `metadata` – when present: `{ ref, source, flow? }`

Allowed `source` values are enforced server-side in `src/app/api/chat/route.js`.

## Testing page context

1. Open a work project → **Talk to the Agent**
2. Complete human verify
3. Ask about the project
4. Confirm the reply uses details that match that project from `rt-knowledge.md`

## Ops

- Health: `GET /api/health` (see `docs/HEALTH_ALERTS.md`)
- Contact shown publicly: `hello@radical-thinking.net` only

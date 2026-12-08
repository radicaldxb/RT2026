# Test the site locally before Git & Netlify

Use these steps to run a temporary local version of the site.

## 1. Open a terminal in the project

```bash
cd "/Users/stephanvanwijk/Library/CloudStorage/Dropbox/Radical Thinking/RT Website/2026/RT2026"
```

(Or open the `RT2026` folder in Terminal / Cursor terminal.)

## 2. Install dependencies (if you haven’t already)

```bash
npm install
```

## 3. Environment (required for chat)

Copy `.env.local.example` to `.env.local` and fill in at least:

```bash
ANTHROPIC_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RT_VERIFY_SECRET=
```

Lead webhooks (`N8N_*_WEBHOOK`) are optional locally. Without them, chat still replies; lead handoff is skipped.

Do not commit `.env.local`.

## 4. Start the development server

**Option A – standard dev server**

```bash
npm run dev
```

**Option B – if you see a network/interface error**

```bash
npm run dev:local
```

When it’s ready you’ll see something like:

- **Local:** http://localhost:3000

## 5. Test in the browser

Open **http://localhost:3000** and check:

- [ ] **Home** – hero, formula, footer
- [ ] **Insights** – http://localhost:3000/insights
- [ ] **Insight article** – http://localhost:3000/insights/ai-is-rocket-fuel
- [ ] **Work** – http://localhost:3000/work and a few project pages
- [ ] **Chat** – http://localhost:3000/chat (math verify, then a real reply)
- [ ] **Health** – http://localhost:3000/api/health → `{"ok":true,...}`
- [ ] **Redirect** – http://localhost:3000/about-us → `/about`
- [ ] **Images** – work and insights images load

## 6. Optional: production-like build

```bash
npm run build
npm run start
```

Then open http://localhost:3000 again. Stop with `Ctrl+C` when done.

## 7. Stop the dev server

Press **Ctrl+C** in the terminal.

---

**Architecture note:** Live chat uses `/api/chat` (Anthropic + Supabase + `rt-knowledge.md`). Legacy `/api/chatbot` (n8n proxy) is not the active UI path.

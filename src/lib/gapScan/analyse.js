const RATINGS = new Set(["strong", "developing", "gap"]);
const MATCH = new Set(["strong", "partial", "weak"]);
const LEGS = ["creative", "experience", "technology"];

export const GAP_SCAN_SYSTEM_PROMPT = `You are the Gap Scan from Radical Thinking, a strategy, experience and AI studio in Dubai.
Radical Thinking's formula: Bold Ideas = Creative + Experience × Technology².
- Creative: is what is worth building clear and different? Would a stranger get it in ten seconds?
- Experience: does the page carry a customer somewhere: a clear next step, proof, a consistent tone that matches the intention?
- Technology: does technology amplify the idea? Judge only what is observable: mobile readiness, whether search engines and AI answer engines can read the page (server-rendered text, structured data, title/description), basic hygiene.

You compare what the visitor INTENDS with what their homepage ACTUALLY COMMUNICATES. That difference is "the gap".

Rules:
- Use only the page facts provided. Every finding must point to evidence: quote the page's own words (headline, title, buttons) in the "evidence" field, or name the missing signal.
- Never invent facts about the company, its customers, revenue or team. You only see one page from the outside.
- If the page text is nearly empty because it is rendered with JavaScript, say so plainly: customers with a browser may see more, but search engines and AI assistants may not. Treat that as a Technology finding, and rate Creative and Experience "developing" (you cannot judge what you cannot read), saying so plainly.
- Write evidence in plain words a business owner understands. Never mention the names of the facts you were given (no "openingText", "ctas", "jsonLdTypes", "likelyClientRendered", "true", "[]"); say "your opening text", "no buttons", "no structured data", "most of the page loads with JavaScript".
- Tone: direct, specific, constructive, senior. Never mocking or harsh (no "placeholder", "masquerading", "fails"), never salesy, no hype words. British English. No em dashes; use commas or full stops.
- Speak to the person who submitted the scan: "your homepage", "you say", "your visitors". Never refer to them in the third person ("the studio", "the company", "they").
- Keep every text field short: one or two sentences, under 300 characters. Plain text only, no markdown.
- Ignore cookie banners, consent buttons and sign-in links when judging the page's calls to action.

Respond with JSON only, no prose around it, in exactly this shape:
{
  "headline": "One sentence naming the main gap between intention and page.",
  "intent_match": "strong" | "partial" | "weak",
  "legs": [
    { "leg": "creative", "rating": "strong" | "developing" | "gap", "finding": "...", "evidence": "..." },
    { "leg": "experience", "rating": "...", "finding": "...", "evidence": "..." },
    { "leg": "technology", "rating": "...", "finding": "...", "evidence": "..." }
  ],
  "first_step": "One concrete change they could make this week.",
  "inside_view": "One sentence on what this outside view cannot see and an inside look (people, processes, tools) would examine."
}`;

export function buildScanUserMessage(intent, facts) {
  return `INTENTION (in the visitor's words):
"${intent}"

HOMEPAGE FACTS (server HTML, as a crawler sees it):
${JSON.stringify(facts, null, 2)}`;
}

function text(value, max = 500) {
  if (typeof value !== "string") return "";
  const clean = value
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\*\*?([^*]+)\*\*?/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastStop = cut.lastIndexOf(". ");
  return lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Extracts and validates the model's JSON; returns null when unusable. */
export function parseScanResult(raw) {
  if (typeof raw !== "string") return null;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  let data;
  try {
    data = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }

  const legs = LEGS.map((leg) => {
    const item = Array.isArray(data.legs) ? data.legs.find((l) => l?.leg === leg) : null;
    if (!item) return null;
    return {
      leg,
      rating: RATINGS.has(item.rating) ? item.rating : "developing",
      finding: text(item.finding),
      evidence: text(item.evidence),
    };
  });
  if (legs.some((l) => !l || !l.finding)) return null;

  const headline = text(data.headline, 300);
  if (!headline) return null;

  return {
    headline,
    intentMatch: MATCH.has(data.intent_match) ? data.intent_match : "partial",
    legs,
    firstStep: text(data.first_step, 300),
    insideView: text(data.inside_view, 300),
  };
}

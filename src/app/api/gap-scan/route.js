import Anthropic from "@anthropic-ai/sdk";
import { checkRateLimit, getClientIp, rateLimitJsonResponse } from "@/lib/rateLimit";
import { isTurnstileEnabled, verifyTurnstileToken } from "@/lib/turnstile";
import { reserveModelCall } from "@/lib/chatBudget";
import { trackFunnel } from "@/lib/funnel";
import { rememberScan } from "@/lib/gapScan/recent";
import { fetchPublicPage, normaliseUrl, ScanFetchError } from "@/lib/gapScan/safeFetch";
import { extractPageFacts } from "@/lib/gapScan/extract";
import { GAP_SCAN_SYSTEM_PROMPT, buildScanUserMessage, parseScanResult } from "@/lib/gapScan/analyse";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.GAP_SCAN_MODEL || "claude-haiku-4-5-20251001";
const INTENT_MIN = 10;
const INTENT_MAX = 300;

let anthropicClient = null;
function getAnthropic() {
  if (!anthropicClient && process.env.ANTHROPIC_API_KEY) {
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return anthropicClient;
}

function json(body, status = 200) {
  return Response.json(body, { status });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const url = normaliseUrl(body?.url);
  const intent = typeof body?.intent === "string" ? body.intent.replace(/\s+/g, " ").trim() : "";
  if (!url) return json({ error: "Enter a public website address, for example yourcompany.com." }, 400);
  if (intent.length < INTENT_MIN || intent.length > INTENT_MAX) {
    return json({ error: `Describe what you intend in ${INTENT_MIN} to ${INTENT_MAX} characters.` }, 400);
  }

  const ip = getClientIp(req);
  if (isTurnstileEnabled() && !(await verifyTurnstileToken(body?.turnstileToken, ip))) {
    return json({ error: "We could not verify you are human. Refresh the page and try again." }, 403);
  }

  for (const rule of [
    { prefix: "gap-scan", limit: 3, windowMs: 10 * 60_000 },
    { prefix: "gap-scan-day", limit: 10, windowMs: 86_400_000 },
  ]) {
    const limit = await checkRateLimit(req, rule);
    if (limit.limited) return rateLimitJsonResponse(limit.retryAfterSec);
  }

  const anthropic = getAnthropic();
  if (!anthropic) return json({ error: "The scan is temporarily unavailable." }, 503);

  await trackFunnel("gap_scan_run");

  let page;
  try {
    page = await fetchPublicPage(url);
  } catch (err) {
    const message = err instanceof ScanFetchError ? err.message : "We could not read that website.";
    await trackFunnel("gap_scan_unreadable");
    await rememberScan({ url: url.toString(), intent, error: err?.code || "fetch" });
    return json({ error: message }, 422);
  }

  const facts = extractPageFacts(page.html, page.finalUrl);

  const budget = await reserveModelCall();
  if (!budget.allowed) {
    return json({ error: "The scan is taking a breather today. Try again tomorrow or email hello@radical-thinking.net." }, 503);
  }

  let result = null;
  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1200,
      system: GAP_SCAN_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildScanUserMessage(intent, facts) }],
    });
    const raw = response.content?.map((c) => (c.type === "text" ? c.text : "")).join("") || "";
    result = parseScanResult(raw);
  } catch (err) {
    console.error("Gap scan model call failed:", err?.message || err);
  }

  if (!result) {
    await rememberScan({ url: facts.url, intent, error: "analysis" });
    return json({ error: "The scan could not finish this time. Please try again." }, 502);
  }

  await trackFunnel("gap_scan_done");
  await rememberScan({
    url: facts.url,
    intent,
    headline: result.headline,
    ratings: Object.fromEntries(result.legs.map((l) => [l.leg, l.rating])),
  });

  return json({
    url: facts.url,
    title: facts.title,
    result,
    signals: {
      wordCount: facts.wordCount,
      likelyClientRendered: facts.likelyClientRendered,
      hasViewport: facts.hasViewport,
      structuredData: facts.jsonLdTypes.length > 0,
      metaDescription: Boolean(facts.metaDescription),
      https: facts.https,
    },
  });
}


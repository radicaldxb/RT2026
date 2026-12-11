import { cookies } from "next/headers";
import Anthropic from "@anthropic-ai/sdk";
import {
  COOKIE,
  cookieOptions,
  getVerifySecret,
  isPayloadValid,
  refreshVerifiedPayload,
  signPayload,
  TTL,
  verifySignedToken,
} from "@/lib/verifyToken";
import { getSystemPrompt } from "@/lib/rtbot/systemPrompt";
import { getKnowledge } from "@/lib/rtbot/knowledgeLoader";
import { detectEarlyExit } from "@/lib/rtbot/exitDetector";
import {
  applyConfirmedIntentFloor,
  categoryFromScore,
  isPlausiblePersonName,
  scoreConversation,
} from "@/lib/rtbot/scorer";
import { applyVisitorGeo, getVisitorCountry } from "@/lib/rtbot/gdpr";
import {
  extractLeadFields,
  generateSituationRead,
  isSituationReadMessage,
  isVendorExitMessage,
  isWrapUpMessage,
  resolveWrapUpConfirmation,
  buildWrapUpConfirmationMessage,
  shouldForceWrapUpConfirmation,
  wrapUpSystemNote,
  isValidEmail,
  visitorProvidedEmail,
} from "@/lib/rtbot/wrapUp";
import {
  fireJobSeeker,
  fireQualifiedLead,
  fireQuickContact,
  fireVendor,
  fireWarmLead,
  shouldBlockWebhook,
} from "@/lib/rtbot/webhooks";
import { fireOpsAlert } from "@/lib/rtbot/alerts";
import { stripInternalNarration } from "@/lib/rtbot/replySanitizer";
import { loadConversation, saveConversation } from "@/lib/rtbot/conversations";
import {
  FLOW,
  buildActiveFlowSystemBlock,
  flowRoutingSystemNote,
  isQuickContactReadyToFire,
  processQuickContactTurn,
  resolveFlowForTurn,
  getQuickContactStep,
} from "@/lib/rtbot/flowRouter";
import {
  checkRateLimit,
  getClientIp,
  rateLimitJsonResponse,
} from "@/lib/rateLimit";
import { reserveModelCall } from "@/lib/chatBudget";
import { trackFunnel } from "@/lib/funnel";
import { buildVisitorProfile, sanitizeEntry } from "@/lib/rtbot/visitorProfile";

const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const REF_RE = /^[a-z0-9-]{1,64}$/;
const ALLOWED_SOURCES = new Set([
  "home",
  "portfolio",
  "insights",
  "services",
  "work",
  "about",
  "how-we-work",
  "intelligence",
]);
const ALLOWED_FLOWS = new Set(["bold_idea", "business_problem", "quick_contact"]);
const UPSTREAM_TIMEOUT_MS = 30_000;
const MODEL = "claude-haiku-4-5-20251001";
const CHAT_RATE_LIMIT = 40;
const CHAT_RATE_WINDOW_MS = 60_000;
const MAX_MODEL_MESSAGES = 40;
const MAX_USER_TURNS_PER_SESSION = 40;
const CHAT_IP_DAILY_LIMIT = 150;
const DAY_MS = 86_400_000;
const CONTACT_LINKEDIN = "linkedin.com/company/radicalthinking";
const SESSION_CAP_REPLY = `We have covered a lot of ground here. To take it further, message us on LinkedIn (${CONTACT_LINKEDIN}) and Stephan will pick it up personally.`;
const IP_CAP_REPLY = `You have reached today's chat limit. Please come back tomorrow, or message us on LinkedIn (${CONTACT_LINKEDIN}).`;
const BUDGET_REPLY = `The assistant is taking a breather right now. Please try again tomorrow, or message us on LinkedIn (${CONTACT_LINKEDIN}).`;

let anthropicClient = null;

function getAnthropic() {
  if (!anthropicClient) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return null;
    anthropicClient = new Anthropic({ apiKey });
  }
  return anthropicClient;
}

function sanitizeMetadata(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  if (typeof raw.ref === "string" && REF_RE.test(raw.ref)) out.ref = raw.ref;
  if (typeof raw.source === "string" && ALLOWED_SOURCES.has(raw.source)) {
    out.source = raw.source;
  }
  if (typeof raw.flow === "string" && ALLOWED_FLOWS.has(raw.flow)) {
    out.flow = raw.flow;
  }
  const entry = sanitizeEntry(raw.entry);
  if (entry) out.entry = entry;
  return out;
}

function reachedSummary(meta) {
  return Boolean(
    meta?.wrap_up_confirmed ||
      meta?.qualified_fired ||
      meta?.warm_fired ||
      meta?.quick_contact_fired ||
      meta?.vendor_fired ||
      meta?.job_seeker_fired
  );
}

async function trackTurnProgress(before, meta, { turnNumber, isFirstApiTurn }) {
  const steps = [];
  if (isFirstApiTurn) steps.push("first_reply");
  if (!before.hadName && meta?.captured_name) steps.push("name_given");
  if (!before.hadEmail && isValidEmail(meta?.captured_email)) steps.push("email_given");
  if (turnNumber === 3) steps.push("engaged_3");
  if (!before.hadSummary && reachedSummary(meta)) steps.push("summary");
  await trackFunnel(...steps);
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

async function requireVerifiedCookie(sessionId) {
  const secret = getVerifySecret();
  if (!secret) {
    return { error: jsonResponse({ error: "Server configuration error", code: "missing_verify_secret" }, 500) };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE.verified)?.value;
  const payload = verifySignedToken(token, secret);

  if (!payload || payload.type !== "verified" || !isPayloadValid(payload)) {
    return { error: jsonResponse({ error: "Verification required" }, 401) };
  }

  if (
    typeof payload.sessionId === "string" &&
    payload.sessionId &&
    payload.sessionId !== sessionId
  ) {
    return { error: jsonResponse({ error: "Verification required" }, 401) };
  }

  const refreshed = refreshVerifiedPayload({
    ...payload,
    sessionId: payload.sessionId || sessionId,
  });
  if (refreshed) {
    cookieStore.set(
      COOKIE.verified,
      signPayload(refreshed, secret),
      cookieOptions(TTL.verifySec)
    );
  }

  return { ok: true };
}

function buildPageContext(metadata, country, gdprRequired, meta = {}, omittedMessages = 0) {
  const flow = meta.flow || "none";
  const qcAnswers = Number(meta.quick_contact_answers) || 0;
  let context = `Current page context:
- ref: ${metadata.ref || "none"}
- source: ${metadata.source || "none"}
- gdpr_required: ${gdprRequired}
- visitor_country: ${country || "unknown"}
- conversation_flow: ${flow}
- quick_contact_answers: ${qcAnswers}
- captured_name: ${meta.captured_name || "none"}`;

  if (omittedMessages > 0) {
    context += `
- earlier_messages_omitted: ${omittedMessages} (older turns are not shown; do not re-ask for details already captured below)
- captured_email: ${meta.captured_email || "none"}
- captured_company: ${meta.captured_company || "none"}
- problem_summary: ${meta.problem_summary || "none"}`;
  }
  return context;
}

/**
 * Keeps the model payload bounded on long chats. The full history is still
 * saved and used for scoring and lead extraction. Anthropic requires the
 * first message to be from the user, so the cut moves forward to one.
 */
function trimHistoryForModel(history) {
  if (history.length <= MAX_MODEL_MESSAGES) return { messages: history, omitted: 0 };
  let start = history.length - MAX_MODEL_MESSAGES;
  while (start < history.length - 1 && history[start].role !== "user") start += 1;
  return { messages: history.slice(start), omitted: start };
}

function mergeContactIntoMeta(meta, fields) {
  // Drop stale placeholders like "Not yet provided"
  if (meta.captured_email && !isValidEmail(meta.captured_email)) {
    meta.captured_email = null;
  }
  if (isValidEmail(fields.email)) meta.captured_email = fields.email.trim();
  if (fields.name && isPlausiblePersonName(fields.name)) {
    meta.captured_name = fields.name;
  } else if (meta.captured_name && !isPlausiblePersonName(meta.captured_name)) {
    meta.captured_name = null;
  }
  if (fields.company) meta.captured_company = fields.company;
  if (fields.url) meta.captured_url = fields.url;
  if (fields.location) meta.captured_location = fields.location;
  if (fields.problem_summary) meta.problem_summary = fields.problem_summary;
  if (fields.situation_read) meta.situation_read = fields.situation_read;
  if (fields.budget) meta.captured_budget = fields.budget;
  if (fields.role_interest) meta.role_interest = fields.role_interest;
  return meta;
}

async function dispatchQualificationEvents({
  sessionId,
  score,
  exitCategory,
  session,
  conversationHistory,
  chatInput,
  assistantReply,
  unsubscribeToken,
}) {
  if (session.meta?.no_contact === true) {
    return { ...session.meta };
  }

  const meta = { ...session.meta };
  const gdprRequired = meta.gdpr_required === true;
  const fields = extractLeadFields(conversationHistory, meta);
  mergeContactIntoMeta(meta, fields);

  // Store Situation Read when delivered (not only at webhook fire time)
  if (isSituationReadMessage(assistantReply)) {
    meta.situation_read = assistantReply;
    fields.situation_read = assistantReply;
  }

  // When wrap-up lists a real Email:, write it to meta if the visitor provided it.
  if (isWrapUpMessage(assistantReply)) {
    const wrapEmailMatch = assistantReply.match(/^\s*Email:\s*(.+)$/im);
    const wrapEmail = wrapEmailMatch?.[1]?.trim() || null;
    if (
      isValidEmail(wrapEmail) &&
      visitorProvidedEmail(conversationHistory, wrapEmail, session.meta?.captured_email)
    ) {
      meta.captured_email = wrapEmail;
      fields.email = wrapEmail;
    }
  }

  // Email submission turns must never be treated as wrap-up confirmation.
  const isEmailSubmissionTurn = /@/.test(String(chatInput || ""));

  const wrapUp = isEmailSubmissionTurn
    ? { confirmed: false, declined: false, clearPending: false }
    : resolveWrapUpConfirmation({
        priorMeta: session.meta,
        userMessage: chatInput,
        gdprRequired,
      });

  if (wrapUp.clearPending) {
    meta.wrap_up_pending = false;
  }

  if (wrapUp.declined) {
    meta.wrap_up_confirmed = false;
    if (wrapUp.gdprDeclined) {
      meta.gdpr_opt_in = false;
    }
    return meta;
  }

  if (wrapUp.confirmed) {
    meta.wrap_up_confirmed = true;
    meta.gdpr_opt_in = true;
  }

  // Pending only after a real visitor-provided email is in meta — never from
  // an assistant "Email:" line in a premature wrap-up message.
  // Email-submission turns skip confirmation above, but may still open pending
  // once the wrap-up reply is delivered with a captured email.
  if (
    isWrapUpMessage(assistantReply) &&
    isValidEmail(meta.captured_email) &&
    visitorProvidedEmail(conversationHistory, meta.captured_email, session.meta?.captured_email)
  ) {
    meta.wrap_up_pending = true;
  }

  // Confirmed wrap-up + email + problem beats keyword scoring
  applyConfirmedIntentFloor(score, {
    wrap_up_confirmed: meta.wrap_up_confirmed,
    email: fields.email || meta.captured_email,
    problem_summary: fields.problem_summary || meta.problem_summary,
  });

  if (shouldBlockWebhook(meta)) {
    return meta;
  }

  const hasConfirmedOptIn =
    (wrapUp.confirmed || meta.wrap_up_confirmed) && meta.gdpr_opt_in !== false;

  const canFireEmailWebhook = hasConfirmedOptIn && fields.email;

  if (canFireEmailWebhook && meta.flow !== FLOW.QUICK_CONTACT) {
    const gdprOptIn = gdprRequired ? meta.gdpr_opt_in === true : true;

    // Prefer full Situation Read / close summary; otherwise build from conversation
    const richSummary = generateSituationRead(conversationHistory, {
      ...meta,
      situation_read: fields.situation_read,
    });
    if (richSummary) {
      fields.situation_read = richSummary;
      meta.situation_read = richSummary;
    }
    if (!fields.problem_summary) {
      fields.problem_summary = meta.problem_summary;
    }

    if (meta.wrap_up_confirmed && !meta.qualified_fired && score.total >= 9) {
      meta.qualified_fired = true;
      const sent = await fireQualifiedLead({
        fields,
        score,
        unsubscribeToken,
        gdprOptIn,
        sessionId,
      });
      if (sent) {
        meta.email_opt_in = true;
        meta.last_webhook_event = "qualified_lead";
        delete meta.last_webhook_skip;
        delete meta.last_webhook_error;
      } else {
        meta.last_webhook_error = "qualified_lead_failed";
      }
    } else if (
      meta.wrap_up_confirmed &&
      !meta.warm_fired &&
      score.total >= 5 &&
      score.total < 9
    ) {
      meta.warm_fired = true;
      const sent = await fireWarmLead({
        fields,
        score,
        unsubscribeToken,
        gdprOptIn,
        sessionId,
      });
      if (sent) {
        meta.email_opt_in = true;
        meta.last_webhook_event = "warm_lead";
        delete meta.last_webhook_skip;
        delete meta.last_webhook_error;
      } else {
        meta.last_webhook_error = "warm_lead_failed";
      }
    } else if (score.total < 5) {
      meta.last_webhook_skip = "score_below_5";
    }
  } else if (meta.wrap_up_pending && fields.email && !meta.wrap_up_confirmed) {
    meta.last_webhook_skip = "awaiting_confirmation";
  } else if (meta.wrap_up_confirmed && fields.email && !meta.qualified_fired && !meta.warm_fired) {
    if (score.total < 5) meta.last_webhook_skip = "score_below_5";
    else if (!fields.email) meta.last_webhook_skip = "missing_email";
  }

  const gdprAllowsContact = !gdprRequired || meta.gdpr_opt_in === true;

  const vendorReady =
    (exitCategory === "vendor" || meta.vendor_flow) &&
    fields.email &&
    fields.company &&
    isVendorExitMessage(assistantReply) &&
    !meta.vendor_fired &&
    gdprAllowsContact;

  if (vendorReady && !shouldBlockWebhook(meta)) {
    // Claim before send to reduce duplicate fires on retry.
    meta.vendor_fired = true;
    const sent = await fireVendor({ fields, unsubscribeToken });
    if (sent) {
      meta.email_opt_in = true;
      meta.last_webhook_event = "vendor";
      delete meta.last_webhook_error;
    } else {
      meta.last_webhook_error = "vendor_failed";
    }
  } else if (
    (exitCategory === "vendor" || meta.vendor_flow) &&
    fields.email &&
    !gdprAllowsContact &&
    !meta.vendor_fired
  ) {
    meta.last_webhook_skip = "gdpr_opt_in_required";
  }

  if (exitCategory === "vendor") {
    meta.vendor_flow = true;
  }

  const jobReady =
    (exitCategory === "jobseeker" || meta.job_seeker_flow) &&
    fields.email &&
    fields.name &&
    fields.role_interest &&
    !meta.job_seeker_fired &&
    gdprAllowsContact;

  if (jobReady && !shouldBlockWebhook(meta)) {
    meta.job_seeker_fired = true;
    const sent = await fireJobSeeker({ fields, unsubscribeToken });
    if (sent) {
      meta.email_opt_in = true;
      meta.last_webhook_event = "job_seeker";
      delete meta.last_webhook_error;
    } else {
      meta.last_webhook_error = "job_seeker_failed";
    }
  } else if (
    (exitCategory === "jobseeker" || meta.job_seeker_flow) &&
    fields.email &&
    !gdprAllowsContact &&
    !meta.job_seeker_fired
  ) {
    meta.last_webhook_skip = "gdpr_opt_in_required";
  }

  if (exitCategory === "jobseeker") {
    meta.job_seeker_flow = true;
  }

  // Flow 5: fire only the quick-contact webhook after closed capture — never qualified/warm.
  if (isQuickContactReadyToFire(meta) && !shouldBlockWebhook(meta) && gdprAllowsContact) {
    meta.quick_contact_fired = true;
    const sent = await fireQuickContact({
      fields: {
        name: fields.name || meta.captured_name || null,
        email: fields.email || meta.captured_email || null,
        problem: meta.qc_help || meta.qc_problem || null,
        help: meta.qc_help || meta.qc_problem || null,
      },
      unsubscribeToken,
      sessionId,
    });
    if (sent) {
      meta.email_opt_in = true;
      meta.last_webhook_event = "quick_contact";
      delete meta.last_webhook_skip;
      delete meta.last_webhook_error;
    } else {
      meta.last_webhook_error = "quick_contact_failed";
    }
  } else if (
    isQuickContactReadyToFire(meta) &&
    !gdprAllowsContact &&
    !meta.quick_contact_fired
  ) {
    meta.last_webhook_skip = "gdpr_opt_in_required";
  }

  return meta;
}

export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    if (
      typeof body?.sessionId !== "string" ||
      !SESSION_ID_RE.test(body.sessionId)
    ) {
      return jsonResponse({ error: "sessionId is required" }, 400);
    }
    const sessionId = body.sessionId;

    const verified = await requireVerifiedCookie(sessionId);
    if (verified.error) return verified.error;

    const rate = await checkRateLimit(req, {
      prefix: "chat",
      limit: CHAT_RATE_LIMIT,
      windowMs: CHAT_RATE_WINDOW_MS,
      identifier: getClientIp(req),
    });
    if (rate.limited) {
      return rateLimitJsonResponse(rate.retryAfterSec || 60);
    }

    const chatInput = body?.chatInput;
    const metadata = sanitizeMetadata(body?.metadata);

    if (!chatInput || typeof chatInput !== "string") {
      return jsonResponse({ error: "chatInput must be a non-empty string" }, 400);
    }

    if (chatInput.length > 500) {
      return jsonResponse({
        reply: "Message is too long. Please limit it to 500 characters.",
      });
    }

    const dailyRate = await checkRateLimit(req, {
      prefix: "chat-day",
      limit: CHAT_IP_DAILY_LIMIT,
      windowMs: DAY_MS,
      identifier: getClientIp(req),
    });
    if (dailyRate.limited) {
      await trackFunnel("ip_cap_hit");
      return jsonResponse({ reply: IP_CAP_REPLY, limit: "ip_daily" });
    }

    const anthropic = getAnthropic();
    if (!anthropic) {
      console.error("Missing ANTHROPIC_API_KEY environment variable");
      return jsonResponse({ error: "Server configuration error", code: "missing_anthropic_key" }, 500);
    }

    const country = await getVisitorCountry(req);

    let session;
    try {
      session = await loadConversation(sessionId);
    } catch (err) {
      console.error("Failed to load conversation:", err);
      const code =
        err?.message === "Missing Supabase configuration"
          ? "missing_supabase_config"
          : "conversation_load_failed";
      // Throttled ops alert — does not block the visitor response.
      fireOpsAlert({
        code,
        message: "Chat could not load a conversation (Supabase likely down or misconfigured).",
        detail: err?.message || String(err),
        key: "conversation_load_failed",
      }).catch(() => {});
      return jsonResponse({ error: "Server configuration error", code }, 500);
    }

    applyVisitorGeo(session.meta, country);
    const resolvedCountry = session.meta.visitor_country || "unknown";
    const gdprRequired = session.meta.gdpr_required === true;
    if (!session.meta.visitor) {
      session.meta.visitor = buildVisitorProfile({
        entry: metadata.entry,
        metadata,
        userAgent: req.headers.get("user-agent"),
      });
    }

    const priorUserTurns = session.messages.filter((m) => m.role === "user").length;
    const turnNumber = priorUserTurns + 1;
    const exitCategory = detectEarlyExit(chatInput, turnNumber);
    const isFirstApiTurn = session.messages.length === 0;
    const progressBefore = {
      hadName: Boolean(session.meta.captured_name),
      hadEmail: isValidEmail(session.meta.captured_email),
      hadSummary: reachedSummary(session.meta),
    };
    const progressTurn = { turnNumber, isFirstApiTurn };

    if (priorUserTurns >= MAX_USER_TURNS_PER_SESSION) {
      await trackFunnel("session_cap_hit");
      return jsonResponse({ reply: SESSION_CAP_REPLY, limit: "session" });
    }

    if (
      (exitCategory === "vendor" || exitCategory === "jobseeker") &&
      session.meta.flow === FLOW.QUICK_CONTACT &&
      getQuickContactStep(session.meta) < 3
    ) {
      session.meta.flow = null;
      session.meta.quick_contact_answers = 0;
    }

    const fieldsBeforeReply = extractLeadFields(
      [...session.messages, { role: "user", content: chatInput }],
      session.meta
    );
    const emailJustCaptured = Boolean(
      isValidEmail(fieldsBeforeReply.email) && !isValidEmail(session.meta.captured_email)
    );
    mergeContactIntoMeta(session.meta, fieldsBeforeReply);

    const resolvedFlow = resolveFlowForTurn({
      meta: session.meta,
      chatInput,
      exitCategory,
      requestedFlow: metadata.flow || null,
    });
    const flowJustSet = Boolean(resolvedFlow && !session.meta.flow);
    if (resolvedFlow) {
      session.meta.flow = resolvedFlow;
    }
    if (
      !session.meta.flow &&
      metadata.flow &&
      ALLOWED_FLOWS.has(metadata.flow) &&
      exitCategory !== "vendor" &&
      exitCategory !== "jobseeker"
    ) {
      session.meta.flow = metadata.flow;
    }

    if (
      session.meta.flow === FLOW.QUICK_CONTACT &&
      exitCategory !== "vendor" &&
      exitCategory !== "jobseeker"
    ) {
      const qc = processQuickContactTurn(session.meta, chatInput, {
        gdprRequired,
      });
      if (qc?.handoff) {
        Object.assign(session.meta, qc.meta);
        // Fall through to Anthropic for substantive post-contact questions.
      } else if (qc) {
        Object.assign(session.meta, qc.meta);
        const reply = qc.reply;
        const updatedHistory = [
          ...session.messages,
          { role: "user", content: chatInput },
          { role: "assistant", content: reply },
        ];
        const score = scoreConversation(updatedHistory);
        let meta;
        try {
          meta = await dispatchQualificationEvents({
            sessionId,
            score,
            exitCategory,
            session: { ...session, meta: session.meta },
            conversationHistory: updatedHistory,
            chatInput,
            assistantReply: reply,
            unsubscribeToken: session.unsubscribe_token,
          });
        } catch (err) {
          console.error("Quick contact dispatch failed:", err);
          meta = session.meta;
        }
        try {
          await saveConversation(sessionId, {
            messages: updatedHistory,
            qualification_score: score.total,
            category: categoryFromScore(score.total, exitCategory),
            meta,
            unsubscribe_token: session.unsubscribe_token,
            email_opt_in: meta.email_opt_in === true ? true : session.email_opt_in,
          });
        } catch (err) {
          console.error("Failed to save conversation:", err);
        }
        await trackTurnProgress(progressBefore, meta, progressTurn);
        return jsonResponse({ reply });
      }
    }

    const shouldPromptWrapUp =
      emailJustCaptured &&
      !exitCategory &&
      session.meta.flow !== FLOW.QUICK_CONTACT &&
      !session.meta.wrap_up_confirmed &&
      !session.meta.wrap_up_pending &&
      !session.meta.vendor_flow &&
      !session.meta.job_seeker_flow;

    let userContent = chatInput;
    if (exitCategory) {
      userContent = `[System note: early_exit_category=${exitCategory}]\n\n${chatInput}`;
    } else if (shouldPromptWrapUp) {
      userContent = `${wrapUpSystemNote({ gdprRequired })}\n\n${chatInput}`;
    } else if (isFirstApiTurn) {
      const routingNote = flowJustSet ? ` ${flowRoutingSystemNote(resolvedFlow)}` : "";
      userContent = `[System note: The chat UI already showed: "What's on your mind? A bold idea you want to bring to life, help with something in your business, or just looking to get in touch?" Opening chips may send: "I have a bold idea", "I have a business problem", "Get in touch", or "Tell me about Radical Thinking". The message below is the visitor's first message. Do not repeat that opening. Do not ask them to choose from a list. If they chose get in touch or describe help they need, that path is handled separately. Engage with their message first and give them something useful. If name is not yet captured, end your reply with one light, natural ask for their name.${routingNote}]\n\n${chatInput}`;
    } else if (flowJustSet && resolvedFlow) {
      userContent = `${flowRoutingSystemNote(resolvedFlow)}\n\n${chatInput}`;
    }

    const conversationHistory = [
      ...session.messages,
      { role: "user", content: userContent },
    ];

    const modelHistory = trimHistoryForModel(conversationHistory);

    const budget = await reserveModelCall();
    if (!budget.allowed) {
      await trackFunnel("budget_hit");
      return jsonResponse({ reply: BUDGET_REPLY, limit: "budget" });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    let response;
    try {
      const systemBlocks = [
        {
          type: "text",
          text: getSystemPrompt(),
          cache_control: { type: "ephemeral" },
        },
        {
          type: "text",
          text: getKnowledge(),
          cache_control: { type: "ephemeral" },
        },
        {
          type: "text",
          text: buildPageContext(
            metadata,
            resolvedCountry,
            gdprRequired,
            session.meta,
            modelHistory.omitted
          ),
        },
      ];
      const flowLock = buildActiveFlowSystemBlock(session.meta);
      if (flowLock) {
        systemBlocks.push({ type: "text", text: flowLock });
      }

      response = await anthropic.messages.create(
        {
          model: MODEL,
          max_tokens: 500,
          system: systemBlocks,
          messages: modelHistory.messages,
        },
        { signal: controller.signal }
      );
    } catch (err) {
      if (err?.name === "AbortError") {
        return jsonResponse({ error: "Upstream request timed out" }, 504);
      }
      console.error("Anthropic API error:", err);
      return jsonResponse({ error: "Upstream request failed" }, 502);
    } finally {
      clearTimeout(timeout);
    }

    const rawReply = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("")
      .trim();

    let reply = stripInternalNarration(rawReply) || rawReply;

    const fieldsAfterReply = extractLeadFields(
      [...conversationHistory, { role: "assistant", content: reply || "" }],
      session.meta
    );
    const emailCapturedThisTurn = Boolean(
      isValidEmail(fieldsAfterReply.email) && !isValidEmail(session.meta.captured_email)
    );

    if (
      shouldForceWrapUpConfirmation({
        meta: session.meta,
        fields: fieldsAfterReply,
        emailJustCaptured: emailCapturedThisTurn,
        assistantReply: reply,
      })
    ) {
      const nutshell = generateSituationRead(conversationHistory, {
        ...session.meta,
        situation_read: fieldsAfterReply.situation_read || session.meta.situation_read,
        problem_summary: fieldsAfterReply.problem_summary || session.meta.problem_summary,
        captured_name: fieldsAfterReply.name || session.meta.captured_name,
      });
      reply = buildWrapUpConfirmationMessage({
        fields: fieldsAfterReply,
        gdprRequired,
        nutshell,
      });
    }

    const updatedHistory = [
      ...conversationHistory,
      { role: "assistant", content: reply || "I need a moment. Could you say that again?" },
    ];

    const score = scoreConversation(updatedHistory);
    const category = categoryFromScore(score.total, exitCategory);

    let meta;
    let emailOptIn = session.email_opt_in;
    try {
      meta = await dispatchQualificationEvents({
        sessionId,
        score,
        exitCategory,
        session,
        conversationHistory: updatedHistory,
        chatInput,
        assistantReply: reply,
        unsubscribeToken: session.unsubscribe_token,
      });
      if (meta.email_opt_in === true) {
        emailOptIn = true;
        delete meta.email_opt_in;
      }
    } catch (err) {
      console.error("Qualification webhook dispatch failed:", err);
      meta = session.meta;
    }

    try {
      await saveConversation(sessionId, {
        messages: updatedHistory,
        qualification_score: score.total,
        category,
        meta,
        unsubscribe_token: session.unsubscribe_token,
        email_opt_in: emailOptIn,
      });
    } catch (err) {
      console.error("Failed to save conversation:", err);
    }

    await trackTurnProgress(progressBefore, meta, progressTurn);
    return jsonResponse({ reply: reply || "I need a moment. Could you say that again?" });
  } catch (error) {
    console.error("API route crashed:", error);
    const message =
      process.env.NODE_ENV === "development" && error?.message
        ? error.message
        : "Internal Server Error";
    return jsonResponse({ error: message }, 500);
  }
}

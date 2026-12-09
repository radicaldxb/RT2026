import { FUNNEL_STEPS, readFunnel } from "@/lib/funnel";
import { isOpsAuthorized } from "@/lib/opsAuth";
import { checkRateLimit, rateLimitJsonResponse } from "@/lib/rateLimit";
import { getSupabase } from "@/lib/rtbot/conversations";

export const dynamic = "force-dynamic";

const SITE_URL = "https://radical-thinking.net";
const MAIN_STEPS = ["site_session", "chat_open", "chat_start", "first_reply", "name_given", "engaged_3", "email_given", "summary"];
const CAP_STEPS = ["session_cap_hit", "ip_cap_hit", "budget_hit"];

function sumCounts(days) {
  const totals = {};
  for (const { counts } of days) {
    for (const [step, value] of Object.entries(counts)) totals[step] = (totals[step] || 0) + value;
  }
  return totals;
}

function label(id) {
  return FUNNEL_STEPS.find((s) => s.id === id)?.label || id;
}

function outcomeOf(meta) {
  if (meta.qualified_fired) return "Qualified lead";
  if (meta.warm_fired) return "Warm lead";
  if (meta.quick_contact_fired) return "Quick contact";
  if (meta.vendor_fired) return "Vendor";
  if (meta.job_seeker_fired) return "Job seeker";
  return null;
}

async function loadWeekConversations(sinceIso) {
  const { data, error } = await getSupabase()
    .from("conversations")
    .select("messages, meta, updated_at")
    .gte("updated_at", sinceIso)
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return data || [];
}

/**
 * Weekly summary for an n8n Schedule → HTTP Request (Basic auth, OPS_PASSWORD) → Email flow.
 * Returns ready-to-send `subject` and `text`, plus the raw numbers.
 */
export async function GET(req) {
  const rate = await checkRateLimit(req, { prefix: "ops", limit: 10, windowMs: 60_000 });
  if (rate.limited) return rateLimitJsonResponse(rate.retryAfterSec || 60);

  if (!isOpsAuthorized(req.headers.get("authorization"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const days = await readFunnel(14).catch(() => []);
  const thisWeek = sumCounts(days.slice(0, 7));
  const lastWeek = sumCounts(days.slice(7, 14));

  let conversations = [];
  let conversationsError = null;
  try {
    conversations = await loadWeekConversations(new Date(Date.now() - 7 * 86_400_000).toISOString());
  } catch (err) {
    conversationsError = err?.message || String(err);
  }

  const channels = {};
  const leads = [];
  for (const row of conversations) {
    const meta = row.meta || {};
    const channel = meta.visitor?.channel || "unknown";
    channels[channel] = (channels[channel] || 0) + 1;
    const outcome = outcomeOf(meta);
    if (outcome) {
      leads.push({
        outcome,
        name: meta.captured_name || null,
        email: meta.captured_email || null,
        company: meta.captured_company || null,
        channel,
      });
    }
  }

  const lines = [];
  lines.push(`Chat funnel, last 7 days (previous 7 days in brackets):`);
  for (const id of MAIN_STEPS) {
    lines.push(`- ${label(id)}: ${thisWeek[id] || 0} (${lastWeek[id] || 0})`);
  }
  const capHits = CAP_STEPS.filter((id) => thisWeek[id]);
  if (capHits.length) {
    lines.push("", "Limits hit:");
    for (const id of capHits) lines.push(`- ${label(id)}: ${thisWeek[id]}`);
  }
  lines.push("", `Conversations active this week: ${conversations.length}`);
  const channelList = Object.entries(channels).sort((a, b) => b[1] - a[1]);
  if (channelList.length) {
    lines.push(`Came from: ${channelList.map(([c, n]) => `${c} ${n}`).join(", ")}`);
  }
  if (leads.length) {
    lines.push("", "Leads:");
    for (const lead of leads) {
      const who = [lead.name, lead.email, lead.company].filter(Boolean).join(", ") || "no details";
      lines.push(`- ${lead.outcome}: ${who} (via ${lead.channel})`);
    }
  }
  if (conversationsError) lines.push("", `Could not load conversations: ${conversationsError}`);
  lines.push("", `Details: ${SITE_URL}/ops`);

  const started = thisWeek.chat_start || 0;
  return Response.json({
    subject: `RT chat weekly: ${started} started, ${thisWeek.summary || 0} summaries, ${leads.length} leads`,
    text: lines.join("\n"),
    this_week: thisWeek,
    last_week: lastWeek,
    conversations: conversations.length,
    channels,
    leads,
  });
}

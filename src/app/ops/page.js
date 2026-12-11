import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { FUNNEL_STEPS, readFunnel } from "@/lib/funnel";
import { dailyModelCallLimit, readModelCallsToday } from "@/lib/chatBudget";
import { getSupabase } from "@/lib/rtbot/conversations";
import { isOpsAuthorized } from "@/lib/opsAuth";
import { stripSystemNote } from "@/lib/rtbot/scorer";
import { readRecentScans } from "@/lib/gapScan/recent";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ops",
  robots: { index: false, follow: false },
};

const DAILY_COLUMNS = ["site_session", "chat_open", "chat_start", "first_reply", "name_given", "engaged_3", "summary"];

function sumCounts(days) {
  const totals = {};
  for (const { counts } of days) {
    for (const [step, value] of Object.entries(counts)) totals[step] = (totals[step] || 0) + value;
  }
  return totals;
}

function pct(part, whole) {
  if (!whole) return "";
  return `${Math.round((part / whole) * 100)}%`;
}

async function loadRecentConversations() {
  try {
    const { data, error } = await getSupabase()
      .from("conversations")
      .select("session_id, messages, qualification_score, category, meta, updated_at")
      .order("updated_at", { ascending: false })
      .limit(40);
    if (error) throw error;
    return { rows: data || [] };
  } catch (err) {
    return { rows: [], error: err?.message || String(err) };
  }
}

function firstUserMessage(messages) {
  const first = (messages || []).find((m) => m.role === "user");
  return stripSystemNote(first?.content);
}

function formatTime(iso) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

const th = "px-3 py-2 text-left font-semibold text-gray-600 whitespace-nowrap";
const td = "px-3 py-2 align-top border-t border-gray-100";

export default async function OpsPage() {
  if (!isOpsAuthorized((await headers()).get("authorization"))) notFound();

  const [days, callsToday, recent, scans] = await Promise.all([
    readFunnel(30).catch(() => []),
    readModelCallsToday(),
    loadRecentConversations(),
    readRecentScans(25),
  ]);

  const today = days[0]?.counts || {};
  const last7 = sumCounts(days.slice(0, 7));
  const last30 = sumCounts(days);

  return (
    <main className="min-h-screen bg-[#fafaf8] text-[#0a0a0a] px-6 py-10 font-sans text-sm">
      <div className="max-w-6xl mx-auto space-y-10">
        <header>
          <h1 className="text-2xl font-bold">Chat ops</h1>
          <p className="text-gray-600 mt-1">
            AI replies today: <strong>{callsToday ?? "n/a"}</strong> of {dailyModelCallLimit()} daily budget.
            Days run on Dubai time.
          </p>
        </header>

        <section>
          <h2 className="text-lg font-semibold mb-3">Funnel</h2>
          {days.length === 0 ? (
            <p className="text-gray-600">No funnel data yet (Redis not configured or nothing tracked).</p>
          ) : (
            <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>Step</th>
                    <th className={th}>Today</th>
                    <th className={th}>Last 7 days</th>
                    <th className={th}>Last 30 days</th>
                    <th className={th}>30d vs previous step</th>
                  </tr>
                </thead>
                <tbody>
                  {FUNNEL_STEPS.map((step, i) => {
                    const prev = FUNNEL_STEPS[i - 1];
                    const isCap = step.id.endsWith("_hit");
                    return (
                      <tr key={step.id} className={isCap ? "text-gray-500" : ""}>
                        <td className={td}>{step.label}</td>
                        <td className={td}>{today[step.id] || 0}</td>
                        <td className={td}>{last7[step.id] || 0}</td>
                        <td className={td}>{last30[step.id] || 0}</td>
                        <td className={td}>
                          {!isCap && prev ? pct(last30[step.id] || 0, last30[prev.id] || 0) : ""}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {days.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Daily (last 14 days)</h2>
            <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>Day</th>
                    {DAILY_COLUMNS.map((id) => (
                      <th key={id} className={th}>
                        {FUNNEL_STEPS.find((s) => s.id === id)?.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {days.slice(0, 14).map(({ day, counts }) => (
                    <tr key={day}>
                      <td className={`${td} whitespace-nowrap`}>{day}</td>
                      {DAILY_COLUMNS.map((id) => (
                        <td key={id} className={td}>{counts[id] || 0}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-3">Recent conversations</h2>
          {recent.error && <p className="text-red-700 mb-3">Could not load conversations: {recent.error}</p>}
          <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={th}>Last active</th>
                  <th className={th}>Who</th>
                  <th className={th}>Came from</th>
                  <th className={th}>Device / country</th>
                  <th className={th}>Msgs</th>
                  <th className={th}>Score</th>
                  <th className={th}>Outcome</th>
                  <th className={th}>First message</th>
                </tr>
              </thead>
              <tbody>
                {recent.rows.map((row) => {
                  const meta = row.meta || {};
                  const visitor = meta.visitor || {};
                  const userTurns = (row.messages || []).filter((m) => m.role === "user").length;
                  const outcome =
                    meta.qualified_fired ? "Qualified lead" :
                    meta.warm_fired ? "Warm lead" :
                    meta.quick_contact_fired ? "Quick contact" :
                    meta.vendor_fired ? "Vendor" :
                    meta.job_seeker_fired ? "Job seeker" :
                    meta.wrap_up_pending ? "Awaiting confirm" :
                    meta.no_contact ? "Unsubscribed" : "";
                  return (
                    <tr key={row.session_id}>
                      <td className={`${td} whitespace-nowrap`}>{formatTime(row.updated_at)}</td>
                      <td className={td}>
                        <div>{meta.captured_name || <span className="text-gray-400">anonymous</span>}</div>
                        {meta.captured_email && <div className="text-gray-500">{meta.captured_email}</div>}
                        {meta.captured_company && <div className="text-gray-500">{meta.captured_company}</div>}
                      </td>
                      <td className={td}>
                        <div>{visitor.channel || "n/a"}{visitor.utm_campaign ? ` · ${visitor.utm_campaign}` : ""}</div>
                        <div className="text-gray-500">
                          {[...new Set(
                            [visitor.landing_path, visitor.chat_source !== "none" && visitor.chat_source, visitor.chat_ref]
                              .filter(Boolean)
                          )].join(" · ")}
                        </div>
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {visitor.device || "n/a"} / {meta.visitor_country || "?"}
                      </td>
                      <td className={td}>{userTurns}</td>
                      <td className={td}>{row.qualification_score ?? ""}</td>
                      <td className={td}>{outcome || meta.flow || row.category || ""}</td>
                      <td className={`${td} max-w-md`}>{firstUserMessage(row.messages).slice(0, 160)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-3">Recent gap scans (pilot)</h2>
          {scans.length === 0 ? (
            <p className="text-gray-600">No scans yet.</p>
          ) : (
            <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>When</th>
                    <th className={th}>Website</th>
                    <th className={th}>Intention</th>
                    <th className={th}>C / Ex / T</th>
                    <th className={th}>Main gap</th>
                  </tr>
                </thead>
                <tbody>
                  {scans.map((scan, i) => (
                    <tr key={`${scan.at}-${i}`}>
                      <td className={`${td} whitespace-nowrap`}>{formatTime(scan.at)}</td>
                      <td className={`${td} max-w-[14rem] break-all`}>{scan.url}</td>
                      <td className={`${td} max-w-xs`}>{scan.intent}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {scan.ratings
                          ? [scan.ratings.creative, scan.ratings.experience, scan.ratings.technology].join(" / ")
                          : ""}
                      </td>
                      <td className={`${td} max-w-md`}>
                        {scan.error ? <span className="text-red-700">Failed: {scan.error}</span> : scan.headline}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

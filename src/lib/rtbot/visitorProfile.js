const HOST_RE = /^[a-z0-9.-]{1,253}$/;
const PATH_RE = /^\/[a-zA-Z0-9/_.-]{0,200}$/;
const UTM_RE = /^[a-zA-Z0-9_.-]{1,64}$/;
const OWN_HOST_RE = /(^|\.)radical-thinking\.(net|com)$|netlify\.app$|^localhost$/;

const CHANNELS = [
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)google\./, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/(^|\.)claude\.ai$/, "claude"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)facebook\.com$|^fb\.me$/, "facebook"],
  [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, "x"],
  [/(^|\.)youtube\.com$/, "youtube"],
];

/** Host-only entry info captured by the browser on the first page of a visit. */
export function sanitizeEntry(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  const host = typeof raw.referrer_host === "string" ? raw.referrer_host.toLowerCase() : "";
  if (HOST_RE.test(host)) out.referrer_host = host;
  if (typeof raw.landing_path === "string" && PATH_RE.test(raw.landing_path)) {
    out.landing_path = raw.landing_path;
  }
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
    if (typeof raw[key] === "string" && UTM_RE.test(raw[key])) out[key] = raw[key];
  }
  return out;
}

export function classifyChannel(entry) {
  const utm = entry?.utm_source?.toLowerCase();
  if (utm) {
    const match = CHANNELS.find(([re]) => re.test(utm) || re.test(`${utm}.com`));
    return match ? match[1] : utm;
  }
  const host = entry?.referrer_host;
  if (!host) return "direct";
  if (OWN_HOST_RE.test(host)) return "internal";
  const match = CHANNELS.find(([re]) => re.test(host));
  return match ? match[1] : "other";
}

export function deviceFromUserAgent(ua) {
  const value = String(ua || "");
  if (/iPad|Tablet/i.test(value)) return "tablet";
  if (/Mobi|Android|iPhone/i.test(value)) return "mobile";
  return value ? "desktop" : "unknown";
}

/** Who-is-chatting snapshot, stored once per conversation in meta.visitor. */
export function buildVisitorProfile({ entry, metadata, userAgent }) {
  return {
    channel: classifyChannel(entry),
    referrer_host: entry?.referrer_host || null,
    landing_path: entry?.landing_path || null,
    utm_source: entry?.utm_source || null,
    utm_medium: entry?.utm_medium || null,
    utm_campaign: entry?.utm_campaign || null,
    chat_source: metadata.source || "none",
    chat_ref: metadata.ref || null,
    device: deviceFromUserAgent(userAgent),
    started_at: new Date().toISOString(),
  };
}

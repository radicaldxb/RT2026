import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 8_000;
const MAX_BYTES = 1_500_000;
const USER_AGENT =
  "Mozilla/5.0 (compatible; RadicalThinkingGapScan/1.0; +https://radical-thinking.net/gap-scan)";

export class ScanFetchError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** Accepts "example.com" or a full URL; returns a normalised https/http URL or null. */
export function normaliseUrl(input) {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 300) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal") || host === "localhost") {
    return null;
  }
  url.hash = "";
  return url;
}

function ipv4ToInt(ip) {
  return ip.split(".").reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0;
}

const PRIVATE_V4 = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

/** True for loopback, private, link-local, CGNAT, multicast and reserved addresses. */
export function isPrivateAddress(ip) {
  const version = isIP(ip);
  if (version === 4) {
    const value = ipv4ToInt(ip);
    return PRIVATE_V4.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (value & mask) === (ipv4ToInt(base) & mask);
    });
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1") return true;
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(lower);
  }
  return true;
}

async function assertPublicHost(hostname) {
  if (isIP(hostname)) {
    if (isPrivateAddress(hostname)) throw new ScanFetchError("blocked", "That address is not a public website.");
    return;
  }
  let addresses;
  try {
    addresses = await lookup(hostname, { all: true });
  } catch {
    throw new ScanFetchError("dns", "We could not find that website.");
  }
  if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new ScanFetchError("blocked", "That address is not a public website.");
  }
}

async function readLimited(res) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));
}

/**
 * Fetches a public web page's HTML. Each redirect hop is re-checked so the scan
 * can't be pointed at internal addresses.
 * @returns {Promise<{ finalUrl: string, status: number, html: string, elapsedMs: number }>}
 */
export async function fetchPublicPage(startUrl) {
  let url = startUrl;
  const started = Date.now();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicHost(url.hostname);

    let res;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      const timedOut = err?.name === "TimeoutError" || err?.name === "AbortError";
      throw new ScanFetchError(timedOut ? "timeout" : "unreachable", timedOut
        ? "The website took too long to respond."
        : "We could not reach that website.");
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) throw new ScanFetchError("unreachable", "The website redirected without a destination.");
      const next = normaliseUrl(new URL(location, url).toString());
      if (!next) throw new ScanFetchError("blocked", "The website redirected to an address we can't scan.");
      url = next;
      continue;
    }

    if (!res.ok) {
      throw new ScanFetchError("http", `The website answered with an error (${res.status}).`);
    }
    const type = res.headers.get("content-type") || "";
    if (type && !/text\/html|application\/xhtml/i.test(type)) {
      throw new ScanFetchError("not_html", "That address is not a web page.");
    }

    const html = await readLimited(res);
    return { finalUrl: url.toString(), status: res.status, html, elapsedMs: Date.now() - started };
  }

  throw new ScanFetchError("redirects", "The website redirected too many times.");
}

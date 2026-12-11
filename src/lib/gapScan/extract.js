const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", mdash: "—", ndash: "–", hellip: "…" };

export function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

function clean(text, max = 300) {
  const value = decodeEntities(text.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? "") : null;
}

function metaContent(html, key) {
  const re = /<meta\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const id = (attr(tag, "name") || attr(tag, "property") || "").toLowerCase();
    if (id === key) return clean(attr(tag, "content") || "", 300);
  }
  return "";
}

function allTagText(html, tag, limit, max = 160) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out = [];
  let m;
  while ((m = re.exec(html)) && out.length < limit) {
    const text = clean(m[1], max);
    if (text && !out.includes(text)) out.push(text);
  }
  return out;
}

/**
 * Turns raw HTML into the facts a visitor (and an AI crawler) would actually get.
 * Text only reflects the server HTML; sites that render with JavaScript look empty here,
 * which is itself a finding.
 */
export function extractPageFacts(html, finalUrl) {
  const source = typeof html === "string" ? html : "";
  const jsonLdBlocks = [...source.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const jsonLdTypes = [];
  for (const [, body] of jsonLdBlocks) {
    try {
      const data = JSON.parse(body);
      for (const item of Array.isArray(data) ? data : data["@graph"] || [data]) {
        const type = item?.["@type"];
        if (type) jsonLdTypes.push(...(Array.isArray(type) ? type : [type]));
      }
    } catch {
      jsonLdTypes.push("(invalid JSON-LD)");
    }
  }

  const body = (source.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? source)
    .replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const main = body.replace(/<(nav|footer)\b[\s\S]*?<\/\1>/gi, " ");
  const mainText = clean(main, 100_000);
  const words = mainText ? mainText.split(" ") : [];

  const ctas = [];
  for (const m of body.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = clean(m[2], 60);
    if (text && text.length >= 2 && text.length <= 40 && !ctas.includes(text)) ctas.push(text);
    if (ctas.length >= 20) break;
  }

  const lang = attr(source.match(/<html\b[^>]*>/i)?.[0] || "", "lang") || "";
  const canonical = (() => {
    const tag = [...source.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((t) => /rel\s*=\s*["']?canonical/i.test(t));
    return tag ? attr(tag, "href") || "" : "";
  })();

  return {
    url: finalUrl,
    https: typeof finalUrl === "string" && finalUrl.startsWith("https://"),
    title: allTagText(source, "title", 1, 200)[0] || "",
    metaDescription: metaContent(source, "description"),
    ogTitle: metaContent(source, "og:title"),
    ogImage: Boolean(metaContent(source, "og:image")),
    h1: allTagText(body, "h1", 3),
    h2: allTagText(body, "h2", 8),
    openingText: words.slice(0, 160).join(" "),
    ctas,
    wordCount: words.length,
    hasViewport: /<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(source),
    lang,
    canonical,
    jsonLdTypes: [...new Set(jsonLdTypes)].slice(0, 10),
    likelyClientRendered: words.length < 60 && /<script\b/i.test(source),
  };
}

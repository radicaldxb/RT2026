import { describe, expect, it } from "vitest";
import { classifyChannel, deviceFromUserAgent, sanitizeEntry } from "@/lib/rtbot/visitorProfile";
import { countryFromNetlifyGeoHeader } from "@/lib/rtbot/gdpr";

describe("visitor profile", () => {
  it.each([
    [{ referrer_host: "www.linkedin.com" }, "linkedin"],
    [{ referrer_host: "lnkd.in" }, "linkedin"],
    [{ referrer_host: "www.google.ae" }, "google"],
    [{ referrer_host: "chatgpt.com" }, "chatgpt"],
    [{ referrer_host: "radical-thinking.net" }, "internal"],
    [{ referrer_host: "example.org" }, "other"],
    [{}, "direct"],
    [{ utm_source: "linkedin", referrer_host: "example.org" }, "linkedin"],
    [{ utm_source: "newsletter" }, "newsletter"],
  ])("classifies %o as %s", (entry, channel) => {
    expect(classifyChannel(entry)).toBe(channel);
  });

  it("detects device type", () => {
    expect(deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile")).toBe("mobile");
    expect(deviceFromUserAgent("Mozilla/5.0 (iPad; CPU OS 17_0)")).toBe("tablet");
    expect(deviceFromUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X)")).toBe("desktop");
    expect(deviceFromUserAgent("")).toBe("unknown");
  });

  it("drops anything that is not a plain host, path or campaign tag", () => {
    expect(
      sanitizeEntry({
        referrer_host: "evil<script>",
        landing_path: "/work/kahulife",
        utm_source: "has spaces",
        utm_campaign: "launch-2026",
      })
    ).toEqual({ landing_path: "/work/kahulife", utm_campaign: "launch-2026" });
    expect(sanitizeEntry("nope")).toBeNull();
  });

  it("reads the country from Netlify's geo header", () => {
    const header = Buffer.from(JSON.stringify({ country: { code: "ae" } })).toString("base64");
    expect(countryFromNetlifyGeoHeader(header)).toBe("AE");
    expect(countryFromNetlifyGeoHeader("not-base64-json")).toBe("");
    expect(countryFromNetlifyGeoHeader(null)).toBe("");
  });
});

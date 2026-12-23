"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SoftBackground from "@/components/SoftBackground";
import { robotoSlab, serif } from "@/lib/fonts";
import { useTurnstile } from "@/lib/useTurnstile";
import { pushAnalyticsEvent } from "@/lib/visitTracking";

const LEG_META = {
  creative: { letter: "C", label: "Creative", question: "Is it clear and worth building?", color: "#1ACDEB" },
  experience: { letter: "Ex", label: "Experience", question: "Does it land with customers?", color: "#E18949" },
  technology: { letter: "T²", label: "Technology", question: "Is technology amplifying it?", color: "#6B17DA" },
};

const RATING_LABEL = { strong: "Strong", developing: "Developing", gap: "The gap" };
const RATING_STYLE = {
  strong: "bg-emerald-50 text-emerald-700 border-emerald-200",
  developing: "bg-amber-50 text-amber-700 border-amber-200",
  gap: "bg-rose-50 text-rose-700 border-rose-200",
};
const MATCH_LABEL = {
  strong: "Your page matches your intention well",
  partial: "Your page partly matches your intention",
  weak: "Your page and your intention are far apart",
};

const LOADING_STEPS = [
  "Reading your homepage…",
  "Looking at it the way a customer would…",
  "Checking what Google and AI assistants can see…",
  "Comparing it with your intention…",
];

const INTENT_MAX = 300;

function chatHref(scan) {
  const host = (() => {
    try {
      return new URL(scan.url).hostname.replace(/^www\./, "");
    } catch {
      return "my website";
    }
  })();
  const gap = scan.result.legs.find((l) => l.rating === "gap") || scan.result.legs.find((l) => l.rating === "developing");
  let message = `I just ran the Gap Scan on ${host}. ${scan.result.headline}`;
  if (gap) message += ` The biggest gap is in ${LEG_META[gap.leg].label}.`;
  message += " Can we talk it through?";
  return `/chat?message=${encodeURIComponent(message.slice(0, 480))}&ref=gap-scan&source=gap-scan`;
}

export default function GapScan() {
  const [url, setUrl] = useState("");
  const [intent, setIntent] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [scan, setScan] = useState(null);
  const [step, setStep] = useState(0);
  const turnstileRef = useRef(null);
  const resultRef = useRef(null);
  const getTurnstileToken = useTurnstile(turnstileRef);

  useEffect(() => {
    if (status !== "loading") return undefined;
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 3500);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status === "done") resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [status]);

  const submit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;
    setError("");
    setStep(0);
    setStatus("loading");
    pushAnalyticsEvent("gap_scan_run");
    try {
      const send = async () => fetch("/api/gap-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, intent, turnstileToken: await getTurnstileToken() }),
      });
      let res = await send();
      if (res.status === 403) res = await send();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(res.status === 429
          ? "You've run a few scans already. Please try again a little later."
          : data.error || "The scan could not finish. Please try again.");
        setStatus("idle");
        return;
      }
      setScan(data);
      setStatus("done");
      pushAnalyticsEvent("gap_scan_done");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
      setStatus("idle");
    }
  };

  const reset = () => {
    setScan(null);
    setStatus("idle");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="relative flex flex-col w-full min-h-screen overflow-x-clip">
      <span className={robotoSlab.className} hidden aria-hidden />
      <div className="fixed inset-0 z-0 pointer-events-none gradient-background">
        <SoftBackground />
      </div>
      <Nav />

      <section className="relative z-10 w-full px-4 pt-28 md:pt-32 pb-16">
        <div className="max-w-[720px] mx-auto">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-3">
            Gap Scan
            <span className="px-2 py-0.5 rounded-full border border-[#e8e4dc] bg-white text-[0.6rem] tracking-[0.14em]">Pilot</span>
          </span>
          <h1 className="text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1.08] tracking-tight text-black text-balance" style={serif}>
            Where&apos;s the gap?
          </h1>
          <p className="text-base md:text-lg text-gray-600 leading-relaxed mt-4 max-w-[600px]">
            Tell us your website and what you want customers to get from it. We read your homepage the way a customer,
            Google and AI assistants do, and show you the gap between what you intend and what it actually says.
          </p>

          <form onSubmit={submit} className="mt-8 rounded-2xl bg-white border border-[#e8e4dc]/90 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-5 md:p-7 space-y-5" data-clarity-mask="true">
            <label className="block">
              <span className="block text-sm font-semibold text-black mb-1.5">Your website</span>
              <input
                type="text"
                inputMode="url"
                autoComplete="url"
                placeholder="yourcompany.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                maxLength={300}
                className="w-full rounded-xl border border-[#e8e4dc] bg-white px-4 py-3 text-base focus:outline-none focus:border-black"
              />
            </label>
            <label className="block">
              <span className="block text-sm font-semibold text-black mb-1.5">What do you intend customers to understand or feel?</span>
              <textarea
                placeholder="e.g. Mid-size logistics firms should see us as the safest way to adopt AI."
                value={intent}
                onChange={(e) => setIntent(e.target.value.slice(0, INTENT_MAX))}
                required
                minLength={10}
                rows={3}
                className="w-full rounded-xl border border-[#e8e4dc] bg-white px-4 py-3 text-base leading-relaxed focus:outline-none focus:border-black resize-none"
              />
              <span className="block text-right text-xs text-[#8a8780] mt-1">{intent.length}/{INTENT_MAX}</span>
            </label>
            <div ref={turnstileRef} className="empty:hidden" />
            {error ? <p className="text-sm text-rose-700" role="alert">{error}</p> : null}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-black text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-85 transition-opacity disabled:opacity-60"
              >
                {status === "loading" ? "Scanning…" : "Scan for the gap"}
                <span className="w-1.5 h-1.5 rounded-full bg-[#28ca41]" aria-hidden />
              </button>
              <span className="text-xs text-[#8a8780]">Takes about 30 seconds. We only read your public homepage.</span>
            </div>
            {status === "loading" ? (
              <p className="text-sm text-gray-600 font-mono" aria-live="polite">› {LOADING_STEPS[step]}</p>
            ) : null}
          </form>

          {status === "done" && scan ? (
            <div ref={resultRef} className="mt-10 scroll-mt-28 space-y-5" data-clarity-mask="true">
              <div className="rounded-2xl bg-[#0d0d0d] text-white p-6 md:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.14)]">
                <p className="text-xs font-mono text-[#a8a8a8] mb-3 break-all">› {scan.url}</p>
                <p className="text-xl md:text-2xl leading-snug" style={{ ...serif, fontStyle: "italic" }}>
                  {scan.result.headline}
                </p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#a8a8a8]">
                  {MATCH_LABEL[scan.result.intentMatch]}
                </p>
              </div>

              <div className="grid gap-4">
                {scan.result.legs.map((leg) => {
                  const meta = LEG_META[leg.leg];
                  return (
                    <div key={leg.leg} className="relative rounded-2xl bg-white border border-[#e8e4dc]/90 shadow-[0_2px_12px_rgba(0,0,0,0.04)] p-5 md:p-6 overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ background: meta.color }} />
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-baseline gap-3">
                          <span className="text-2xl font-bold leading-none" style={{ ...serif, color: meta.color }}>{meta.letter}</span>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a8780]">{meta.label}</p>
                            <p className="text-sm text-gray-500">{meta.question}</p>
                          </div>
                        </div>
                        <span className={`shrink-0 px-3 py-1 rounded-full border text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${RATING_STYLE[leg.rating]}`}>
                          {RATING_LABEL[leg.rating]}
                        </span>
                      </div>
                      <p className="mt-4 text-base text-black leading-relaxed">{leg.finding}</p>
                      {leg.evidence ? (
                        <p className="mt-3 pl-3 border-l-2 border-[#e8e4dc] text-sm text-gray-500 leading-relaxed">{leg.evidence}</p>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {scan.result.firstStep ? (
                <div className="rounded-2xl bg-white border border-[#e8e4dc]/90 p-5 md:p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a8780] mb-2">One thing to do this week</p>
                  <p className="text-base text-black leading-relaxed">{scan.result.firstStep}</p>
                </div>
              ) : null}

              <div className="rounded-2xl bg-white/70 border border-[#e8e4dc]/90 p-5 md:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a8780] mb-2">This is the outside view</p>
                <p className="text-base text-gray-700 leading-relaxed">
                  {scan.result.insideView || "One page, seen from the outside. The real gap usually sits inside: people, processes and tools."}{" "}
                  That inside view is something we can look at with you. <Link href="/how-we-work#ways-to-work" className="underline underline-offset-2">See ways to work together</Link>.
                </p>
                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <Link
                    href={chatHref(scan)}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-black text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-85 transition-opacity"
                  >
                    Talk it through
                    <span className="w-1.5 h-1.5 rounded-full bg-[#28ca41]" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest text-black border border-black/15 bg-white hover:bg-gray-50 transition-colors"
                  >
                    Scan another
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#8a8780] leading-relaxed">
                What we could read: {scan.signals.wordCount < 20
                  ? "almost no text"
                  : `about ${scan.signals.wordCount} words of text`}
                {scan.signals.likelyClientRendered ? " (most content loads with JavaScript, so search engines and AI assistants may see little)" : ""}
                {" · "}structured data {scan.signals.structuredData ? "found" : "not found"}
                {" · "}meta description {scan.signals.metaDescription ? "found" : "missing"}
                {" · "}{scan.signals.hasViewport ? "mobile-ready" : "no mobile viewport tag"}.
                {" "}This pilot reads only the homepage&apos;s HTML and can get things wrong.
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <Footer />
    </main>
  );
}

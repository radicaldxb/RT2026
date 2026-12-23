import Link from "next/link";
import Image from "next/image";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SoftBackground from "@/components/SoftBackground";
import FormulaEquation from "@/components/FormulaEquation";
import Testimonials from "@/components/Testimonials";
import { trackAttrs } from "@/lib/trackAttrs";
import { robotoSlab, serif } from "@/lib/fonts";
import { LINKEDIN_URL, SERVICES, chatHref } from "@/lib/offer";
import { portfolio } from "@/app/work/projects";
import { articles } from "@/app/insights/articles";
import { projectLabel } from "@/app/work/projectMeta";

const section = "relative z-10 w-full px-4 py-14 md:py-20 scroll-mt-24";
const eyebrow = "block text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-3";
const primaryButton =
  "inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-black text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-85 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black";
const secondaryButton =
  "inline-flex items-center justify-center px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest text-black border border-black/15 bg-white/60 backdrop-blur hover:bg-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black";
const textLink =
  "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-black hover:opacity-70 transition-opacity underline-offset-4 hover:underline";

const SELECTED_WORK = ["bella-conversational-ai", "austability-web", "microsoft-ai", "fluffyfriends"];

function projectBySlug(slug) {
  return portfolio.find((item) => item.slug === slug);
}

export default function Home() {
  const selected = SELECTED_WORK.map(projectBySlug).filter(Boolean);
  const recent = [...articles]
    .sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate)))
    .slice(0, 3);

  return (
    <main className="relative flex flex-col items-stretch w-full min-h-screen overflow-x-clip">
      <span className={robotoSlab.className} hidden aria-hidden />
      <div className="fixed inset-0 z-0 pointer-events-none gradient-background">
        <SoftBackground />
      </div>

      <Nav />

      {/* 01 Hero — approved Option D */}
      <section className="relative z-10 w-full px-6 pt-32 pb-14 md:pt-40 md:pb-20 min-h-[78svh] flex items-center justify-center text-center">
        <div className="flex flex-col items-center gap-4 md:gap-5 max-w-4xl">
          <p className="text-[0.65rem] md:text-xs font-semibold uppercase tracking-[0.22em] text-[#8a8780]">
            Radical Thinking · Since 2009
          </p>
          <h1
            className="text-[clamp(2.3rem,6vw,4.75rem)] font-bold leading-[1.08] tracking-tight text-black"
            style={serif}
          >
            We bring bold ideas to life.
          </h1>
          <p className="text-lg md:text-xl text-black max-w-2xl leading-relaxed">
            Creativity sparks the idea. Experience makes it meaningful. Technology amplifies both.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <Link
              href={chatHref("home-hero", "home")}
              className={primaryButton}
              {...trackAttrs("agent_start", { entry: "home-hero" })}
            >
              Start a conversation
              <span className="w-1.5 h-1.5 rounded-full bg-[#28ca41]" aria-hidden />
            </Link>
            <Link href="/work" className={secondaryButton} {...trackAttrs("case_study_click", { project: "work-index", entry: "home-hero" })}>
              See our work
            </Link>
          </div>
          <nav aria-label="Services" className="mt-3">
            <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-gray-700">
              {SERVICES.map((service, index) => (
                <li key={service.id} className="flex items-center gap-3">
                  {index > 0 ? <span aria-hidden className="text-[#8a8780]">·</span> : null}
                  <Link
                    href={service.href}
                    className="inline-block underline underline-offset-4 decoration-black/20 hover:decoration-black py-2"
                    {...trackAttrs("service_select", { service: service.id, entry: "home-hero" })}
                  >
                    {service.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* 02 Formula and one real example */}
      <section id="formula" className={`${section} pt-6 md:pt-8`} aria-labelledby="formula-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="formula-heading" className={`${eyebrow} text-center`}>
            The formula
          </h2>
          <FormulaEquation entry="home-formula" />

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-8 md:gap-12 items-start border-t border-[#e8e4dc] pt-10 md:pt-12">
            <div>
              <p className={eyebrow}>In-house · Live demonstration</p>
              <h3 className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black leading-tight tracking-tight" style={serif}>
                RT Agent: a question, in the visitor’s own words
              </h3>
              <p className="mt-4 text-base text-gray-600 leading-relaxed">
                The assistant on this website lets a prospect ask about Radical Thinking directly, and start the conversation in their own words.
              </p>
            </div>
            <dl className="space-y-5">
              <div className="grid grid-cols-[44px_1fr] gap-4">
                <dt className="text-2xl font-bold" style={{ ...serif, color: "#1ACDEB" }}>C</dt>
                <dd className="text-sm md:text-base text-gray-600 leading-relaxed">
                  <span className="font-semibold text-black">Creative.</span> Let a prospect ask a question instead of reading through every page first.
                </dd>
              </div>
              <div className="grid grid-cols-[44px_1fr] gap-4">
                <dt className="text-2xl font-bold" style={{ ...serif, color: "#E18949" }}>Ex</dt>
                <dd className="text-sm md:text-base text-gray-600 leading-relaxed">
                  <span className="font-semibold text-black">Experience.</span> The visitor starts in their own words, with starter questions available if they prefer.
                </dd>
              </div>
              <div className="grid grid-cols-[44px_1fr] gap-4">
                <dt className="text-2xl font-bold" style={{ ...serif, color: "#6B17DA" }}>T²</dt>
                <dd className="text-sm md:text-base text-gray-600 leading-relaxed">
                  <span className="font-semibold text-black">Technology.</span> The assistant draws on Radical Thinking’s published knowledge about its services, work and approach.
                </dd>
              </div>
              <div className="grid grid-cols-[44px_1fr] gap-4">
                <dt className="text-2xl font-bold text-black" style={serif}>BI</dt>
                <dd className="text-sm md:text-base text-gray-600 leading-relaxed">
                  <span className="font-semibold text-black">Bold idea.</span> A conversation that can lead to a person at Radical Thinking following up.
                </dd>
              </div>
            </dl>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            <Link
              href={chatHref("home-formula-agent", "home")}
              className={primaryButton}
              {...trackAttrs("agent_start", { entry: "home-formula-agent", project: "rt-agent" })}
            >
              Try it
            </Link>
            <Link
              href="/work/rt-agent"
              className={`${textLink} py-3`}
              {...trackAttrs("case_study_click", { project: "rt-agent", entry: "home-formula" })}
            >
              See how we built it →
            </Link>
          </div>
        </div>
      </section>

      {/* Three customer questions */}
      <section className={section} aria-labelledby="questions-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="questions-heading" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold text-black tracking-tight mb-8 md:mb-10" style={serif}>
            Where would you like to start?
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {SERVICES.map((service) => (
              <li key={service.id} className="border-t-2 pt-5" style={{ borderColor: service.color }}>
                <p className="text-sm font-semibold mb-3" style={{ color: service.color }}>
                  {service.symbol} · {service.element}
                </p>
                <p className="text-xl font-bold text-black leading-snug" style={serif}>
                  “{service.question}”
                </p>
                <h3 className="mt-4 text-base font-semibold text-black">
                  <Link
                    href={service.href}
                    className="underline underline-offset-4 decoration-black/20 hover:decoration-black"
                    {...trackAttrs("service_select", { service: service.id, entry: "home-questions" })}
                  >
                    {service.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-gray-600">Example deliverable: {service.deliverable}</p>
                <Link
                  href={service.proof[0].href}
                  className="mt-4 inline-block text-sm text-black underline underline-offset-4"
                  {...trackAttrs("case_study_click", {
                    project: service.proof[0].href.replace("/work/", ""),
                    service: service.id,
                    entry: "home-questions",
                  })}
                >
                  See {service.proof[0].label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Selected work */}
      <section id="work" className={section} aria-labelledby="selected-work-heading">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <h2 id="selected-work-heading" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold text-black tracking-tight" style={serif}>
              Selected work
            </h2>
            <Link href="/work" className={textLink}>All work →</Link>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {selected.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/work/${item.slug}`}
                  className="block h-full bg-white rounded-2xl overflow-hidden border border-[#e8e4dc]/90 shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_18px_44px_rgba(0,0,0,0.1)] transition-shadow"
                  {...trackAttrs("case_study_click", { project: item.slug, entry: "home-selected-work" })}
                >
                  <div className="relative w-full aspect-[16/10] bg-[#f4f2ed]">
                    <Image src={item.image} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, 25vw" />
                  </div>
                  <div className="p-5">
                    <p className="text-[0.65rem] uppercase tracking-[0.12em] text-[#8a8780] mb-1.5">{projectLabel(item.slug)}</p>
                    <h3 className="text-lg font-bold text-black leading-snug" style={serif}>{item.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials />

      {/* How we work */}
      <section id="how" className={section} aria-labelledby="inside-box-heading">
        <div className="max-w-3xl mx-auto">
          <p className={eyebrow}>How we work</p>
          <h2 id="inside-box-heading" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.1] tracking-tight text-black mb-4" style={serif}>
            We start inside the box.
          </h2>
          <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-[600px]">
            Before we suggest what to build, we want to understand your business, your customers and what you’ve already tried.
          </p>
          <Link href="/how-we-work" className={`${textLink} mt-6`}>See how we work →</Link>
        </div>
      </section>

      {/* Agent */}
      <section id="agent" className={section} aria-labelledby="agent-heading">
        <div className="max-w-[700px] mx-auto text-center">
          <p className={eyebrow}>Start a conversation</p>
          <h2 id="agent-heading" className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-tight text-black mb-3" style={serif}>
            Ask in your own words
          </h2>
          <p className="text-base text-gray-600 leading-relaxed mb-8 max-w-[520px] mx-auto">
            Bring a question, an idea or a ready brief. You can also ask to speak to a person.
          </p>
          <div
            className="w-full max-w-lg mx-auto rounded-2xl overflow-hidden text-left"
            style={{ boxShadow: "0 10px 40px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.08)" }}
          >
            <div className="flex items-center gap-2 px-4 py-3" style={{ background: "#181818" }}>
              <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#28ca41]" />
              <span className="ml-2 font-mono text-xs" style={{ color: "#8e8e8e" }}>Radical Thinking / Agent</span>
            </div>
            <div className="p-6 md:p-8" style={{ background: "#0d0d0d" }}>
              <p className="text-base md:text-lg text-white leading-relaxed" style={{ ...serif, fontStyle: "italic" }}>
                “What would you like to change, and for whom?”
              </p>
              <ul className="flex flex-wrap gap-2 mt-5">
                {[
                  ["Can you work from an existing brief?", "home-starter-brief"],
                  ["Can I work with you just on branding?", "home-starter-brand"],
                  ["Which AI task should we tackle first?", "home-starter-ai"],
                ].map(([label, ref]) => (
                  <li key={ref}>
                    <Link
                      href={chatHref(ref, "home")}
                      className="inline-block px-3.5 py-2 rounded-full font-mono text-xs text-white/90 border border-white/15 bg-white/[0.04] hover:border-[#1ACDEB] hover:text-white transition-colors"
                      {...trackAttrs("agent_start", { entry: ref })}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={chatHref("home", "home")}
                className="flex items-center gap-2 mt-5 font-mono text-sm text-[#a8a8a8] hover:text-white"
                {...trackAttrs("agent_start", { entry: "home-agent" })}
              >
                <span className="text-[#28ca41]">›</span> Or type your own question...
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent writing */}
      <section id="insights" className={section} aria-labelledby="insights-heading">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className={eyebrow}>Radical Insights</p>
              <h2 id="insights-heading" className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold text-black tracking-tight" style={serif}>
                Recent writing
              </h2>
            </div>
            <Link href="/insights" className={textLink}>All insights →</Link>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recent.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/insights/${item.slug}`}
                  className="block h-full bg-white rounded-2xl overflow-hidden border border-[#e8e4dc]/90 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                >
                  <div className="relative w-full aspect-[16/9]">
                    <Image src={item.image} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-black leading-snug" style={serif}>{item.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section className={section} aria-labelledby="contact-heading">
        <div className="max-w-3xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 border-t border-[#e8e4dc] pt-10 md:pt-12 text-center md:text-left">
          <div>
            <h2 id="contact-heading" className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold tracking-tight text-black leading-tight" style={serif}>
              Have a bold idea? Let’s talk it through.
            </h2>
            <p className="mt-3 text-sm text-gray-600">
              Prefer to reach us directly?{" "}
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 text-black"
                {...trackAttrs("contact_click", { entry: "home-closing-linkedin" })}
              >
                Message Radical Thinking on LinkedIn
              </a>
              .
            </p>
          </div>
          <Link
            href={chatHref("home-closing", "home")}
            className={`${primaryButton} shrink-0`}
            {...trackAttrs("agent_start", { entry: "home-closing" })}
          >
            Start a conversation
            <span className="w-1.5 h-1.5 rounded-full bg-[#28ca41]" aria-hidden />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

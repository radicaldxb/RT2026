import JsonLd from "@/components/JsonLd";
import { ORG_REF } from "@/lib/siteEntity";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SoftBackground from "@/components/SoftBackground";
import FormulaEquation from "@/components/FormulaEquation";
import { trackAttrs } from "@/lib/trackAttrs";
import { robotoSlab, serif } from "@/lib/fonts";
import { LINKEDIN_URL, WAYS_TO_WORK, WORK_FAQS, chatHref } from "@/lib/offer";

const activities = [
  {
    name: "Understand",
    copy: "What would you like to change, and for whom? We look at what happens today and agree how we’ll recognise an improvement.",
    gets: "A shared brief and a way to assess the result",
  },
  {
    name: "Create",
    symbol: "C",
    color: "#1ACDEB",
    copy: "What idea is worth pursuing? We explore alternatives and agree on a direction with you.",
    gets: "A positioning statement or creative concept",
  },
  {
    name: "Design",
    symbol: "Ex",
    color: "#E18949",
    copy: "What should people be able to do or feel? We put a first version in front of the people who’ll use it.",
    gets: "A customer journey or a prototype to try",
  },
  {
    name: "Amplify",
    symbol: "T²",
    color: "#6B17DA",
    copy: "Where can technology make the experience easier or extend its reach? We choose the simplest approach that serves the idea.",
    gets: "A working website, integration or AI pilot",
  },
  {
    name: "Evolve",
    copy: "What happened when people used it? We compare the result with the original goal and decide together what to change, keep or stop.",
    gets: "Findings and a decision on the next improvement",
  },
];

function Activity({ item }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[160px_1fr_240px] gap-2 md:gap-8 py-6 border-t border-[#e8e4dc]/90">
      <h3 className="text-lg font-bold text-black" style={serif}>
        {item.name}
        {item.symbol ? <span style={{ color: item.color }}> · {item.symbol}</span> : null}
      </h3>
      <p className="text-base text-gray-600 leading-relaxed">{item.copy}</p>
      <p className="text-sm text-gray-600 leading-relaxed">
        <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#8a8780] mb-1">For example</span>
        {item.gets}
      </p>
    </div>
  );
}

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: WORK_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const waysSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Ways to work with Radical Thinking",
  provider: ORG_REF,
  description: "Advisory, project delivery and ongoing partnership for brand strategy and identity, websites and digital experiences, and AI pilots and workflow automation.",
  url: "https://radical-thinking.net/how-we-work",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Ways to work together",
    itemListElement: WAYS_TO_WORK.map((way) => ({
      "@type": "Offer",
      name: way.name,
      description: way.body,
    })),
  },
};

export default function HowWeWork() {
  const [understand, ...rest] = activities;
  const formulaActivities = rest.slice(0, 3);
  const evolve = rest[3];

  return (
    <section className="relative w-full min-h-screen flex flex-col overflow-x-hidden">
      <span className={robotoSlab.className} hidden aria-hidden />
      <JsonLd data={faqSchema} />
      <JsonLd data={waysSchema} />

      <div className="fixed inset-0 z-0 pointer-events-none gradient-background">
        <SoftBackground />
      </div>

      <Nav />

      <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pt-24 md:pt-32 pb-20">
        <header className="mb-16 md:mb-20 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-4">How we work</p>
          <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-black mb-5" style={serif}>
            We start inside the box.
          </h1>
          <p className="text-lg text-gray-600 leading-relaxed mb-8">
            Before we suggest what to build, we want to understand your business, your customers and what you’ve already tried.
            You might have a question, a sketch or a complete brief. We’ll start there.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={chatHref("how-we-work-brief", "how-we-work")}
              className="inline-flex items-center justify-center px-7 py-3.5 bg-black text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:opacity-85 transition-opacity"
              {...trackAttrs("agent_start", { entry: "how-we-work-brief" })}
            >
              Discuss your brief
            </Link>
            <a
              href="#ways-to-work"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest text-black border border-black/15 bg-white/60 hover:bg-white transition-colors"
            >
              See ways to work together
            </a>
          </div>
        </header>

        <section className="mb-16 md:mb-20" aria-labelledby="shape-heading">
          <h2 id="shape-heading" className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black mb-6" style={serif}>
            How an idea takes shape
          </h2>
          <Activity item={understand} />
          <div className="py-8 md:py-10 border-t border-[#e8e4dc]/90">
            <FormulaEquation linkTerms={false} size="small" />
            <p className="text-base text-gray-600 leading-relaxed mt-6 max-w-3xl mx-auto text-center">
              Every project draws on a different mix of creative thinking, experience and technology. If you’ve already done part of the work, we’ll build on it.
            </p>
            <div className="mt-6 border-l-2 border-[#e8e4dc] pl-0 md:pl-6">
              {formulaActivities.map((item) => <Activity key={item.name} item={item} />)}
            </div>
          </div>
          <Activity item={evolve} />
        </section>

        <section className="mb-16 md:mb-20 max-w-3xl" aria-labelledby="example-heading">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8a8780] mb-3">Illustrative example</p>
          <h2 id="example-heading" className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black mb-4" style={serif}>
            A practical example
          </h2>
          <p className="text-base text-gray-600 leading-relaxed">
            Imagine a workshop organiser who wants more people to finish registering. We could review where people leave the form,
            try a shorter signup flow and compare completion rates. If participants also need answers along the way, we could test a conversational assistant.
          </p>
          <p className="mt-4 text-sm text-gray-600">
            This example is illustrative. For past work on workshop registration, see{" "}
            <Link
              href="/work/microsoft-ai"
              className="text-black underline underline-offset-4"
              {...trackAttrs("case_study_click", { project: "microsoft-ai", entry: "how-we-work-example" })}
            >
              Microsoft workshop registration
            </Link>
            .
          </p>
        </section>

        <section id="ways-to-work" className="mb-16 md:mb-20 scroll-mt-28" aria-labelledby="ways-heading">
          <h2 id="ways-heading" className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black mb-3" style={serif}>
            Work with us your way
          </h2>
          <p className="text-base text-gray-600 leading-relaxed mb-8 max-w-3xl">
            Each choice works on its own and is available for brand, digital experiences and AI.
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WAYS_TO_WORK.map((way) => (
              <li key={way.id} id={way.id} className="border-t-2 border-black pt-5 flex flex-col scroll-mt-28">
                <h3 className="text-xl font-bold text-black mb-3" style={serif}>{way.name}</h3>
                <p className="text-base text-gray-600 leading-relaxed mb-6 flex-1">{way.body}</p>
                <Link
                  href={chatHref(way.chatRef, "how-we-work")}
                  className="text-sm font-semibold uppercase tracking-widest text-black underline underline-offset-4"
                  {...trackAttrs("agent_start", { entry: way.chatRef })}
                >
                  {way.action} →
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-gray-600">
            Prefer to contact a person directly?{" "}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-black underline underline-offset-4"
              {...trackAttrs("contact_click", { entry: "how-we-work-linkedin" })}
            >
              Message Radical Thinking on LinkedIn
            </a>
            .
          </p>
        </section>

        <section className="mb-16 max-w-3xl" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-[clamp(1.5rem,3vw,2.25rem)] font-bold text-black mb-6" style={serif}>
            Questions to answer before someone gets in touch
          </h2>
          <dl>
            {WORK_FAQS.map((faq) => (
              <div key={faq.q} className="py-5 border-t border-[#e8e4dc]/90">
                <dt className="text-base font-bold text-black mb-2">{faq.q}</dt>
                <dd className="text-base text-gray-600 leading-relaxed">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/services" className="text-xs font-semibold uppercase tracking-widest text-[#8a8780] hover:text-black">Services →</Link>
          <Link href="/work" className="text-xs font-semibold uppercase tracking-widest text-[#8a8780] hover:text-black">Selected work →</Link>
        </div>
      </div>

      <Footer />
    </section>
  );
}

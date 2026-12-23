import JsonLd from "@/components/JsonLd";
import { Columns, EndCap, LinkRows, PageHero, PageShell, SectionHead } from "@/components/PageParts";
import { serviceRows } from "@/app/services/serviceRows";
import { HOW_STEPS, LINKEDIN_URL, WAYS_TO_WORK, WORK_FAQS, chatHref } from "@/lib/offer";
import { pageMetadata } from "@/lib/pageMetadata";
import { ORG_REF, SITE_URL } from "@/lib/siteEntity";
import { trackAttrs } from "@/lib/trackAttrs";

export const metadata = pageMetadata({
  title: "How we work with you | Radical Thinking",
  description:
    "We agree on the problem, put an idea to the test and decide what happens next. One real brief, customer journey or repetitive task is enough to start.",
  path: "/how-we-work",
  image: "OG-Playbook.webp",
  imageAlt: "How Radical Thinking Works",
});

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
  description: "Advice, project delivery and ongoing support for brand, digital experiences and AI pilots.",
  url: `${SITE_URL}/how-we-work`,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Ways to work together",
    itemListElement: WAYS_TO_WORK.map((way) => ({ "@type": "Offer", name: way.name, description: way.body })),
  },
};

export default function HowWeWorkPage() {
  return (
    <PageShell>
      <JsonLd data={faqSchema} />
      <JsonLd data={waysSchema} />
      <PageHero label="How we work" title={<>We start <em>inside</em><br />the box.</>} mark="Ex">
        <p>Before we propose a change, show us how things work today. One real brief, one customer journey or one repetitive task is enough to start.</p>
      </PageHero>
      <Columns items={HOW_STEPS} />

      <section aria-labelledby="how-services">
        <SectionHead id="how-services" title="Where to start" />
        <LinkRows items={serviceRows("how-we-work")} />
      </section>

      <section id="ways-to-work" className="rt-section" aria-labelledby="ways-heading">
        <SectionHead id="ways-heading" title="Ways to work together" />
        <Columns
          items={WAYS_TO_WORK.map((way) => ({
            id: way.id,
            title: way.name,
            text: way.body,
            link: { label: way.action, href: chatHref(way.chatRef, "how-we-work"), track: trackAttrs("agent_start", { entry: way.chatRef }) },
          }))}
        />
      </section>

      <section className="rt-faq" aria-labelledby="faq-heading">
        <SectionHead id="faq-heading" title="Good to know" />
        {WORK_FAQS.map((faq) => (
          <details key={faq.q}>
            <summary>{faq.q}</summary>
            <p>{faq.a}</p>
          </details>
        ))}
      </section>

      <EndCap
        title="Explore our projects."
        primary={{ label: "Selected work", href: "/work" }}
        secondary={{
          label: "Start a conversation",
          href: chatHref("how-we-work-brief", "how-we-work"),
          track: trackAttrs("agent_start", { entry: "how-we-work-brief" }),
        }}
      >
        <p className="rt-small">
          Prefer to contact a person directly?{" "}
          <a className="rt-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" {...trackAttrs("contact_click", { entry: "how-we-work-linkedin" })}>
            Message us on LinkedIn
          </a>
        </p>
      </EndCap>
    </PageShell>
  );
}

import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { Columns, EndCap, LinkRows, PageHero, PageShell, SectionHead } from "@/components/PageParts";
import { SERVICES, serviceChatHref } from "@/lib/offer";
import { pageMetadata } from "@/lib/pageMetadata";
import { ORG_REF, SITE_URL } from "@/lib/siteEntity";
import { trackAttrs } from "@/lib/trackAttrs";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((service) => ({ service: service.id }));
}

async function find(params) {
  const { service } = await params;
  return SERVICES.find((item) => item.id === service);
}

export async function generateMetadata({ params }) {
  const service = await find(params);
  if (!service) return {};
  return pageMetadata({
    title: `${service.name} | Radical Thinking`,
    description: service.body,
    path: service.href,
    image: "OG-Services.webp",
    imageAlt: `${service.name} by Radical Thinking`,
  });
}

export default async function ServicePage({ params }) {
  const service = await find(params);
  if (!service) notFound();
  const { proof } = service;

  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.name,
          serviceType: service.name,
          description: service.body,
          provider: ORG_REF,
          url: `${SITE_URL}${service.href}`,
        }}
      />
      <PageHero label={service.name} title={<>{service.title[0]}<br /><em>{service.title[1]}</em></>} mark={service.symbol}>
        <p>{service.body}</p>
      </PageHero>
      <section aria-labelledby="takeaways">
        <SectionHead id="takeaways" title="What you can take away" />
        <Columns items={service.takeaways} />
      </section>
      <section aria-labelledby="related">
        <SectionHead id="related" title={proof.label} />
        <LinkRows
          items={[{
            href: proof.href,
            title: proof.title,
            text: proof.text,
            symbol: service.symbol,
            color: service.color,
            track: trackAttrs("case_study_click", {
              project: proof.href.replace("/work/", ""),
              service: service.id,
              entry: `service-${service.id}`,
            }),
          }]}
        />
      </section>
      <EndCap
        title="Where we’d start"
        primary={{
          label: service.cta,
          href: serviceChatHref(service),
          track: trackAttrs("agent_start", { service: service.id, entry: service.chatRef }),
        }}
        secondary={{ label: "All services", href: "/services" }}
      >
        <p>{service.start}</p>
      </EndCap>
    </PageShell>
  );
}

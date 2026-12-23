import JsonLd from "@/components/JsonLd";
import { EndCap, LinkRows, PageHero, PageShell } from "@/components/PageParts";
import { SERVICES, chatHref } from "@/lib/offer";
import { pageMetadata } from "@/lib/pageMetadata";
import { ORG_REF, SITE_URL } from "@/lib/siteEntity";
import { trackAttrs } from "@/lib/trackAttrs";
import LegacyServiceHash from "./LegacyServiceHash";
import { serviceRows } from "./serviceRows";

export const metadata = pageMetadata({
  title: "Brand Strategy, Digital Experiences & AI Pilots | Radical Thinking",
  description:
    "Brand strategy and identity, websites and digital experiences, and AI pilots from Radical Thinking in Dubai. Start with the part that needs work.",
  path: "/services",
  image: "OG-Services.webp",
  imageAlt: "Radical Thinking Services",
});

const schema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Radical Thinking services",
  itemListElement: SERVICES.map((service, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Service",
      name: service.name,
      serviceType: service.name,
      description: service.body,
      provider: ORG_REF,
      url: `${SITE_URL}${service.href}`,
    },
  })),
};

export default function ServicesPage() {
  return (
    <PageShell>
      <JsonLd data={schema} />
      <LegacyServiceHash />
      <PageHero label="Services" title={<>What’s holding<br />your <em>idea back?</em></>} mark="BI">
        <p>Start with the part that needs work. See what we can make together and what you’ll have in your hands when we finish.</p>
      </PageHero>
      <LinkRows items={serviceRows("services", true)} />
      <EndCap
        title="Still working out where to start?"
        primary={{ label: "Start a conversation", href: chatHref("services", "services"), track: trackAttrs("agent_start", { entry: "services" }) }}
        secondary={{ label: "How we work", href: "/how-we-work" }}
      />
    </PageShell>
  );
}

import JsonLd from "@/components/JsonLd";
import { EndCap, PageShell } from "@/components/PageParts";
import { chatHref } from "@/lib/offer";
import { pageMetadata } from "@/lib/pageMetadata";
import { ORG_REF, SITE_URL } from "@/lib/siteEntity";
import { trackAttrs } from "@/lib/trackAttrs";
import WorkGallery from "./WorkGallery";
import { PROJECT_CARDS } from "./projectCards";

export const metadata = pageMetadata({
  title: "Work & Case Studies | Radical Thinking",
  description:
    "Past client projects and in-house experiments from Radical Thinking in Dubai: brand identity, digital platforms, interactive installations, film and AI.",
  path: "/work",
  image: "OG-Work.webp",
  imageAlt: "Radical Thinking Work",
});

const schema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Radical Thinking Work",
  description: "Past client projects and in-house projects by Radical Thinking.",
  url: `${SITE_URL}/work`,
  publisher: ORG_REF,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: PROJECT_CARDS.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/work/${item.slug}`,
      name: item.name,
    })),
  },
};

export default function WorkPage() {
  return (
    <PageShell className="rt-portfolio">
      <JsonLd data={schema} />
      <h1>Selected work</h1>
      <WorkGallery projects={PROJECT_CARDS} />
      <EndCap
        title="What are you working on?"
        primary={{ label: "Start a conversation", href: chatHref("work", "work"), track: trackAttrs("agent_start", { entry: "work" }) }}
        secondary={{ label: "How we work", href: "/how-we-work" }}
      />
    </PageShell>
  );
}

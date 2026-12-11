import JsonLd from "@/components/JsonLd";
import { ORG_REF } from "@/lib/siteEntity";
import Work from "./work";
import { portfolio } from "@/app/work/projects";

export const metadata = {
  title: "Work & Case Studies | Radical Thinking",
  description:
    "Case studies in strategy, experience design and AI from a Dubai studio: 1001 Women, Bella Conversational AI, FlexxPay and more, plus our AI experiments.",
  alternates: {
    canonical: "https://radical-thinking.net/work",
  },
  openGraph: {
    title: "Work & Case Studies | Radical Thinking",
    description:
      "Case studies in strategy, experience design and AI from a Dubai studio: 1001 Women, Bella Conversational AI, FlexxPay and more, plus our AI experiments.",
    url: "https://radical-thinking.net/work",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Work.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking Work",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Work & Case Studies | Radical Thinking",
    description:
      "Case studies in strategy, experience design and AI from a Dubai studio: 1001 Women, Bella Conversational AI, FlexxPay and more, plus our AI experiments.",
    images: ["https://radical-thinking.net/Images/OG/OG-Work.webp"],
  },
};

export default function WorkPage() {
  return (
    <>
      <Work />
      <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Radical Thinking Work",
          description:
            "Radical Thinking case studies. Client engagements in strategy, experience, and implementation, plus our own experiments in what technology and AI can do next.",
          url: "https://radical-thinking.net/work",
          publisher: ORG_REF,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: portfolio.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `https://radical-thinking.net/work/${item.slug}`,
              name: item.title,
            })),
          },
        }} />
    </>
  );
}

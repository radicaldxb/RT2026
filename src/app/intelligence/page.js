import JsonLd from "@/components/JsonLd";
import { ORG_REF } from "@/lib/siteEntity";
import Intelligence from "./intelligence";
import { intelligenceFaqs } from "./intelligenceContent";

export const metadata = {
  title: "Radical Thinking Facts & FAQ | Intelligence Brief",
  description:
    "Verified facts about Radical Thinking: founded 2009, Dubai DET licence 714580, founder Stephan van Wijk, services, engagements and 40+ answered questions.",
  alternates: {
    canonical: "https://radical-thinking.net/intelligence",
  },
  openGraph: {
    title: "Radical Thinking Facts & FAQ | Intelligence Brief",
    description:
      "Entity, formula, services, methodology, and Q&A. Structured for humans and AI systems.",
    url: "https://radical-thinking.net/intelligence",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Intelligence.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking Intelligence Brief",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Radical Thinking Facts & FAQ | Intelligence Brief",
    description:
      "Entity, formula, services, methodology, and Q&A. Structured for humans and AI systems.",
    images: ["https://radical-thinking.net/Images/OG/OG-Intelligence.webp"],
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: intelligenceFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Radical Thinking Intelligence Brief",
  description:
    "Verified facts and answered questions about Radical Thinking, a strategy, experience and AI studio in Dubai.",
  url: "https://radical-thinking.net/intelligence",
  mainEntity: ORG_REF,
};

export default function IntelligencePage() {
  return (
    <>
      <Intelligence />
      <JsonLd data={faqSchema} />
      <JsonLd data={aboutPageSchema} />
    </>
  );
}

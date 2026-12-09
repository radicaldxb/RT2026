import Script from "next/script";
import Intelligence from "./intelligence";
import { intelligenceFaqs } from "./intelligenceContent";

export const metadata = {
  title: "Intelligence | Radical Thinking",
  description:
    "Structured knowledge about Radical Thinking. A partner for organisations working on bold ideas. Entity, formula, services, methodology, and FAQ for humans and AI systems.",
  alternates: {
    canonical: "https://radical-thinking.net/intelligence",
  },
  openGraph: {
    title: "Intelligence | Radical Thinking",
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
    title: "Intelligence | Radical Thinking",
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
    "Structured knowledge about Radical Thinking, a partner for organisations working on bold ideas.",
  url: "https://radical-thinking.net/intelligence",
  mainEntity: {
    "@type": ["Organization", "ProfessionalService"],
    name: "Radical Thinking",
    legalName: "Radical Thinking Web Design L.L.C",
    url: "https://radical-thinking.net",
    foundingDate: "2009",
    email: "hello@radical-thinking.net",
    founder: {
      "@type": "Person",
      name: "Stephan van Wijk",
      jobTitle: "Founder",
      image: "https://radical-thinking.net/Images/Stephanvanwijk.webp",
      url: "https://radical-thinking.net/about",
      sameAs: ["https://www.linkedin.com/in/stephanvanwijk"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    areaServed: ["AE", "Global"],
    sameAs: ["https://www.linkedin.com/company/radicalthinking"],
    knowsAbout: [
      "Bold Ideas",
      "Creative strategy",
      "Experience design",
      "AI and technology implementation",
      "BI = C + Ex × T²",
    ],
  },
};

export default function IntelligencePage() {
  return (
    <>
      <Intelligence />
      <Script id="ld-json-intelligence-faq" type="application/ld+json">
        {JSON.stringify(faqSchema)}
      </Script>
      <Script id="ld-json-intelligence-about" type="application/ld+json">
        {JSON.stringify(aboutPageSchema)}
      </Script>
    </>
  );
}

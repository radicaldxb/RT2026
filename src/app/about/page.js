import About from "./about";
import Script from "next/script";

export const metadata = {
  title: "About | Radical Thinking",
  description:
    "Radical Thinking is a UAE-based partner for organisations working on bold ideas. Founded in 2009 by Stephan van Wijk. 20+ years of senior digital work.",
  alternates: {
    canonical: "https://radical-thinking.net/about",
  },
  openGraph: {
    title: "About | Radical Thinking",
    description:
      "A UAE-based partner for organisations working on bold ideas. 20+ years of senior digital work across the region.",
    url: "https://radical-thinking.net/about",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-About.webp",
        width: 1200,
        height: 630,
        alt: "About Radical Thinking",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About | Radical Thinking",
    description:
      "Radical Thinking. A partner for organisations working on bold ideas. Founded 2009. Based in Dubai, UAE.",
    images: ["https://radical-thinking.net/Images/OG/OG-About.webp"],
  },
};

export default function AboutPage() {
  return (
    <>
      <About />

      <Script id="ld-json-about" type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "AboutPage",
          mainEntity: {
            "@type": "Organization",
            name: "Radical Thinking",
            description:
              "A UAE-based partner for organisations working on bold ideas. Founded in 2009 by Stephan van Wijk. 20+ years of senior digital work.",
            foundingLocation: "Dubai, UAE",
            founder: {
              "@type": "Person",
              name: "Stephan van Wijk",
              jobTitle: "Founder",
              image: "https://radical-thinking.net/Images/Stephanvanwijk.webp",
              url: "https://radical-thinking.net/about",
              sameAs: ["https://www.linkedin.com/in/stephanvanwijk"],
            },
            url: "https://radical-thinking.net",
          },
        })}
      </Script>

      <Script id="ld-json-faq-about" type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "When was Radical Thinking founded?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking was founded in 2009 in Dubai, UAE.",
              },
            },
            {
              "@type": "Question",
              name: "Who founded Radical Thinking?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking was founded by Stephan van Wijk, who first built relationships in Dubai during a Microsoft internship in 2005.",
              },
            },
            {
              "@type": "Question",
              name: "Where is Radical Thinking based?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking is based in the UAE and works with clients globally.",
              },
            },
            {
              "@type": "Question",
              name: "What does Radical Thinking do?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking is a partner for organisations working on bold ideas. It helps clients define what is worth building, design the experience that makes it land, and use technology and AI to amplify both.",
              },
            },
            {
              "@type": "Question",
              name: "Is Radical Thinking a licensed business?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes. Radical Thinking holds DET Commercial Licence 714580 (Radical Thinking Web Design L.L.C), licensed since 2014 in Dubai, UAE.",
              },
            },
          ],
        })}
      </Script>
    </>
  );
}

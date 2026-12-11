import JsonLd from "@/components/JsonLd";
import { ORG_REF } from "@/lib/siteEntity";
import About from "./about";

const TITLE = "About Radical Thinking | Dubai AI Studio Since 2009";
const DESCRIPTION =
  "Founded in 2009 by Stephan van Wijk, Radical Thinking is a Dubai strategy, experience and AI studio. Licensed in Dubai since 2014 (DET 714580).";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://radical-thinking.net/about",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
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
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://radical-thinking.net/Images/OG/OG-About.webp"],
  },
};

export default function AboutPage() {
  return (
    <>
      <About />

      <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: "https://radical-thinking.net/about",
          name: TITLE,
          mainEntity: ORG_REF,
        }} />

      <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "When was Radical Thinking founded?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking was founded in 2009 by Stephan van Wijk. It has been licensed in Dubai as Radical Thinking Web Design L.L.C (DET Commercial Licence 714580) since 2014.",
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
                text: "Radical Thinking is based in Dubai, United Arab Emirates, and works with clients globally.",
              },
            },
            {
              "@type": "Question",
              name: "What does Radical Thinking do?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Radical Thinking is a strategy, experience and AI studio. It helps organisations define what is worth building, design the experience that makes it land, and use technology and AI to amplify both.",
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
        }} />
    </>
  );
}

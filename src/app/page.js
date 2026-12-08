import Script from "next/script";
import Home from "./home";

export const metadata = {
  title: "Radical Thinking | Creative + Experience × Technology²",
  description:
    "Dubai-based partner for organisations working on bold ideas. Creative finds what is worth building, experience makes it land, technology and AI amplify both.",
  alternates: {
    canonical: "https://radical-thinking.net",
  },
  openGraph: {
    type: "website",
    url: "https://radical-thinking.net",
    title: "Radical Thinking | Creative + Experience × Technology²",
    description:
      "Dubai-based partner for organisations working on bold ideas. Creative, experience, technology, and AI in the right ratio.",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Homepage.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking — Creative + Experience × Technology²",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Radical Thinking | Creative + Experience × Technology²",
    description:
      "Dubai-based partner for bold ideas. Creative, experience, technology, and AI in the right ratio.",
    images: ["https://radical-thinking.net/Images/OG/OG-Homepage.webp"],
  },
};

export default function HomePage() {
  return (
    <>
      <Home />
      <Script id="ld-json-website" type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Radical Thinking",
          url: "https://radical-thinking.net",
          description:
            "A Dubai-based partner for organisations working on bold ideas, guided by BI = C + Ex × T².",
          publisher: {
            "@type": "Organization",
            name: "Radical Thinking",
            url: "https://radical-thinking.net",
          },
          inLanguage: "en",
        })}
      </Script>
    </>
  );
}

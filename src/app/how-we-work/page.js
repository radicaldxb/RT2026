import HowWeWork from "./how-we-work";

const TITLE = "How we work with you | Radical Thinking";
const DESCRIPTION =
  "Bring us an idea, a business challenge or a ready brief. See how Radical Thinking works with clients on brand, digital products and AI, from advice to delivery.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://radical-thinking.net/how-we-work",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://radical-thinking.net/how-we-work",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Playbook.webp",
        width: 1200,
        height: 630,
        alt: "How Radical Thinking Works",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://radical-thinking.net/Images/OG/OG-Playbook.webp"],
  },
};

export default function HowWeWorkPage() {
  return <HowWeWork />;
}

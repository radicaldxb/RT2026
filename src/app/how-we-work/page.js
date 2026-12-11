import HowWeWork from "./how-we-work";

const TITLE = "How We Work: Pulse, Bridge, Navigator | Radical Thinking";
const DESCRIPTION =
  "The Pulse (5-10 day diagnostic), The Bridge (30-day fixed-price build) and The Navigator (monthly partnership). How Radical Thinking engages, step by step.";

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

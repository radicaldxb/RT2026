import Home from "./home";

const TITLE = "Radical Thinking | Strategy, Experience & AI Studio, Dubai";
const DESCRIPTION =
  "Radical Thinking helps businesses clarify their brand, build digital experiences and test where AI can improve the way they work. We bring bold ideas to life.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://radical-thinking.net",
  },
  openGraph: {
    type: "website",
    url: "https://radical-thinking.net",
    title: TITLE,
    description: DESCRIPTION,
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
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://radical-thinking.net/Images/OG/OG-Homepage.webp"],
  },
};

export default function HomePage() {
  return <Home />;
}

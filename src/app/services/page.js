import Services from "./services";

const TITLE = "Brand Strategy, Digital Experiences & AI Pilots | Radical Thinking";
const DESCRIPTION =
  "Brand strategy and identity, websites and digital experiences, and AI pilots and workflow automation from Radical Thinking in Dubai. See typical outputs and related work.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://radical-thinking.net/services",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://radical-thinking.net/services",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Services.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://radical-thinking.net/Images/OG/OG-Services.webp"],
  },
};

export default function ServicesPage() {
  return <Services />;
}

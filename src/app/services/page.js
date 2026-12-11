import Services from "./services";

const TITLE = "Strategy, Experience & AI Services | Radical Thinking";
const DESCRIPTION =
  "Creative strategy and positioning, experience design, and technology and AI implementation from one senior Dubai studio. See what we do and when.";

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

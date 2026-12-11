import { articles } from "@/app/insights/articles";
import InsightsList from "./InsightsList";

export const metadata = {
  title: "Insights on AI, Strategy & Experience | Radical Thinking",
  description:
    "Essays by Stephan van Wijk on AI adoption, strategy and why most AI rollouts fail. Practical thinking from a Dubai strategy, experience and AI studio.",
  alternates: {
    canonical: "https://radical-thinking.net/insights",
  },
  openGraph: {
    title: "Insights on AI, Strategy & Experience | Radical Thinking",
    description:
      "Essays by Stephan van Wijk on AI adoption, strategy and why most AI rollouts fail. Practical thinking from a Dubai strategy, experience and AI studio.",
    url: "https://radical-thinking.net/insights",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Insights.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking Insights",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Insights on AI, Strategy & Experience | Radical Thinking",
    description:
      "Essays by Stephan van Wijk on AI adoption, strategy and why most AI rollouts fail. Practical thinking from a Dubai strategy, experience and AI studio.",
    images: ["https://radical-thinking.net/Images/OG/OG-Insights.webp"],
  },
};

export default function InsightsIndexPage() {
  const list = Array.isArray(articles) ? articles : [];
  return <InsightsList articles={list} />;
}

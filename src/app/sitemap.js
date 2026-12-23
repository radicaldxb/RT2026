// src/app/sitemap.js
import { portfolio } from "@/app/work/projects";
import { articles } from "@/app/insights/articles";
import { SERVICES } from "@/lib/offer";

/** Stable content dates — update when the page meaningfully changes. */
const PAGE_DATES = {
  home: "2026-12-23",
  "how-we-work": "2026-12-23",
  services: "2026-12-23",
  work: "2026-12-23",
  about: "2026-12-23",
  intelligence: "2026-12-23",
  chat: "2026-12-23",
  "terms-of-use": "2026-01-01",
  "privacy-policy": "2026-01-01",
};

function asDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isFinite(d.getTime()) ? d : null;
}

export default function sitemap() {
  const baseUrl = "https://radical-thinking.net";

  const insightDates = (Array.isArray(articles) ? articles : [])
    .map((item) => asDate(item.publishedDate))
    .filter(Boolean)
    .sort((a, b) => b - a);
  const newestInsight = insightDates[0] || asDate(PAGE_DATES.home);

  const newestWork = asDate(PAGE_DATES.work);

  const portfolioEntries = portfolio.map((item) => ({
    url: `${baseUrl}/work/${item.slug}`,
    lastModified: newestWork,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const insightEntries = articles.map((item) => {
    const published = asDate(item.publishedDate) || newestInsight;
    const isRecent =
      published && Date.now() - published.getTime() < 1000 * 60 * 60 * 24 * 60;

    return {
      url: `${baseUrl}/insights/${item.slug}`,
      lastModified: published,
      changeFrequency: isRecent ? "weekly" : "monthly",
      priority: isRecent ? 0.8 : 0.7,
    };
  });

  return [
    {
      url: baseUrl,
      lastModified: asDate(PAGE_DATES.home),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/how-we-work`,
      lastModified: asDate(PAGE_DATES["how-we-work"]),
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: asDate(PAGE_DATES.services),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...SERVICES.map((service) => ({
      url: `${baseUrl}${service.href}`,
      lastModified: asDate(PAGE_DATES.services),
      changeFrequency: "monthly",
      priority: 0.85,
    })),
    {
      url: `${baseUrl}/work`,
      lastModified: newestWork,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: asDate(PAGE_DATES.about),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: newestInsight,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...insightEntries,
    ...portfolioEntries,
    {
      url: `${baseUrl}/intelligence`,
      lastModified: asDate(PAGE_DATES.intelligence),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/chat`,
      lastModified: asDate(PAGE_DATES.chat),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/terms-of-use`,
      lastModified: asDate(PAGE_DATES["terms-of-use"]),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: asDate(PAGE_DATES["privacy-policy"]),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}

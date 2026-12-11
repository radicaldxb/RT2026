export default function robots() {
  const baseUrl = "https://radical-thinking.net";

  // Noindexed pages (/landing, /profile, /unsubscribe) stay crawlable so their noindex tag is seen.
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/brief/", "/ops"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

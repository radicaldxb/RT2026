export default function robots() {
  const baseUrl = "https://radical-thinking.net";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/how-we-work",
          "/services",
          "/work",
          "/work/",
          "/about",
          "/insights",
          "/insights/",
          "/intelligence",
          "/chat",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: [
          "/api/",
          "/brief/",
          "/landing",
          "/profile",
          "/unsubscribe",
          "/roadmap",
          "/ops",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}

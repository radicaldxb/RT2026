import { SITE_URL } from "@/lib/siteEntity";

/** Title, description, canonical and social preview for one page. */
export function pageMetadata({ title, description, path, image, imageAlt }) {
  const url = `${SITE_URL}${path}`;
  const imageUrl = `${SITE_URL}/Images/OG/${image}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Radical Thinking",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: imageAlt || title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
  };
}

/**
 * Structured data rendered into the server HTML. next/script injects inline scripts
 * client-side, so crawlers that don't run JavaScript would never see the schema.
 */
export default function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

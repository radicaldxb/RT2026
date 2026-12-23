// File: app/layout.js
import "./globals.css";
import "./rt.css";
import Script from "next/script";
import { roboto, robotoSlab } from "@/lib/fonts";
import JsonLd from "@/components/JsonLd";
import LegacyServiceWorkerCleanup from "@/components/LegacyServiceWorkerCleanup";
import VisitTracker from "@/components/VisitTracker";
import ClickTracker from "@/components/ClickTracker";
import MotionProvider from "@/components/MotionProvider";
import { ENTITY_SUMMARY, FOUNDER_ID, FOUNDER_REF, ORG_ID, ORG_REF, SITE_URL, WEBSITE_ID } from "@/lib/siteEntity";

const GTM_ID = "GTM-W67J42";

const SITE_TITLE = "Radical Thinking | Strategy, Experience & AI Studio, Dubai";
const SITE_DESCRIPTION =
  "Radical Thinking helps businesses clarify their brand, build digital experiences and test where AI can improve the way they work. Studio in Dubai, founded 2009. BI = C + Ex × T².";

export const metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  authors: [{ name: "Radical Thinking" }, { name: "Stephan van Wijk" }],
  creator: "Radical Thinking",
  publisher: "Radical Thinking",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Radical Thinking",
    locale: "en_AE",
    images: [
      {
        url: `${SITE_URL}/Images/OG/OG-Homepage.webp`,
        width: 1200,
        height: 630,
        alt: "Radical Thinking — Creative + Experience × Technology²",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/Images/OG/OG-Homepage.webp`],
  },
  icons: {
    icon: "/favicon-light.svg",
    apple: "/favicon-light.svg",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Radical Thinking",
  legalName: "Radical Thinking Web Design L.L.C",
  url: SITE_URL,
  logo: `${SITE_URL}/icons/icon-512.png`,
  image: `${SITE_URL}/Images/OG/OG-Homepage.webp`,
  description: `${ENTITY_SUMMARY} Its organising principle is BI = C + Ex × T² (Bold Ideas = Creative + Experience × Technology²).`,
  slogan: "Bold Ideas = Creative + Experience × Technology²",
  foundingDate: "2009",
  foundingLocation: { "@type": "Place", name: "Dubai, United Arab Emirates" },
  founder: FOUNDER_REF,
  identifier: {
    "@type": "PropertyValue",
    propertyID: "Dubai DET Commercial Licence",
    value: "714580",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  areaServed: ["AE", "Global"],
  knowsAbout: [
    "Creative strategy and positioning",
    "Experience design",
    "AI and technology implementation",
    "AI adoption strategy",
    "BI = C + Ex × T²",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    url: `${SITE_URL}/chat`,
  },
  sameAs: [
    "https://www.linkedin.com/company/radicalthinking",
    "https://www.instagram.com/radicalthinking",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "Radical Thinking",
  url: SITE_URL,
  description: ENTITY_SUMMARY,
  publisher: ORG_REF,
  inLanguage: "en",
};

const founderSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": FOUNDER_ID,
  name: "Stephan van Wijk",
  jobTitle: "Founder",
  description:
    "Founder of Radical Thinking. Built relationships in Dubai from a Microsoft internship in 2005, founded the firm in 2009, and leads strategy across creative, experience, and technology.",
  image: `${SITE_URL}/Images/Stephanvanwijk.webp`,
  worksFor: ORG_REF,
  homeLocation: { "@type": "Place", name: "Dubai, United Arab Emirates" },
  knowsAbout: [
    "Creative strategy",
    "Experience design",
    "AI and technology implementation",
    "BI = C + Ex × T²",
  ],
  url: `${SITE_URL}/about`,
  sameAs: ["https://www.linkedin.com/in/stephanvanwijk"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Favicon & Manifest */}
        <link rel="manifest" href="/manifest.webmanifest" />

        {/* Extra SEO Geo Tags (Dubai targeting) */}
        <meta name="geo.region" content="AE" />
        <meta name="geo.placename" content="Dubai" />
        <meta name="geo.position" content="25.276987;55.296249" />
        <meta name="ICBM" content="25.276987, 55.296249" />

        {/* Google Tag Manager */}
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      </head>
      <body className={`${roboto.className} ${robotoSlab.variable} antialiased font-light`} suppressHydrationWarning>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
          <style>{`.rt-journey,.rt-stage,.rt-deck,.rt-tile{height:auto!important}.rt-stage,.rt-scene,.rt-turn,.rt-face{position:static!important}.rt-scene{opacity:1!important;transform:none!important;padding:12vh 6vw}.rt-tile,.rt-turn,.rt-face{transform:none!important;aspect-ratio:auto}.rt-face::before,.rt-face::after,.rt-controls,.rt-orbit,.rt-canvas,.rt-filters,.rt-footer-buttons,.rt-header button{display:none!important}[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <span className={robotoSlab.className} hidden aria-hidden />
        <LegacyServiceWorkerCleanup />
        <VisitTracker />
        <ClickTracker />
        <MotionProvider>{children}</MotionProvider>

        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
        <JsonLd data={founderSchema} />
      </body>
    </html>
  );
}

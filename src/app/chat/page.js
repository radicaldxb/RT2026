import { Suspense } from "react";
import { PageShell } from "@/components/PageParts";
import { LINKEDIN_URL } from "@/lib/offer";
import Chat from "./chat";

const TITLE = "Talk to the Radical Thinking AI Agent | Start a Conversation";
const DESCRIPTION =
  "Ask the Radical Thinking AI agent about your idea, a ready brief, our services or past work. You can also ask to get in touch with a person.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://radical-thinking.net/chat",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://radical-thinking.net/chat",
    siteName: "Radical Thinking",
    images: [
      {
        url: "https://radical-thinking.net/Images/OG/OG-Chat.webp",
        width: 1200,
        height: 630,
        alt: "Radical Thinking AI Chat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://radical-thinking.net/Images/OG/OG-Chat.webp"],
  },
};

/** Holds the space of the terminal while it loads, and offers another route without JavaScript. */
function ChatFallback() {
  return (
    <div className="rt-chat">
      <div className="rt-chat-placeholder">
        <noscript>
          The chat needs JavaScript. You can also{" "}
          <a href={LINKEDIN_URL} style={{ textDecoration: "underline" }}>message Radical Thinking on LinkedIn</a>.
        </noscript>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <PageShell className="rt-chat-page">
      <span className="rt-eyebrow">Start a conversation</span>
      <h1>What are you <em>thinking?</em></h1>
      <p>Bring an idea, a frustration or a half-finished thought. Explore it with our AI assistant.</p>
      <Suspense fallback={<ChatFallback />}>
        <Chat />
      </Suspense>
    </PageShell>
  );
}

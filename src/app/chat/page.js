import { Suspense } from "react";
import Link from "next/link";
import { serif } from "@/lib/fonts";
import Chat from "./chat";

const TITLE = "Talk to the Radical Thinking AI Agent | Start a Conversation";
const DESCRIPTION =
  "Ask the Radical Thinking AI agent about your idea, our services, The Pulse, The Bridge or past work. Instant answers, plus a human follow-up if useful.";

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

const STARTERS = [
  "Where should we start with AI?",
  "What is The Pulse?",
  "Help us sharpen our positioning",
  "I just want to get in touch",
];

/** Server-rendered stand-in (mirrors the chat header) so crawlers and no-JS visitors get real content. */
function ChatFallback() {
  return (
    <main className="relative min-h-screen flex flex-col overflow-x-hidden gradient-background">
      <section className="relative z-10 flex-1 w-full px-4 py-14 md:py-20 pt-24 md:pt-28 pb-12 md:pb-16">
        <div className="max-w-[700px] mx-auto text-center">
          <span className="block text-xs font-semibold tracking-[0.22em] uppercase text-[#8a8780] mb-2">
            Start a conversation
          </span>
          <h1
            className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.1] text-black mb-4 text-balance"
            style={serif}
          >
            Tell us about your bold idea.
          </h1>
          <p className="text-base text-gray-600 leading-relaxed mb-8 md:mb-10 max-w-[560px] mx-auto">
            Our assistant thinks the way we do. Ask it anything about your business, your challenge, or where to start. It will tell you honestly what it thinks.
          </p>
          <ul className="flex flex-wrap justify-center gap-2">
            {STARTERS.map((q) => (
              <li key={q}>
                <Link
                  href={`/chat?message=${encodeURIComponent(q)}&ref=chat-fallback&source=chat`}
                  className="inline-block px-4 py-1.5 text-xs rounded-full border border-black/10 bg-white/70"
                >
                  {q}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatFallback />}>
      <Chat />
    </Suspense>
  );
}

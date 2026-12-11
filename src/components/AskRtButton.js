"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** Pixels from the bottom of the page where the page's own CTA and footer take over. */
const BOTTOM_ZONE_PX = 700;

/**
 * Floating chat entry point. Appears after the first screen, hides near the page end.
 * `chatRef` tags the conversation source in /ops (e.g. "work-float").
 */
export default function AskRtButton({ chatRef, source, label = "Ask RT" }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrolled = window.scrollY;
      const fromBottom = document.documentElement.scrollHeight - (scrolled + window.innerHeight);
      setVisible(scrolled > window.innerHeight * 0.8 && fromBottom > BOTTOM_ZONE_PX);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <Link
      href={`/chat?ref=${encodeURIComponent(chatRef)}&source=${encodeURIComponent(source)}`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed z-40 bottom-5 right-5 md:bottom-8 md:right-8 inline-flex items-center gap-2 pl-4 pr-5 py-3 rounded-full bg-black text-white text-xs font-semibold uppercase tracking-widest shadow-[0_10px_30px_rgba(0,0,0,0.25)] hover:opacity-90 transition-all duration-300 motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#28ca41]" aria-hidden />
      {label}
    </Link>
  );
}

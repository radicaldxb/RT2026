"use client";

import { toggleMotion, useMotion } from "@/lib/motionPreference";

export default function MotionButton() {
  const { paused } = useMotion();
  return (
    <button type="button" className="rt-round" onClick={toggleMotion} aria-label={paused ? "Play motion" : "Pause motion"}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
        {paused ? <path d="M2.5 1v10l8-5z" /> : <path d="M2.5 1h2v10h-2zM7.5 1h2v10h-2z" />}
      </svg>
    </button>
  );
}

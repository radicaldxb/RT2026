"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useMotion } from "@/lib/motionPreference";

const REDUCED = { pause: "always", play: "never", reduced: "always", auto: "user" };

/** Applies the pause button and the visitor's "reduce motion" setting across the site. */
export default function MotionProvider({ children }) {
  const { mode, paused } = useMotion();

  useEffect(() => {
    document.documentElement.classList.toggle("rt-paused", paused);
    document.documentElement.classList.toggle("rt-play", mode === "play");
  }, [mode, paused]);

  return <MotionConfig reducedMotion={REDUCED[mode]}>{children}</MotionConfig>;
}

"use client";

import { MotionConfig } from "framer-motion";

/** Honours the visitor's OS "reduce motion" setting for all framer-motion animations. */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

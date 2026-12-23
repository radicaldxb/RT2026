import { useSyncExternalStore } from "react";

const KEY = "rt_motion";
const listeners = new Set();
let choice; // "play", "pause" or null when the visitor has not chosen

function readChoice() {
  if (choice !== undefined) return choice;
  try {
    choice = sessionStorage.getItem(KEY);
  } catch {
    choice = null;
  }
  return choice;
}

const query = () => window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(listener) {
  const media = query();
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

/** "play" and "pause" are explicit choices; "auto" and "reduced" follow the system setting. */
function snapshot() {
  return readChoice() || (query().matches ? "reduced" : "auto");
}

export function useMotion() {
  const mode = useSyncExternalStore(subscribe, snapshot, () => "auto");
  return { mode, paused: mode === "pause" || mode === "reduced" };
}

export function toggleMotion() {
  const mode = snapshot();
  choice = mode === "pause" || mode === "reduced" ? "play" : "pause";
  try {
    sessionStorage.setItem(KEY, choice);
  } catch {
    // The choice still applies to this page.
  }
  listeners.forEach((listener) => listener());
}

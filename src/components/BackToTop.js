"use client";

export default function BackToTop() {
  const toTop = () => {
    const still = document.documentElement.classList.contains("rt-paused");
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
  };
  return (
    <button type="button" className="rt-round" onClick={toTop} aria-label="Back to top">
      <span aria-hidden>↑</span>
    </button>
  );
}

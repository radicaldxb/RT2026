"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import MotionButton from "@/components/MotionButton";
import { useMotion } from "@/lib/motionPreference";
import { FORMULA, SERVICES, chatHref } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";
import { startParticles } from "./particles";
import { SCENE_COUNT, STOPS, orbitPosition } from "./sceneMath";

const CARD_SCENE = 4;
const ORBIT = ["A brand", "A product", "A movement", "A business", "A solution", "An experience"];

const CARDS = [
  {
    mark: "C",
    spoken: "C",
    title: "Creative",
    theme: "The dream",
    copy: "Every business starts here. A vision, something to make an impact. The creative spark is what makes your business worth building.",
    color: "#087b9b",
  },
  {
    mark: "Ex",
    spoken: "Ex",
    title: "Experience",
    theme: "The reality",
    copy: "How it feels. How it sounds. The lasting impression it leaves. That is what turns a good idea into a bold one.",
    color: "#b3511c",
  },
  {
    mark: "T²",
    spoken: "T squared",
    title: "Technology",
    theme: "The amplifier",
    copy: "Technology is the amplifier, the engine, and the connector of your bold idea.",
    color: "#6936ba",
  },
];

const noSubscription = () => () => {};

function Card({ card, flipped, onToggle, buttonRef }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="rt-tile"
      style={{ "--accent": card.color }}
      aria-pressed={flipped}
      aria-label={flipped ? `${card.title}. ${card.theme}. ${card.copy}` : `${card.title}, ${card.spoken}. Flip card`}
      onClick={onToggle}
    >
      <span className="rt-turn">
        <span className="rt-face">
          <strong>{card.mark}</strong>
          <span className="rt-label">{card.title}</span>
        </span>
        <span className="rt-face rt-face-back">
          <strong>{card.theme}</strong>
          <span>{card.copy}</span>
        </span>
      </span>
    </button>
  );
}

export default function Journey() {
  const { paused } = useMotion();
  const [scene, setScene] = useState(0);
  // Until the page is interactive every scene stays readable, so nothing is inert.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [flipped, setFlipped] = useState([false, false, false]);

  const canvasRef = useRef(null);
  const journeyRef = useRef(null);
  const stageRef = useRef(null);
  const endRef = useRef(null);
  const tickerRef = useRef(null);
  const orbitRefs = useRef([]);
  const cardRefs = useRef([]);
  const focusCard = useRef(null);
  const particles = useRef(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    particles.current = startParticles({
      canvas: canvasRef.current,
      journey: journeyRef.current,
      stage: stageRef.current,
      end: endRef.current,
      orbit: orbitRefs.current,
      logo: document.querySelector("[data-rt-footer-logo]"),
      paused: pausedRef.current,
      onScroll: ({ scene: next, seen }) => {
        setScene(next);
        if (tickerRef.current) tickerRef.current.style.transform = `scaleX(${seen})`;
      },
    });
    return () => {
      particles.current?.destroy();
      particles.current = null;
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    particles.current?.setPaused(paused);
  }, [paused]);

  // Below the scenes the fixed header sits over ordinary content, so it gets a backing.
  useEffect(() => {
    const header = document.querySelector(".rt-header");
    const content = document.getElementById("more");
    if (!header || !content) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      header.classList.toggle("has-backing", entry.boundingClientRect.top < entry.rootBounds.bottom);
    }, { rootMargin: "0px 0px -88% 0px" });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback((target) => {
    const index = Math.max(0, Math.min(SCENE_COUNT - 1, target));
    const travel = journeyRef.current.offsetHeight - stageRef.current.offsetHeight;
    window.scrollTo({
      top: index === SCENE_COUNT - 1 ? endRef.current.offsetTop : STOPS[index] * travel,
      behavior: pausedRef.current ? "instant" : "smooth",
    });
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      const past = window.scrollY > endRef.current.offsetTop + 40;
      if (past) return;
      event.preventDefault();
      goTo(scene + (event.key === "ArrowRight" ? 1 : -1));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goTo, scene]);

  // A shortcut hands keyboard focus to its card once the cards are on screen.
  useEffect(() => {
    if (scene !== CARD_SCENE || focusCard.current === null) return;
    cardRefs.current[focusCard.current]?.focus({ preventScroll: true });
    focusCard.current = null;
  }, [scene]);

  const openCard = (event, index) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setFlipped([0, 1, 2].map((item) => item === index));
    focusCard.current = index;
    goTo(CARD_SCENE);
  };

  const last = scene === SCENE_COUNT - 1;
  const sceneProps = (index, name = "") => {
    const place = index === Math.min(scene, CARD_SCENE) ? "is-active" : index < scene ? "is-before" : "is-after";
    return { className: `rt-scene ${name} ${place}`, inert: ready && index !== scene };
  };

  return (
    <>
      <canvas ref={canvasRef} className="rt-canvas" aria-hidden />
      <div ref={journeyRef} className="rt-journey">
        <div ref={stageRef} className="rt-stage">
          <section {...sceneProps(0)}>
            <span className="rt-eyebrow">Radical Thinking · Since 2009</span>
            <h1>We bring<br /><em>bold ideas</em> to life.</h1>
            <p className="rt-intro">
              Creativity sparks the idea. Experience makes it meaningful.<br />Technology amplifies both.
            </p>
            <div className="rt-actions">
              <Link href={chatHref("home-hero", "home")} className="rt-btn rt-btn-dark" {...trackAttrs("agent_start", { entry: "home-hero" })}>
                Start a conversation <span className="rt-dot" aria-hidden />
              </Link>
              <Link href="/work" className="rt-btn" {...trackAttrs("case_study_click", { project: "work-index", entry: "home-hero" })}>
                See our work
              </Link>
            </div>
            <ul className="rt-shortcuts" aria-label="Services">
              {SERVICES.map((service, index) => (
                <li key={service.id}>
                  <a
                    href={service.href}
                    onClick={(event) => openCard(event, index)}
                    {...trackAttrs("service_select", { service: service.id, entry: "home-hero" })}
                  >
                    <span>{service.shortName}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section {...sceneProps(1, "rt-seed")}>
            <span className="rt-eyebrow">Every business started with one.</span>
            <h2>A dream. A passion.<br />Something worth building.</h2>
          </section>

          <section {...sceneProps(2)}>
            <span className="rt-eyebrow">An idea can become anything.</span>
            <h2>What makes<br />an idea bold?</h2>
            {ORBIT.map((word, index) => (
              <span
                key={word}
                ref={(node) => { orbitRefs.current[index] = node; }}
                className="rt-orbit"
                style={orbitPosition(index)}
              >
                {word}
              </span>
            ))}
          </section>

          <section {...sceneProps(3, "rt-formula")} id="formula">
            <span className="rt-eyebrow">When they all work together.</span>
            <h2 className="rt-equation">{FORMULA.equation}</h2>
            <p className="rt-intro">{FORMULA.expanded}</p>
          </section>

          <section {...sceneProps(CARD_SCENE, "rt-cards")}>
            <h2>Inside the formula.</h2>
            <div className="rt-deck">
              {CARDS.map((card, index) => (
                <Card
                  key={card.mark}
                  card={card}
                  flipped={flipped[index]}
                  buttonRef={(node) => { cardRefs.current[index] = node; }}
                  onToggle={() => setFlipped((state) => state.map((value, item) => (item === index ? !value : value)))}
                />
              ))}
            </div>
            <span className="rt-label">Flip a card to explore the formula</span>
          </section>
        </div>
      </div>

      <div className={`rt-controls${last ? " is-closing" : ""}`}>
        <button type="button" className="rt-control-row" onClick={() => goTo(scene + 1)}>
          <span className="rt-round" aria-hidden>↓</span>
          <span className="rt-label">{scene === 0 ? "Scroll to explore" : "Continue"}</span>
        </button>
        <div className="rt-control-row">
          <span className="rt-label" aria-label={`Scene ${scene + 1} of ${SCENE_COUNT}`}>0{scene + 1} / 0{SCENE_COUNT}</span>
          <span className="rt-ticker" aria-hidden><span ref={tickerRef} /></span>
          <button type="button" className="rt-round" aria-label="Previous scene" disabled={scene === 0} onClick={() => goTo(scene - 1)}>
            <span aria-hidden>↑</span>
          </button>
          <MotionButton />
        </div>
      </div>

      <section ref={endRef} className="rt-end">
        <h2>What are you thinking?<br />Let’s make it radical.</h2>
        <p className="rt-intro">Bring an idea, a frustration or a half-finished thought. Let’s see where it takes us.</p>
        <Link href={chatHref("home-invitation", "home")} className="rt-terminal" {...trackAttrs("agent_start", { entry: "home-invitation" })}>
          <b aria-hidden>›</b> I’ve been thinking about…<i aria-hidden /><span aria-hidden>↗</span>
        </Link>
        <p className="rt-note">Explore your idea with our AI assistant.</p>
      </section>
    </>
  );
}

import { STOPS, clamp, ease, mix, orbitPosition, sceneAt } from "./sceneMath";

const TAU = Math.PI * 2;
const PALETTE = ["#118aba", "#8852cd", "#dd7031"];
const FRAME_MS = 28;
const { sin, cos } = Math;

function createPoints(count) {
  let seed = 7821;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, (_, i) => ({
    u: random(),
    v: random() - 0.5,
    j: (random() - 0.5) * (0.015 + random() ** 6 * 0.39),
    a: random() * TAU,
    z: random(),
    g: i % 3,
    s: 0.6 + random() ** 3 * 2.2,
    ornament: i % 143 === 0,
  }));
}

/** Samples the logo so particles can settle into its shape. */
async function sampleLogo(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const buffer = document.createElement("canvas");
  buffer.width = buffer.height = 96;
  const context = buffer.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, 96, 96);
  const { data } = context.getImageData(0, 0, 96, 96);
  const pixels = [];
  for (let k = 0; k < 9216; k += 2) {
    if (data[k * 4 + 3] > 120) pixels.push([(k % 96) / 96, Math.floor(k / 96) / 96]);
  }
  return pixels;
}

/**
 * Draws the particle field behind the homepage scenes.
 * Returns `setPaused` and `destroy`. Nothing is drawn while the field is out of view.
 */
export function startParticles({ canvas, journey, stage, end, orbit, logo, paused: startPaused, onScroll }) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  let paused = startPaused;
  let points = [];
  let pixels = [];
  let width, height, stageHeight, travel, endBottom;
  let clock = 0;
  let last = 0;
  let frame = 0;
  let dirty = true;
  let blank = false;
  let progress = 0;
  let presence = 1;
  let logoRect = null;
  let pointerX = -1000;
  let pointerY = -1000;
  let stopped = false;

  function measure() {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const count = nextWidth < 680 ? 3200 : 6800;
    if (points.length !== count) points = createPoints(count);
    if (nextWidth !== width || nextHeight !== height) {
      width = nextWidth;
      height = nextHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    stageHeight = stage.offsetHeight;
    travel = Math.max(1, journey.offsetHeight - stageHeight);
    endBottom = end.offsetTop + end.offsetHeight;
    dirty = true;
  }

  /** How far the footer logo has scrolled into view, 0 to 1. */
  const arrival = () => (logoRect ? (height - logoRect.top + 35) / (logoRect.height + 40) : 0);

  function layout() {
    const scroll = Math.max(0, window.scrollY);
    progress = scroll / travel;
    logoRect = logo?.getBoundingClientRect() || null;
    const forming = pixels.length > 0 && !paused;
    if (logo) logo.style.opacity = forming ? ease((arrival() - 0.65) / 0.35) : 1;
    // The field makes way for the page content after the invitation, then returns for the logo.
    const leaving = 1 - ease((scroll + height - endBottom) / (height * 0.6));
    presence = Math.max(leaving, forming ? clamp(arrival() * 3) : 0);
    onScroll?.({ scene: sceneAt(progress, stageHeight / travel), seen: clamp(scroll / (travel + stageHeight)) });
  }

  function paint() {
    if (presence < 0.01) {
      if (!blank) context.clearRect(0, 0, width, height);
      blank = true;
      return;
    }
    blank = false;
    context.clearRect(0, 0, width, height);

    const t = clock;
    // Without motion the field rests in the current scene instead of following the scroll.
    const p = paused ? STOPS[Math.min(sceneAt(progress, stageHeight / travel), 4)] : progress;
    const finish = logoRect && pixels.length && !paused ? ease(arrival()) : 0;
    const phone = width < 680;
    const unit = Math.min(width, height);
    const w1 = ease(p / 0.205);
    const w2 = ease((p - 0.21) / 0.225);
    const w3 = ease((p - 0.45) / 0.205);
    const w4 = ease((p - 0.71) / 0.18);
    const w5 = ease(((p - 1) * travel) / stageHeight);
    const centerX = width * 0.5;
    const centerY = height * 0.5;
    const swirl = 0.25 * sin(t * 0.55);

    if (w2 > 0 && w3 < 1) {
      orbit.forEach((word, index) => {
        if (word) Object.assign(word.style, orbitPosition(index, swirl * 0.35, phone));
      });
    }

    for (let i = 0; i < points.length; i++) {
      const { u, v, j, a, z, g, s, ornament } = points[i];
      const b = u * TAU;
      const ph = b + t * 0.18;
      const th = b * 2.5 + swirl;
      const spread = v + 0.1 * cos(a + t * 0.25);
      const q = u * 1.22 - 0.11;
      const wave = 0.68 + 0.187 * cos(b * 1.57 + 1.36 + t * 0.13) + 0.1 * sin(2 * b + t * 0.33);
      let x = (q + sin(th + t * 0.24) * spread * 0.21 + j * 0.29) * width;
      let y = (wave + cos(th + t * 0.24) * spread * 0.32 + j) * height;
      if (g === 0) {
        x *= 0.7;
        y = height - y * 0.83 + unit * 0.17 * sin(b * 1.4 + t * 0.23);
      } else if (g === 1) {
        x = width - x * 0.65;
        y = height * 0.72 - y * 0.61 + unit * 0.07 * sin(2 * b + t * 0.23);
      } else {
        y += height * 0.13;
      }
      let fade = clamp((Math.abs(x / width - 0.5) * 1.55 + Math.abs(y / height - 0.5) * 0.8 - 0.27) * 2.8);
      if (phone) fade *= clamp((Math.abs(y / height - 0.5) - 0.17) * 8 + 0.12);

      if (w1) {
        const r = 0.387 + v * 0.08 + 0.034 * sin(3 * ph + t * 0.32) + j * 0.64;
        x = mix(x, centerX + unit * r * cos(ph) * (phone ? 1.07 : 1.23), w1);
        y = mix(y, centerY + unit * r * sin(ph) * (phone ? 1.28 : 1.03), w1);
        fade = mix(fade, 0.8, w1);
      }
      if (w2) {
        const h = (g * TAU) / 3 + t * 0.05 - 0.9;
        const r = (0.094 + 0.038 * sin(4 * ph + g + t * 0.45) + 0.06 * v + j * 0.38) * unit;
        x = mix(x, width * (0.5 + cos(h) * 0.35) + r * cos(ph), w2);
        y = mix(y, height * (0.5 + sin(h) * 0.343) + r * sin(ph) * cos(a + t * 0.23), w2);
      }
      if (w3) {
        const angle = b + 0.09 * sin(2 * b + t * 0.31) + t * 0.11;
        const r = 0.41 + 0.075 * sin(3 * angle + t * 0.45 + g * 0.29) + 0.055 * v + j * 0.55;
        x = mix(x, centerX + width * r * cos(angle), w3);
        y = mix(y, centerY + height * r * 0.81 * sin(angle), w3);
      }
      if (w4) {
        x = mix(x, (0.5 + 0.59 * cos(ph) + 0.14 * v) * width, w4);
        y = mix(y, (0.5 + 0.55 * sin(ph) + 0.17 * v) * height, w4);
        fade = mix(fade, 0.44, w4);
      }
      if (w5) {
        x = mix(x, (0.5 + 0.51 * cos(ph) + j) * width, w5);
        y = mix(y, (0.52 + 0.29 * sin(2 * ph + t * 0.4) + 0.16 * v + j) * height, w5);
      }
      if (finish && i < pixels.length) {
        const [lx, ly] = pixels[i];
        x = mix(x, logoRect.left + lx * logoRect.width, finish);
        y = mix(y, logoRect.top + ly * logoRect.height, finish);
        fade = 1 - finish ** 8;
      }
      if (x < -12 || x > width + 12 || y < -12 || y > height + 12) continue;

      if (!paused) {
        const distance = (x - pointerX) ** 2 + (y - pointerY) ** 2;
        if (distance < 22500) {
          const force = (1 - distance / 22500) ** 3 * 0.62;
          x += (x - pointerX) * force;
          y += (y - pointerY) * force;
        }
      }
      let alpha = fade * (0.31 + z * 0.68) * presence;
      if (w1 > 0 && w4 < 1) {
        const hole = Math.max(Math.abs(x - centerX) / width, Math.abs(y - centerY) / height);
        alpha *= mix(1, clamp((hole - 0.16) * 8), w1 * (1 - w4));
      }
      if (alpha < 0.01) continue;
      context.globalAlpha = alpha;
      context.fillStyle = PALETTE[g];
      if (ornament) {
        context.save();
        context.translate(x, y);
        context.rotate(t * 0.14 + a);
        context.fillRect(-5, -0.8, 10, 1.6);
        context.fillRect(-0.8, -5, 1.6, 10);
        context.restore();
      } else {
        const size = s * (phone ? 0.66 : 0.84);
        context.fillRect(x, y, size, size);
      }
    }
    context.globalAlpha = 1;
  }

  function tick(now) {
    frame = 0;
    if (stopped) return;
    if (dirty || (!paused && presence >= 0.01 && now - last >= FRAME_MS)) {
      if (!paused) clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      if (dirty) layout();
      dirty = false;
      paint();
    }
    // Idle when paused or out of view. Scrolling and resizing wake the loop.
    if (!paused && presence >= 0.01) schedule();
  }

  function schedule() {
    if (!frame && !stopped) frame = requestAnimationFrame(tick);
  }
  const wake = () => {
    dirty = true;
    schedule();
  };
  const onResize = () => {
    measure();
    schedule();
  };
  const onPointer = (event) => {
    if (event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
  };
  const onLeave = () => {
    pointerX = pointerY = -1000;
  };

  measure();
  schedule();
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  // Fonts and images below can change the page height after the first measurement.
  const observer = new ResizeObserver(onResize);
  observer.observe(document.body);

  if (logo) {
    sampleLogo(logo.currentSrc || logo.src)
      .then((result) => {
        if (stopped) return;
        pixels = result;
        wake();
      })
      .catch(() => {});
  }

  return {
    setPaused(value) {
      paused = value;
      wake();
    },
    destroy() {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (logo) logo.style.opacity = "";
    },
  };
}

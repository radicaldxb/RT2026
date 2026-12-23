/** Scroll positions (share of the scene track) for each scene, and where one scene hands over to the next. */
export const SCENE_COUNT = 6;
export const STOPS = [0, 0.21, 0.44, 0.68, 0.96, 1];

export const clamp = (value) => Math.min(1, Math.max(0, value));
export const ease = (value) => clamp(value) ** 2 * (3 - 2 * clamp(value));
export const mix = (from, to, amount) => from + (to - from) * amount;

/** `stageRatio` is the stage height divided by the scrollable track. */
export function sceneAt(progress, stageRatio) {
  return [0.105, 0.325, 0.565, 0.805, 1 + stageRatio * 0.46].filter((edge) => progress >= edge).length;
}

/** Resting place of an orbit word, as percentages of the stage. */
export function orbitPosition(index, drift = 0, phone = false) {
  const angle = (index * Math.PI * 2) / 6 - 0.28 + drift;
  return {
    left: `${(50 + Math.cos(angle) * (phone ? 30 : 34)).toFixed(2)}%`,
    top: `${(50 + Math.sin(angle) * (phone ? 35 : 36)).toFixed(2)}%`,
  };
}

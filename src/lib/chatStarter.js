export const CONTACT_STARTER = "I just want to get in touch";

/**
 * Text to place in the chat input when a visitor arrives from another page.
 * An explicit message wins; older portfolio and article links only carry a slug.
 */
export function starterMessage({ message, ref, source } = {}) {
  if (message) return message;
  if (!ref || ref === source) return "";
  const topic = ref.replace(/-/g, " ");
  if (source === "portfolio") return `I’d like to know more about the ${topic} project.`;
  if (source === "insights") return `I’ve just read your article “${topic}” and I’d like to discuss it.`;
  return "";
}

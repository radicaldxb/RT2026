/**
 * Editorial classification for case studies: relationship, project type and work delivered.
 * Filters use work delivered, so brand work for an AI company is not AI implementation.
 */

export const PROJECT_META = {
  "1001-women": {
    label: "Client work · Landing page",
    type: "Digital",
    delivered: ["Website"],
    services: ["digital"],
  },
  "microsoft-ai": {
    label: "Past project · Conversational registration",
    type: "AI and automation",
    delivered: ["Conversational registration"],
    services: ["ai", "digital"],
  },
  "bella-conversational-ai": {
    label: "Past client work · Brand",
    type: "Brand",
    delivered: ["Positioning and identity"],
    services: ["brand"],
  },
  "lenovo-campaigns": {
    label: "Past project · B2B campaigns",
    type: "Campaigns",
    delivered: ["Campaign creative", "Registration pages"],
    services: ["brand", "digital"],
  },
  "1001-inventions-games": {
    label: "Client work · Interactive installation",
    type: "Interactive",
    delivered: ["Interactive installation"],
    services: ["digital"],
  },
  "kfas-1001-inventions": {
    label: "Client work · Event web application",
    type: "Digital",
    delivered: ["Web application"],
    services: ["digital"],
  },
  "payment-partners": {
    label: "Client work · Brand",
    type: "Brand",
    delivered: ["Identity", "Guidelines", "Collateral"],
    services: ["brand"],
  },
  "ai-networks": {
    label: "Past client work · Brand",
    type: "Brand",
    delivered: ["Identity", "Brand guidelines"],
    services: ["brand"],
  },
  "simon-snelder": {
    label: "Client work · Brand and website",
    type: "Brand and digital",
    delivered: ["Identity", "Website"],
    services: ["brand", "digital"],
  },
  webinarlife: {
    label: "Digital platform",
    type: "Digital",
    delivered: ["Virtual event platform", "Event production"],
    services: ["digital"],
  },
  "austability-web": {
    label: "Past client work · Web",
    type: "Digital",
    delivered: ["Website"],
    services: ["digital"],
  },
  "austability-branding": {
    label: "Past client work · Brand",
    type: "Brand",
    delivered: ["Brand identity"],
    services: ["brand"],
  },
  "austability-video": {
    label: "Past client work · Film",
    type: "Film",
    delivered: ["Corporate video"],
    services: ["brand"],
  },
  "influence-my-world": {
    label: "Client work · Digital platform",
    type: "Digital",
    delivered: ["Platform design"],
    services: ["digital"],
  },
  "crypto-x": {
    label: "Client work · Brand",
    type: "Brand",
    delivered: ["Identity"],
    services: ["brand"],
  },
  akshaak: {
    label: "Client work · E-commerce",
    type: "Digital",
    delivered: ["Web and mobile marketplace"],
    services: ["digital"],
  },
  soundreaver: {
    label: "Client work · Brand",
    type: "Brand",
    delivered: ["Brand identity"],
    services: ["brand"],
  },
  flexxpay: {
    label: "Client work · Video",
    type: "Film",
    delivered: ["Animated video"],
    services: ["brand"],
  },
  "rt-agent": {
    label: "In-house · Live demonstration",
    type: "AI and automation",
    delivered: ["AI assistant"],
    services: ["ai"],
  },
  fluffyfriends: {
    label: "In-house · Completed experiment",
    type: "AI and automation",
    delivered: ["AI image generation workflow"],
    services: ["ai"],
  },
  kahulife: {
    label: "In-house · Concept",
    type: "Concept",
    delivered: ["Concept"],
    services: [],
  },
  "tommy-ellie": {
    label: "In-house · Exploration",
    type: "AI and automation",
    delivered: ["Generative art workflow"],
    services: ["ai"],
  },
  "animal-intelligence": {
    label: "In-house · Concept",
    type: "Concept",
    delivered: ["Concept"],
    services: [],
  },
};

export function projectLabel(slug) {
  return PROJECT_META[slug]?.label || "";
}

export const WORK_FILTERS = [
  { id: "all", label: "All" },
  { id: "brand", label: "Brand" },
  { id: "digital", label: "Digital" },
  { id: "ai", label: "AI implementation" },
];

export function matchesFilter(slug, filter) {
  if (filter === "all") return true;
  return (PROJECT_META[slug]?.services || []).includes(filter);
}

/** Optional formula breakdown, rendered in this order when populated. */
export const FORMULA_STORY = {
  fluffyfriends: {
    creative:
      "What if a pet owner could see their own dog or cat as the subject of a piece of art?",
    experience:
      "The owner chose a theme and supplied a familiar photo. The moment that mattered was recognising their pet in the finished portrait.",
    technology:
      "The workflow used n8n to coordinate image generation with Google Gemini, turning a photo and theme into a personalised portrait.",
    result:
      "A digital portrait studio where pet owners could create artwork featuring their own pets.",
  },
  "microsoft-ai": {
    creative:
      "Demonstrate conversational technology during registration for Microsoft’s developer workshops.",
    experience:
      "Developers signed up by entering their details in a conversation on the event page.",
    technology:
      "A chatbot collected the registration details through that conversation.",
    result: "A working registration experience, built with AI Networks.",
  },
  "bella-conversational-ai": {
    creative:
      "A positioning and identity that introduced an educational AI assistant to its audience, centred on a stylised owl character.",
    experience:
      "The identity was intended to make the assistant feel approachable and recognisable to students.",
    result: "A visual identity and brand footprint for the assistant.",
  },
  "rt-agent": {
    creative: "Let a prospect ask a question about Radical Thinking instead of searching every page.",
    experience: "The visitor starts in their own words and can ask to speak to a person.",
    technology:
      "The assistant answers from Radical Thinking’s published knowledge and can pass contact details on for a person to follow up.",
    result: "A live conversational entry point on radical-thinking.net/chat.",
  },
};

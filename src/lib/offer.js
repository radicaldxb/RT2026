/**
 * Shared public source for the proposition, services, ways of working and contact.
 */

export const LINKEDIN_URL = "https://www.linkedin.com/company/radicalthinking";

export const PROPOSITION =
  "Radical Thinking helps businesses clarify their brand, build digital experiences and test where AI can improve the way they work.";

export const FORMULA = {
  equation: "BI = C + Ex × T²",
  expanded: "Bold Ideas = Creative + Experience × Technology²",
  meaning:
    "Bold Ideas come from Creative thinking and Experience, amplified by Technology squared. The square expresses amplification. Technology may include AI, web platforms or interactive systems.",
};

export const SERVICES = [
  {
    id: "brand",
    symbol: "C",
    element: "Creative",
    color: "#1ACDEB",
    name: "Brand strategy & identity",
    shortName: "Brand strategy & identity",
    href: "/services/brand",
    question: "What we do has changed. Our brand still tells the old story.",
    title: ["Make your brand", "catch up."],
    body: "If your best sales conversation explains your business better than your website does, let’s capture what makes that conversation work.",
    takeaways: [
      { title: "Positioning", text: "A clear statement of who you help, what they need and why they should choose you." },
      { title: "Messaging", text: "A headline, a short pitch and a set of claims your team can support." },
      { title: "Visual identity", text: "A working identity system, guidelines and examples applied to your most important touchpoints." },
    ],
    start: "Bring your current pitch and a brief you recently won. We’ll look at which details helped the client decide.",
    proof: {
      label: "Related client work",
      href: "/work/payment-partners",
      title: "Payment Partners",
      text: "How a payments consultancy built a consistent identity for a highly regulated market.",
    },
    cta: "Discuss my brand",
    starter: "Our brand no longer reflects what we do.",
    chatRef: "service-brand",
  },
  {
    id: "digital",
    symbol: "Ex",
    element: "Experience",
    color: "#E18949",
    name: "Websites & digital experiences",
    shortName: "Digital experiences",
    href: "/services/digital",
    question: "People visit our site. Too few take the next step.",
    title: ["Make the next step", "obvious."],
    body: "Pick one thing a visitor should be able to do. We’ll design and test the route from their first question to that action.",
    takeaways: [
      { title: "Journey review", text: "A map of where people hesitate, including the pages, forms and handoffs involved." },
      { title: "Working prototype", text: "A mobile and desktop flow your team can try before committing to a build." },
      { title: "Build & measurement", text: "A responsive implementation and an event plan to track whether visitors finish the task." },
    ],
    start: "Bring a URL and the action you want more people to complete. We’ll walk through it together.",
    proof: {
      label: "Related client work",
      href: "/work/kfas-1001-inventions",
      title: "KFAS × 1001 Inventions",
      text: "How festival visitors could find an event and book a time slot from their phones.",
    },
    cta: "Discuss my website",
    starter: "People visit our site but rarely enquire.",
    chatRef: "service-digital",
  },
  {
    id: "ai",
    symbol: "T²",
    element: "Technology",
    color: "#6B17DA",
    name: "AI pilots & automation",
    shortName: "AI & automation",
    href: "/services/ai",
    question: "Our team keeps repeating the same work. Where could AI help?",
    title: ["Where does AI", "earn its place?"],
    body: "Take one recurring task. Test it with real examples and agree what good looks like before you invest in a rollout.",
    takeaways: [
      { title: "A baseline", text: "Document the current steps, time, rework and decisions that need a person." },
      { title: "A working pilot", text: "Run a small set of approved examples through a prototype with a clear review step." },
      { title: "A decision", text: "Compare quality, effort and cost against the original process. Decide what to keep, change or stop." },
    ],
    start: "Bring one repeated task and a sample of an output your team would approve. Leave confidential details out.",
    proof: {
      label: "Related in-house project",
      href: "/work/radical-studio",
      title: "Radical Studio",
      text: "How we’re testing AI for brand review.",
    },
    cta: "Discuss a pilot",
    starter: "I want to test AI on a recurring task.",
    chatRef: "service-ai",
  },
];

export const HOW_STEPS = [
  {
    title: "Agree on the problem",
    text: "You bring an example and the people closest to it. Together we write a short brief, choose a measure of success and agree the scope.",
  },
  {
    title: "Put an idea to the test",
    text: "We make the smallest useful version. Your team tries it with real scenarios and decides what needs to change.",
  },
  {
    title: "Decide what happens next",
    text: "Review the evidence together. Take the work in-house, ask us to build it out or stop if the case is weak.",
  },
];

export const WAYS_TO_WORK = [
  {
    id: "advisory",
    name: "Advisory",
    body: "Need a second opinion? Bring a question, a proposal or a decision. We’ll review the options and recommend a way forward. Your team can take it from there.",
    action: "Ask for advice",
    chatRef: "ways-advisory",
  },
  {
    id: "project",
    name: "Project",
    body: "Have a specific outcome in mind? We agree on the scope, responsibilities and handover, then work with you to deliver it.",
    action: "Share a project brief",
    chatRef: "ways-project",
  },
  {
    id: "partnership",
    name: "Partnership",
    body: "Need ongoing support? We agree on priorities, decide how often to meet and review what’s working as your needs change.",
    action: "Discuss ongoing support",
    chatRef: "ways-partnership",
  },
];

export const WORK_FAQS = [
  {
    q: "Can you work from our existing brief?",
    a: "Yes. Share the work you’ve done and tell us which part you need help with.",
  },
  {
    q: "Can we hire you for branding alone?",
    a: "Yes. We can focus on positioning or identity and leave implementation with your team.",
  },
  {
    q: "Do we need AI?",
    a: "That depends on the task. Sometimes simplifying a process is enough. If AI looks useful, we can test it on one task first.",
  },
  {
    q: "How long will it take and what will it cost?",
    a: "We’ll discuss the work, who’s involved and what needs to be delivered, then agree on timing and fees with you before work begins.",
  },
];

/** `message` is placed in the chat input for the visitor to edit. It is never sent for them. */
export function chatHref(ref, source, message) {
  const params = [["ref", ref], ["source", source], ["message", message]]
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
  return `/chat?${params.join("&")}`;
}

export function serviceChatHref(service, source = "services") {
  return chatHref(service.chatRef, source, service.starter);
}

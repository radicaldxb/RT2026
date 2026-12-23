/**
 * Shared public source for the proposition, services, ways of working and contact.
 * Proposed service commitments are for founder review before release.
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

export const FORMULA_ELEMENTS = [
  {
    key: "creative",
    symbol: "C",
    label: "Creative",
    color: "#1ACDEB",
    question: "What idea is worth pursuing?",
    shows: "A specific concept or positioning decision",
  },
  {
    key: "experience",
    symbol: "Ex",
    label: "Experience",
    color: "#E18949",
    question: "What should someone feel or be able to do?",
    shows: "A customer action, interaction or change in perception",
  },
  {
    key: "technology",
    symbol: "T²",
    label: "Technology",
    color: "#6B17DA",
    question: "What makes the idea and experience possible or extends their reach?",
    shows: "The mechanism and what it enabled. AI is one example.",
  },
  {
    key: "bold",
    symbol: "BI",
    label: "Bold Ideas",
    color: "#0a0a0a",
    question: "What did those choices produce together?",
    shows: "The resulting product, service or experience",
  },
];

export const SERVICES = [
  {
    id: "brand",
    symbol: "C",
    element: "Creative",
    color: "#1ACDEB",
    name: "Brand strategy and identity",
    shortName: "Brand strategy & identity",
    href: "/services#brand",
    question: "People still think we do what we did five years ago.",
    body: "We work with your leadership team to agree who the business is for, what makes it different and how to explain it. We translate that into a message and identity your team can use across sales materials, campaigns and the website.",
    deliverable: "Positioning statement",
    outputs: ["Positioning statement", "Messaging hierarchy", "Identity system", "Usage guide"],
    clientProvides: "Access to your leadership team, your current materials and what you know about your customers.",
    receives: "A positioning statement, messaging hierarchy, identity system and usage guide your team can apply.",
    ends: "The work ends with the agreed message and identity, ready for your team or for us to carry into sales materials, campaigns and the website.",
    proof: [
      { href: "/work/austability-branding", label: "Austability branding", note: "Past client work · Brand" },
      {
        href: "/work/bella-conversational-ai",
        label: "Bella",
        note: "Past client work · Positioning and identity for an educational AI assistant",
      },
    ],
    connection: {
      text: "The Austability identity carried into its website. See how the brand work continued into the digital experience.",
      links: [{ href: "/work/austability-web", label: "Austability web" }],
    },
    cta: "Discuss our positioning",
    chatRef: "service-brand",
  },
  {
    id: "digital",
    symbol: "Ex",
    element: "Experience",
    color: "#E18949",
    name: "Websites and digital experiences",
    shortName: "Digital experiences",
    href: "/services#digital",
    question: "Customers understand our offer, but getting started is difficult.",
    body: "We trace the steps a customer takes, identify where the experience breaks down, and design and build a clearer route from first visit to enquiry, registration or purchase.",
    deliverable: "Website or digital platform",
    outputs: ["Journey map", "Working prototype", "Website or digital platform", "Measurement plan"],
    clientProvides: "Your current website or product, what customers need to do, and access to the people who handle enquiries or registrations.",
    receives: "A journey map, a working prototype, the website or digital platform, and a measurement plan.",
    ends: "The work ends with the agreed website or digital experience handed over, with a plan for measuring how people use it.",
    proof: [
      { href: "/work/austability-web", label: "Austability web", note: "Past client work · Web" },
      { href: "/work/webinarlife", label: "WebinarLife", note: "Digital platform" },
    ],
    relatedStory: {
      text: "Austability is one client story across identity, website and film.",
      links: [
        { href: "/work/austability-branding", label: "Identity" },
        { href: "/work/austability-web", label: "Website" },
        { href: "/work/austability-video", label: "Film" },
      ],
    },
    connection: {
      text: "For Microsoft workshop registration, signing up through a conversation changed the steps a participant took. Participants entered their details in a conversation on the event page.",
      links: [{ href: "/work/microsoft-ai", label: "Microsoft workshop registration" }],
    },
    cta: "Review our customer journey",
    chatRef: "service-digital",
  },
  {
    id: "ai",
    symbol: "T²",
    element: "Technology",
    color: "#6B17DA",
    name: "AI pilots and workflow automation",
    shortName: "AI & automation",
    href: "/services#ai",
    question: "We have AI tools. Which task should we tackle first?",
    body: "We choose one repetitive task, map how it works today and build a small pilot. Together we compare the result with the existing process and decide whether to expand, revise or stop.",
    deliverable: "AI pilot",
    outputs: [
      "Workflow map",
      "Pilot",
      "Human review points",
      "A decision based on time, cost and quality",
    ],
    clientProvides: "One repetitive task to examine, how it works today, and the people who do or review that work.",
    receives: "A workflow map, a small pilot, agreed human review points, and a decision based on time, cost and quality.",
    ends: "The pilot ends with that decision. The scope of any production integration is defined separately before it is promised.",
    proof: [
      { href: "/work/rt-agent", label: "RT Agent", note: "In-house · Live demonstration" },
      {
        href: "/work/microsoft-ai",
        label: "Microsoft workshop registration",
        note: "Past project · Conversational registration",
      },
      {
        href: "/work/fluffyfriends",
        label: "FluffyFriends",
        note: "In-house · Completed experiment",
      },
    ],
    connection: {
      text: "Before discussing any AI tool, we define the action the customer or colleague needs to take and where a person reviews the result.",
      links: [{ href: "/how-we-work", label: "How we work" }],
    },
    cta: "Explore one AI use case",
    chatRef: "service-ai",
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

export const WAYS_SUMMARY =
  "You can ask for advice, commission a project or choose ongoing support. Each choice works on its own and is available across all three services.";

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

export function chatHref(ref, source) {
  return `/chat?ref=${encodeURIComponent(ref)}&source=${encodeURIComponent(source)}`;
}

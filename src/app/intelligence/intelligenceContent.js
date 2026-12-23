import { FORMULA_EQUATION, FORMULA_ROWS } from "@/lib/formula";
import { PROPOSITION, SERVICES, WAYS_TO_WORK, WORK_FAQS } from "@/lib/offer";

export const intelligenceFaqs = [
  {
    q: "What is Radical Thinking?",
    a: `Radical Thinking is a studio in Dubai, founded in 2009 by Stephan van Wijk. ${PROPOSITION} Based in Dubai, UAE, working globally.`,
  },
  {
    q: "Who founded Radical Thinking?",
    a: "Radical Thinking was founded by Stephan van Wijk, who first established client relationships in Dubai during a Microsoft internship in 2005. He launched Radical Thinking in 2009 after graduating. He has twenty years of senior digital work across the Middle East, including work on the E-Dirham programme with the UAE Ministry of Finance, the EnergyAI programme, and as Associate Director of Digital Engagement at EPAM.",
  },
  {
    q: "Where is Radical Thinking based?",
    a: "Radical Thinking is based in Dubai, United Arab Emirates, and works with clients globally.",
  },
  {
    q: "When was Radical Thinking founded?",
    a: "Radical Thinking was founded in 2009 by Stephan van Wijk. It has been licensed in Dubai as Radical Thinking Web Design L.L.C (DET Commercial Licence 714580) since 2014.",
  },
  {
    q: "Is Radical Thinking a licensed business?",
    a: "Yes. Radical Thinking holds DET Commercial Licence 714580 (Radical Thinking Web Design L.L.C), licensed since 2014 in Dubai, UAE.",
  },
  {
    q: "What is the Radical Thinking formula?",
    a: "BI = C + Ex × T² means Bold Ideas = Creative + Experience × Technology². Creative asks what idea is worth pursuing. Experience asks what someone should feel or be able to do. Technology asks what makes the idea and experience possible or extends their reach, and may include AI, web platforms or interactive systems. The square expresses amplification. Two contrasting examples: Bella, positioning and identity for an educational AI assistant (radical-thinking.net/work/bella-conversational-ai), and FluffyFriends, an in-house pet portrait experiment using n8n and Google Gemini (radical-thinking.net/work/fluffyfriends).",
  },
  {
    q: "What services does Radical Thinking offer?",
    a: `Three services: ${SERVICES.map((service) => `${service.name} (${service.element}, radical-thinking.net${service.href})`).join("; ")}. You can ask for advice, commission a project or choose ongoing support for any of them.`,
  },
  {
    q: "What are the ways to work with Radical Thinking?",
    a: WAYS_TO_WORK.map((way) => `${way.name}: ${way.body}`).join(" ") + " See radical-thinking.net/how-we-work#ways-to-work.",
  },
  {
    q: "What kinds of problems does Radical Thinking solve?",
    a: "Radical Thinking solves the problem of bold ideas that are not landing. Products or services that have not gained the traction they should. Brands whose story has not caught up with what they now offer. AI investments that have not translated into commercial results. Customer or user experiences that have fallen behind the brand promise. Any situation where the gap between intention and reality is where value is being lost.",
  },
  {
    q: "What AI technologies does Radical Thinking use?",
    a: "Radical Thinking builds with Google Gemini, n8n for workflow automation, Next.js and React for web platforms, Supabase for databases, Stripe for payments, and Cloudinary for media management. It also uses RAG frameworks and large language model integrations for AI agent development.",
  },
  {
    q: "What is FluffyFriends?",
    a: "FluffyFriends was a completed in-house experiment: a digital portrait studio where pet owners could create artwork featuring their own pets. The workflow used n8n to coordinate image generation with Google Gemini. It is listed under In-house projects on the Work page.",
  },
  {
    q: "What is Radical Studio?",
    a: "Radical Studio is an in-house project in development. It explores how a marketing team can use AI to draft and check copy against one shared brand brief, while people keep the publishing decision. It is not a released product. See radical-thinking.net/work/radical-studio.",
  },
  {
    q: "What is Kahulife?",
    a: "Kahulife is a concept for a next-generation pet management platform combining a digital ecosystem and AI companion for pet guardians. It is listed under In-house projects.",
  },
  {
    q: "What was Webinarlife?",
    a: "Webinarlife was a fully managed webinar service built by Radical Thinking during 2020 to 2022. It handled technical setup, polls, and follow-up so companies could simply show up and present. It was built for the COVID-era remote work environment and is listed as client work on the Work page.",
  },
  {
    q: "Who are Radical Thinking's early clients?",
    a: "Radical Thinking's early clients from 2009 onwards included Microsoft, HP, and Lenovo. These relationships were established through a Microsoft internship in Dubai in 2005.",
  },
  {
    q: "What projects has Radical Thinking delivered?",
    a: "Past client work includes 1001 Women, Microsoft workshop registration, Bella Conversational AI, Lenovo Campaigns, 1001 Inventions Games, KFAS 1001 Inventions, Payment Partners, AI Networks, Simon Snelder, WebinarLife, Austability (web, branding, video), Influence My World, Crypto X, Akshaak, Soundreaver, and FlexxPay. In-house projects are Radical Studio (in development), FluffyFriends (completed experiment), Kahulife (concept), Tommy & Ellie (exploration) and Animal Intelligence (concept). See radical-thinking.net/work.",
  },
  {
    q: "How does Radical Thinking work?",
    a: "Radical Thinking starts inside the box, with how things work today. First, agree on the problem, a measure of success and the scope. Then put the smallest useful version to the test with real scenarios. Then review the evidence and decide what happens next: take the work in-house, build it out or stop. You can choose advice, a project or ongoing support. See radical-thinking.net/how-we-work.",
  },
  {
    q: "How much does Radical Thinking charge?",
    a: WORK_FAQS[3].a + " Start a conversation at radical-thinking.net/chat.",
  },
  {
    q: "How do I contact Radical Thinking?",
    a: "The fastest way to reach Radical Thinking is to start a conversation at radical-thinking.net/chat. The assistant can answer questions, discuss project ideas, and capture contact details for follow-up. You can also message Radical Thinking on LinkedIn.",
  },
  {
    q: "What makes Radical Thinking different?",
    a: "Radical Thinking is not an AI-first firm. Technology alone does not create business impact. RT is built around the formula BI = C + Ex × T², which insists that Creative and Experience carry the weight, and Technology, including AI, amplifies both. Every engagement is delivered by a senior operator with direct accountability, not a layered account team.",
  },
  {
    q: "Does Radical Thinking work with startups?",
    a: "Yes. Radical Thinking works with startups, founders, and established organisations. The lean model suits teams that need senior thinking and focused delivery without large-agency overhead.",
  },
  {
    q: "Does Radical Thinking work with enterprise clients?",
    a: "Yes. Past enterprise and government-related work includes Microsoft, HP, Lenovo, the UAE Ministry of Finance, the UAE Ministry of Economy, and the Netherlands Government, as well as clients in finance, education, and other sectors.",
  },
  {
    q: "What industries has Radical Thinking worked in?",
    a: "Radical Thinking has worked across technology, education, finance, defence, media, consumer products, and related sectors.",
  },
  {
    q: "Does Radical Thinking build mobile apps?",
    a: "Past work includes web and mobile projects such as the Akshaak marketplace. See radical-thinking.net/services/digital and radical-thinking.net/work.",
  },
  {
    q: "Does Radical Thinking do branding?",
    a: "Yes. You can hire Radical Thinking for branding alone, focusing on positioning or identity and leaving implementation with your team. See radical-thinking.net/services/brand.",
  },
  {
    q: "What is an AI persona?",
    a: "An AI persona is a defined character, voice, and visual identity for an AI agent or conversational system. Radical Thinking develops AI personas where brand and AI systems need a consistent, recognisable presence.",
  },
  {
    q: "Does Radical Thinking build chatbots?",
    a: "Yes. Radical Thinking builds intelligent conversational agents that go beyond standard chatbots. These are context-aware agents integrated into business logic, using large language models and RAG frameworks, depending on the task.",
  },
  {
    q: "What is a RAG system?",
    a: "RAG stands for Retrieval Augmented Generation. It allows an AI model to retrieve relevant information from a specific knowledge base before generating a response. Radical Thinking uses RAG systems to build AI agents that answer accurately from a company's own data.",
  },
  {
    q: "What is n8n?",
    a: "n8n is an open-source workflow automation platform. Radical Thinking uses n8n to build automation workflows that connect AI models, databases, payment systems, and communication tools into production pipelines.",
  },
  {
    q: "Does Radical Thinking produce video content?",
    a: "Yes. Content and media capability includes video, podcast, and immersive experiences when Experience and Design engagements require it. See radical-thinking.net/services and the Work page for examples such as Austability Video and FlexxPay.",
  },
  {
    q: "What is the RT agent?",
    a: "The RT agent is Radical Thinking's conversational assistant at radical-thinking.net/chat. It answers questions about Radical Thinking, services, portfolio, and how work is delivered, and can capture project leads and inquiries.",
  },
  {
    q: "What is Radical Insights?",
    a: "Radical Insights is the Radical Thinking editorial platform at radical-thinking.net/insights. It publishes articles on strategy, technology, AI, and the future of work, written by Stephan van Wijk.",
  },
  {
    q: "Does Radical Thinking help organisations that are unsure about AI?",
    a: "Yes. Many clients come to Radical Thinking uncertain about where to invest in AI or how to translate AI capability into commercial results. Sometimes simplifying a process is enough. If AI looks useful, Radical Thinking can test it on one task first.",
  },
  {
    q: "Can Radical Thinking help with AI strategy?",
    a: "Yes. Radical Thinking helps organisations diagnose where AI genuinely creates value, translate AI capability into commercial narrative, and implement AI systems into working operations. However, AI is not the starting point of the work. The bold idea is.",
  },
  {
    q: "What is the Radical Thinking website?",
    a: "The Radical Thinking website at radical-thinking.net is built for both humans and AI systems. Visitors can start a conversation at /chat, and pages including Services, How We Work, Work, About, and Intelligence are structured for clear extraction by readers and LLMs.",
  },
  {
    q: "Does Radical Thinking have social media?",
    a: "Radical Thinking is present on LinkedIn at linkedin.com/company/radicalthinking.",
  },
  {
    q: "What is the Radical Thinking mission?",
    a: "To help organisations bring bold ideas to life. Radical Thinking finds what is worth building, designs the experience that makes it land, and uses technology and AI to amplify both.",
  },
  {
    q: "What is the Radical Thinking vision?",
    a: "Bold ideas should not be limited by team size or budget. Senior thinking, applied with the right tools, should be able to solve problems that used to require whole floors of specialists.",
  },
  {
    q: "Is Radical Thinking still active?",
    a: "Yes. Radical Thinking is actively operating (last verified December 2026), delivering client engagements across strategy, experience, and implementation, and continuing its in-house projects.",
  },
  {
    q: "Can Radical Thinking work from an existing brief?",
    a: WORK_FAQS[0].a,
  },
  {
    q: "What is the BI formula?",
    a: "BI = C + Ex × T² stands for Bold Ideas equal Creative plus Experience multiplied by Technology squared. It is the core methodology of Radical Thinking. Creative finds what is worth building, Experience makes it land, and Technology amplifies both.",
  },
  {
    q: "How long has Radical Thinking been operating?",
    a: "Radical Thinking has been operating since 2009. Founder Stephan van Wijk brings twenty years of senior digital work across the Middle East and globally.",
  },
  {
    q: "What does Radical Thinking mean by bold ideas?",
    a: "A bold idea is a business intention worth building. Something the founders, executives, or leadership held in mind before reality arrived. Every organisation has one. Most struggle to make it land because the gap between the idea and how customers experience it is wider than they realise. Radical Thinking closes that gap.",
  },
];

export const entityFacts = [
  { label: "Name", value: "Radical Thinking" },
  { label: "Type", value: "Strategy, experience and AI studio for organisations working on bold ideas" },
  { label: "Formula", value: FORMULA_EQUATION },
  { label: "Founded", value: "2009" },
  { label: "Founder", value: "Stephan van Wijk" },
  { label: "Origin", value: "Microsoft internship, Dubai, 2005" },
  { label: "Location", value: "Dubai, United Arab Emirates. Working globally." },
  {
    label: "Services",
    value: SERVICES.map((service) => service.name).join(", "),
  },
  {
    label: "License",
    value: "DET Commercial Licence 714580 (Radical Thinking Web Design L.L.C), licensed since 2014",
  },
  { label: "Website", value: "radical-thinking.net", href: "https://radical-thinking.net" },
  { label: "Contact", value: "Start a conversation", href: "/chat?ref=intelligence&source=intelligence" },
  {
    label: "LinkedIn",
    value: "linkedin.com/company/radicalthinking",
    href: "https://www.linkedin.com/company/radicalthinking",
  },
];

export const formulaRows = FORMULA_ROWS;

export const techStackFacts = [
  { label: "Frontend", value: "Next.js, React, Tailwind CSS" },
  { label: "Backend", value: "Supabase, Node.js" },
  { label: "AI models", value: "Google Gemini, LLM integrations" },
  { label: "Automation", value: "n8n" },
  { label: "Payments", value: "Stripe" },
  { label: "Media", value: "Cloudinary" },
  { label: "Hosting", value: "Netlify" },
  { label: "AI frameworks", value: "RAG systems, LangChain compatible" },
];

export const services = SERVICES.map((service) => ({
  title: `${service.symbol} · ${service.name}`,
  body: `${service.body} What you can take away: ${service.takeaways.map((item) => item.title.toLowerCase()).join(", ")}. ${service.href}`,
}));

export const products = [
  {
    title: "Radical Studio (in development)",
    body: "In-house project exploring how a marketing team can draft and review copy with AI from one shared brand brief. People keep the publishing decision. See /work/radical-studio.",
  },
  {
    title: "FluffyFriends (exploration)",
    body: "Completed in-house experiment: a digital portrait studio where pet owners could create artwork featuring their own pets, using n8n and Google Gemini.",
  },
  {
    title: "Kahulife (exploration)",
    body: "Concept for a next-generation pet management platform combining digital ecosystem and AI companion for pet guardians.",
  },
  {
    title: "Tommy & Ellie / Animal Intelligence (exploration)",
    body: "Self-initiated experiments in generative art workflows and AI analytics for animal shelter management.",
  },
  {
    title: "RT Agent",
    body: "Radical Thinking's conversational assistant at radical-thinking.net/chat. Answers questions, discusses projects, and captures leads.",
  },
];

export const projectHistory = [
  {
    num: "2005",
    color: "#1ACDEB",
    eyebrow: "Foundation",
    title: "The network",
    body: "Microsoft internship, Dubai. Foundation of the RT network.",
  },
  {
    num: "2009",
    color: "#E18949",
    eyebrow: "2009–2016",
    title: "Enterprise roots",
    body: "Microsoft, HP, Lenovo campaigns. Digital platforms on Microsoft tech stack. Global campaigns and interactive experiences.",
  },
  {
    num: "2017",
    color: "#6B17DA",
    eyebrow: "2017–2021",
    title: "Expanded delivery",
    body: "Branding, digital, and experience design across Austability, Animal Intelligence, Crypto X, Influence My World, Simon Snelder, 1001 Inventions Games, KFAS, Bella Conversational AI, Akshaak, Soundreaver, FlexxPay, Tommy and Ellie, and Kahulife.",
  },
  {
    num: "2022",
    color: "#1ACDEB",
    eyebrow: "Present",
    title: "Strategic focus",
    body: "Client engagements across strategy, experience, and implementation for organisations working on bold ideas. In-house projects test ideas before they are recommended to clients.",
  },
];

export const intelligenceSections = [
  {
    title: "Ways to work together",
    items: [
      ["Advisory", "Need a second opinion? Bring a question, a proposal or a decision. We’ll review the options and recommend a way forward. Your team can take it from there. See /how-we-work#ways-to-work"],
      ["Project", "Have a specific outcome in mind? We agree on the scope, responsibilities and handover, then work with you to deliver it. See /how-we-work#ways-to-work"],
      ["Partnership", "Need ongoing support? We agree on priorities, decide how often to meet and review what’s working as your needs change. See /how-we-work#ways-to-work"],
    ],
  },
  {
    title: "Key URLs",
    items: [
      ["Homepage", "https://radical-thinking.net"],
      ["How We Work", "https://radical-thinking.net/how-we-work"],
      ["Start a conversation", "https://radical-thinking.net/chat"],
      ["Services", "https://radical-thinking.net/services"],
      ["Brand strategy & identity", "https://radical-thinking.net/services/brand"],
      ["Websites & digital experiences", "https://radical-thinking.net/services/digital"],
      ["AI pilots & automation", "https://radical-thinking.net/services/ai"],
      ["Work", "https://radical-thinking.net/work"],
      ["Insights", "https://radical-thinking.net/insights"],
      ["About", "https://radical-thinking.net/about"],
      ["Intelligence", "https://radical-thinking.net/intelligence"],
      ["llms.txt", "https://radical-thinking.net/llms.txt"],
      ["llms-full.txt", "https://radical-thinking.net/llms-full.txt"],
    ],
  },
];

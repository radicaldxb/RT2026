const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

const CHITCHAT_RE =
  /^(hello|hi|hey|yes|no|ok|okay|sure|thanks|thank you|yep|nope|correct|fine|good|great|cool|maybe|please|absolutely|definitely)\.?$/i;

const NAME_LABEL_RE =
  /(?:my name is|i am|i'm|im|this is|it's|its|call me|name's|name is)\s+([A-Za-z][A-Za-z' -]{0,48}[A-Za-z])/i;

const SIMPLE_NAME_RE = /^[A-Za-z][a-z]+(?:\s+[A-Za-z][a-z'-]+){0,2}$/;

/** Opening chips / UI answers that must never be treated as a person name. */
const NOT_A_NAME_RE =
  /^(bold idea|current business|i have a bold idea|i have a business problem|get in touch|book an appointment|book a call|book a meeting|looking for help|i need help with my business|help with my business|tell me about|tell me about radical thinking|show me your work|radical thinking|all good|looks good|sounds good|go ahead|send summary|go deeper)\.?$/i;

/** Strip server-injected system notes from a stored user message. */
export function stripSystemNote(content) {
  if (typeof content !== "string") return "";
  const trimmed = content.trim();
  if (!trimmed.startsWith("[System note:")) return trimmed;

  // Prefer an explicit closer so notes can contain "]" placeholders safely.
  const explicitClosers = ["[/System note]\n\n", "[/System note]\r\n\r\n", "[/System note]"];
  for (const closer of explicitClosers) {
    const idx = trimmed.indexOf(closer);
    if (idx !== -1) {
      return trimmed.slice(idx + closer.length).trim();
    }
  }

  // Notes may contain brackets (e.g. "Hi [Name]"). Prefer the last "]\\n\\n"
  // so placeholder lines inside the note do not truncate early.
  const separators = ["]\n\n", "]\r\n\r\n"];
  for (const separator of separators) {
    const idx = trimmed.lastIndexOf(separator);
    if (idx !== -1) {
      return trimmed.slice(idx + separator.length).trim();
    }
  }

  const fallback = trimmed.match(/^\[System note:[\s\S]*\]\s+([\s\S]+)$/i);
  return fallback ? fallback[1].trim() : trimmed;
}

/** Actual visitor text only — never assistant content or system notes. */
export function visitorMessages(messages) {
  return messages
    .filter((m) => m.role === "user")
    .map((m) => stripSystemNote(m.content))
    .filter((text) => text.length > 0);
}

function titleCaseName(raw) {
  return raw
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function isPlausiblePersonName(name) {
  if (!name || typeof name !== "string") return false;
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 50) return false;
  if (NOT_A_NAME_RE.test(trimmed)) return false;
  if (/bold idea|business problem|get in touch|current business|looking for help|radical thinking/i.test(trimmed)) {
    return false;
  }
  if (EMAIL_RE.test(trimmed)) return false;
  if (CHITCHAT_RE.test(trimmed)) return false;
  if (/\d/.test(trimmed)) return false;
  if (/[?!@#$%^&*(){}[\]|\\/<>,]/.test(trimmed)) return false;
  return SIMPLE_NAME_RE.test(trimmed);
}

function looksLikeBareName(text) {
  return isPlausiblePersonName(text);
}

export function extractCapturedContact(messages) {
  const visitor = visitorMessages(messages);
  const combined = visitor.join("\n");
  const emailMatch = combined.match(EMAIL_RE);

  let name = null;
  for (const text of [...visitor].reverse()) {
    const labelMatch = text.match(NAME_LABEL_RE);
    if (labelMatch) {
      const candidate = titleCaseName(labelMatch[1]);
      if (isPlausiblePersonName(candidate)) {
        name = candidate;
        break;
      }
      continue;
    }
    if (looksLikeBareName(text)) {
      name = titleCaseName(text);
      break;
    }
  }

  return {
    email: emailMatch ? emailMatch[0] : null,
    name,
  };
}

const COMPANY_PATTERNS = [
  // "company is Acme", "company name: Acme Labs", "our company is called Acme"
  /\bcompany(?:\s+name)?\s*(?:is|:)\s*(?:called\s+|named\s+)?([A-Za-z0-9][A-Za-z0-9&.'-]*(?:\s+[A-Za-z0-9&][A-Za-z0-9&.'-]*){0,3})/i,
  // "I work at Acme", "We are Acme Labs": only a capitalised name, so "we are the same brand" is ignored
  /\b(?:[Ii] work (?:at|for)|[Ww]e are|[Ww]e're)\s+([A-Z0-9][A-Za-z0-9&.'-]*(?:\s+[A-Z0-9&][A-Za-z0-9&.'-]*){0,3})/,
];

export function extractCompany(messages) {
  for (const text of [...visitorMessages(messages)].reverse()) {
    for (const pattern of COMPANY_PATTERNS) {
      const match = text.match(pattern);
      if (match) return match[1].trim().replace(/[.,]+$/, "");
    }
  }
  return null;
}

export function extractRoleInterest(messages) {
  for (const text of [...visitorMessages(messages)].reverse()) {
    if (/looking for help/i.test(text)) continue;
    if (/bold idea|current business/i.test(text)) continue;

    const patterns = [
      /(?:role|position|job)(?:\s+i(?:'m| am)\s+looking for)?\s*(?:is\s+)?(?:a\s+)?([A-Za-z][A-Za-z0-9 /,&-]{2,80})/i,
      /(?:interested in|looking for a)\s+(?:a\s+)?([A-Za-z][A-Za-z0-9 /,&-]{2,80})/i,
      /(?:i(?:'m| am) a)\s+([A-Za-z][A-Za-z0-9 /,&-]{2,80})/i,
      /(?:work as|want to be)\s+(?:a\s+)?([A-Za-z][A-Za-z0-9 /,&-]{2,80})/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (!match) continue;
      const value = match[1].trim();
      if (/^(help|work|something|a job|employment)\b/i.test(value)) continue;
      return value;
    }
  }
  return null;
}

function userText(messages) {
  return visitorMessages(messages).join("\n").toLowerCase();
}

function hasAny(text, patterns) {
  return patterns.some((p) => text.includes(p));
}

const SCORE_KEYS = [
  "problemClarity",
  "businessLegitimacy",
  "decisionAuthority",
  "budgetSignal",
  "intentSignal",
];

/**
 * Score a short visitor reply against what the bot just asked.
 * One-word answers like "50K" or "correct" only make sense in context.
 */
export function scoreWithContext(visitorMessage, precedingBotMessage) {
  if (!visitorMessage || !precedingBotMessage) return {};

  const v = visitorMessage.trim().toLowerCase();
  if (!v) return {};

  const partial = {};

  if (/budget|cost|invest|spend/i.test(precedingBotMessage)) {
    if (/\d/.test(v)) partial.budgetSignal = 2;
    else if (/flexible|open|tbd/i.test(v)) partial.budgetSignal = 1;
  }

  if (/does that|sound right|look right|correct\?/i.test(precedingBotMessage)) {
    if (/correct|yes|right|good|perfect|yep/i.test(v)) partial.intentSignal = 2;
  }

  if (
    /who is this for|who are you building|who is it for|who(?:'s| is) it for/i.test(
      precedingBotMessage
    )
  ) {
    if (v.length > 2) partial.businessLegitimacy = 2;
  }

  return partial;
}

function applyContextScores(score, messages) {
  let precedingBot = null;

  for (const msg of messages) {
    if (msg.role === "assistant") {
      precedingBot = typeof msg.content === "string" ? msg.content : "";
      continue;
    }
    if (msg.role !== "user" || !precedingBot) continue;

    const visitorText = stripSystemNote(msg.content);
    const contextual = scoreWithContext(visitorText, precedingBot);
    for (const key of SCORE_KEYS) {
      const value = contextual[key];
      if (typeof value === "number" && value > score[key]) {
        score[key] = value;
      }
    }
  }
}

export function scoreConversation(messages) {
  const score = {
    problemClarity: 0,
    businessLegitimacy: 0,
    decisionAuthority: 0,
    budgetSignal: 0,
    intentSignal: 0,
  };

  const text = userText(messages);
  if (!text.trim()) {
    return { total: 0, breakdown: score };
  }

  if (hasAny(text, ["revenue", "customers", "users", "conversion", "churn", "pipeline"])) {
    score.problemClarity = 3;
  } else if (hasAny(text, ["problem", "issue", "struggling", "broken", "not working", "failing"])) {
    score.problemClarity = 2;
  } else if (hasAny(text, ["ai", "website", "automation", "chatbot", "platform"])) {
    score.problemClarity = 1;
  }

  if (hasAny(text, ["we run", "our company", "our business", "my team", "employees", "clients"])) {
    score.businessLegitimacy = 3;
  } else if (hasAny(text, ["company", "business", "startup", "agency", "brand"])) {
    score.businessLegitimacy = 2;
  } else if (hasAny(text, ["project", "idea", "product"])) {
    score.businessLegitimacy = 1;
  }

  if (hasAny(text, ["i decide", "decision maker", "founder", "ceo", "owner", "i run"])) {
    score.decisionAuthority = 2;
  } else if (hasAny(text, ["my boss", "team needs", "we need approval", "stakeholder"])) {
    score.decisionAuthority = 1;
  }

  if (hasAny(text, ["budget", "£", "$", "aed", "invest", "spend", "paid", "quote"])) {
    score.budgetSignal = 2;
  } else if (hasAny(text, ["afford", "cost", "pricing", "funds"])) {
    score.budgetSignal = 1;
  }

  if (hasAny(text, ["asap", "urgent", "this month", "ready to start", "need help now"])) {
    score.intentSignal = 2;
  } else if (hasAny(text, ["interested", "exploring", "looking for", "want to"])) {
    score.intentSignal = 1;
  }

  // Context-aware one-word answers (budget "50K", "correct", audience replies)
  applyContextScores(score, messages);

  const total = SCORE_KEYS.reduce((sum, key) => sum + score[key], 0);
  return { total, breakdown: score };
}

/**
 * Confirmed wrap-up + email + problem description is enough intent for warm lead.
 * Keyword matches cannot pull the score below 5 in that case.
 */
export function applyConfirmedIntentFloor(score, { wrap_up_confirmed, email, problem_summary }) {
  if (!score || typeof score !== "object") return score;
  if (wrap_up_confirmed && email && problem_summary && score.total < 5) {
    score.total = 5;
    score.breakdown = {
      ...score.breakdown,
      confirmedIntentFloor: 5,
    };
  }
  return score;
}

export function categoryFromExit(exitType) {
  if (exitType === "vendor") return "vendor";
  if (exitType === "jobseeker") return "jobseeker";
  if (exitType === "injection") return "spam";
  return "unknown";
}

export function categoryFromScore(total, exitType) {
  if (exitType) return categoryFromExit(exitType);
  if (total >= 9) return "prospect";
  if (total >= 5) return "warm";
  return "unknown";
}

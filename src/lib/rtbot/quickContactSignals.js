/** Phrases that mean "I want to reach a person" → Flow 5 (quick contact). Shared by server and chat UI. */
const QUICK_CONTACT_PATTERNS = [
  /\bget(?:ting)?\s+in\s+touch\b/,
  /\breach(?:ing)?\s+out\b/,
  /\b(?:contact(?:ing)?|reach(?:ing)?)\s+(?:you|someone|somebody|stephan|the team|your team)\b/,
  /\b(?:speak|talk|chat)(?:ing)?\s+(?:to|with)\s+(?:someone|somebody|a human|a person|stephan|the team|your team)\b/,
  /\bwho\s+(?:do|should|can)\s+i\s+(?:speak|talk)\s+to\b/,
  /\b(?:book|schedule|make|set up|arrange)(?:ing)?\s+(?:a|an)\s+(?:call|meeting|appointment)\b/,
];

export function isQuickContactText(message) {
  if (!message || typeof message !== "string") return false;
  const lower = message.toLowerCase();
  return QUICK_CONTACT_PATTERNS.some((re) => re.test(lower));
}

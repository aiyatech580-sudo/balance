export const CRISIS_KEYWORDS = [
  'hurt myself', 'end it', 'want to die', 'kill myself',
  'suicide', 'self harm', 'cut myself',
]

export const CRISIS_RESPONSE =
  "I hear you, and I'm really glad you told me. Please talk to someone you trust right now.\nYou can also reach a free crisis line — text HOME to 741741 (US) or visit findahelpline.com.\nYou matter. 💙"

export function isCrisisMessage(text: string): boolean {
  const lower = text.toLowerCase()
  // Use word boundaries to reduce false positives (e.g. "end it early" is not necessarily a crisis)
  // Build regex pattern: \b(phrase1|phrase2|...)\b
  const patterns = CRISIS_KEYWORDS.map(keyword =>
    keyword.split(' ').map(word => `\\b${word}\\b`).join('\\s+')
  ).join('|')
  const regex = new RegExp(patterns)
  return regex.test(lower)
}

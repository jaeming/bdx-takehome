export function normalizePalindrome(input: string): string {
  return input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\u03c2/gu, "\u03c3")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .normalize("NFC");
}

export function isPalindrome(input: string): boolean {
  const normalized = normalizePalindrome(input);
  return normalized.length > 0 && normalized === [...normalized].reverse().join("");
}

export const MAX_WORD_LENGTH = 500;
const CONTROL_CHARACTER = /\p{Cc}/u;
const BIDI_CONTROL = /[؜‎‏‪-‮⁦-⁩]/u;

export function wordProblem(word: string): string | undefined {
  if (CONTROL_CHARACTER.test(word)) {
    return "Remove control characters such as tabs.";
  }
  if (BIDI_CONTROL.test(word)) {
    return "Remove bidirectional control characters.";
  }
  if ([...word].length > MAX_WORD_LENGTH) {
    return `Use at most ${MAX_WORD_LENGTH} characters.`;
  }

  const normalized = normalizePalindrome(word);
  if (normalized.length === 0) {
    return "Add at least one letter or digit.";
  }
  if ([...normalized].length > MAX_WORD_LENGTH) {
    return `Too long once normalized: use at most ${MAX_WORD_LENGTH} letters and digits.`;
  }

  return undefined;
}

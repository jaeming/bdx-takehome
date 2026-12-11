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

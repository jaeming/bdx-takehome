export function normalizePalindrome(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function isPalindrome(input: string): boolean {
  const normalized = normalizePalindrome(input);
  return normalized.length > 0 && normalized === [...normalized].reverse().join("");
}

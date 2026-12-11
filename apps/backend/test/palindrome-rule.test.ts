import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isPalindrome, normalizePalindrome } from "../src/palindromes.js";

interface PalindromeCase {
  input: string;
  normalized: string;
  isPalindrome: boolean;
  description: string;
}

const cases = JSON.parse(
  readFileSync(new URL("../../../spec/palindrome-cases.json", import.meta.url), "utf8"),
) as PalindromeCase[];

describe("shared palindrome rule (spec/palindrome-cases.json)", () => {
  it.each(cases)("normalizes $description: $input", ({ input, normalized }) => {
    expect(normalizePalindrome(input)).toBe(normalized);
  });

  it.each(cases)("judges $description: $input", ({ input, isPalindrome: expected }) => {
    expect(isPalindrome(input)).toBe(expected);
  });
});

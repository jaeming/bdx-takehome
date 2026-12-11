import { describe, expect, it } from "vitest";
import sharedCases from "../../../spec/palindrome-cases.json";
import { isPalindrome, normalizePalindrome } from "./palindrome.js";

interface PalindromeCase {
  input: string;
  normalized: string;
  isPalindrome: boolean;
  description: string;
}

const cases: PalindromeCase[] = sharedCases;

describe("shared palindrome rule (spec/palindrome-cases.json)", () => {
  it.each(cases)("normalizes $description: $input", ({ input, normalized }) => {
    expect(normalizePalindrome(input)).toBe(normalized);
  });

  it.each(cases)("judges $description: $input", ({ input, isPalindrome: expected }) => {
    expect(isPalindrome(input)).toBe(expected);
  });
});

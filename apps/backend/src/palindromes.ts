import { ApiError } from "./errors.js";

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE = 1_000_000;
const MAX_PAGE_SIZE = 50;
const MAX_WORD_LENGTH = 500;
const CONTROL_CHARACTER = /\p{Cc}/u;
const BIDI_CONTROL = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;
const DECIMAL_DIGITS = /^[0-9]+$/;

export interface Palindrome {
  id: string;
  word: string;
  normalizedWord: string;
  createdAt: string;
}

export interface PublicPalindrome {
  id: string;
  word: string;
  createdAt: string;
}

export interface PalindromePage {
  items: PublicPalindrome[];
  page: number;
  pageSize: number;
  total: number;
}

export interface CreatePalindromeInput {
  word: string;
  normalizedWord: string;
}

export interface PalindromeRepository {
  insert(input: CreatePalindromeInput): Promise<Palindrome>;
  list(limit: number, offset: number): Promise<{ items: Palindrome[]; total: number }>;
  ping(): Promise<void>;
}

interface PaginationInput {
  page?: unknown;
  pageSize?: unknown;
}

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

export function parsePagination(input: PaginationInput): { page: number; pageSize: number } {
  return {
    page: parseBoundedInteger(input.page, "page", DEFAULT_PAGE, MAX_PAGE),
    pageSize: parseBoundedInteger(input.pageSize, "pageSize", DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
  };
}

export async function createPalindrome(
  repository: PalindromeRepository,
  input: unknown,
): Promise<PublicPalindrome> {
  const word = getWord(input);
  const normalizedWord = normalizePalindrome(word);

  if (normalizedWord.length === 0) {
    throw new ApiError(400, "Word must contain at least one letter or digit.");
  }

  if ([...normalizedWord].length > MAX_WORD_LENGTH) {
    throw new ApiError(400, `Word must be at most ${MAX_WORD_LENGTH} characters once normalized.`);
  }

  if (!isPalindrome(word)) {
    throw new ApiError(400, "Word must be a palindrome.");
  }

  try {
    const palindrome = await repository.insert({
      word: word.trim(),
      normalizedWord,
    });

    return toPublicPalindrome(palindrome);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, "Palindrome has already been saved.");
    }

    throw error;
  }
}

export async function listPalindromes(
  repository: PalindromeRepository,
  input: PaginationInput,
): Promise<PalindromePage> {
  const { page, pageSize } = parsePagination(input);
  const offset = (page - 1) * pageSize;
  const { items, total } = await repository.list(pageSize, offset);

  return {
    items: items.map(toPublicPalindrome),
    page,
    pageSize,
    total,
  };
}

function getWord(input: unknown): string {
  if (input === null || typeof input !== "object" || Array.isArray(input) || !("word" in input)) {
    throw new ApiError(400, "Request body must include a word.");
  }

  const word = input.word;
  if (typeof word !== "string") {
    throw new ApiError(400, "Word must be a string.");
  }
  if (word.trim().length === 0) {
    throw new ApiError(400, "Word must not be empty.");
  }
  if (!word.isWellFormed()) {
    throw new ApiError(400, "Word must be valid Unicode text.");
  }
  if ([...word].length > MAX_WORD_LENGTH) {
    throw new ApiError(400, `Word must be at most ${MAX_WORD_LENGTH} characters.`);
  }
  if (CONTROL_CHARACTER.test(word)) {
    throw new ApiError(400, "Word must not contain control characters.");
  }
  if (BIDI_CONTROL.test(word)) {
    throw new ApiError(400, "Word must not contain bidirectional control characters.");
  }

  return word;
}

function parseBoundedInteger(value: unknown, name: string, fallback: number, max: number): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = typeof value === "string" && DECIMAL_DIGITS.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > max) {
    throw new ApiError(400, `${name} must be an integer from 1 to ${max}.`);
  }

  return parsed;
}

function toPublicPalindrome(palindrome: Palindrome): PublicPalindrome {
  return {
    id: palindrome.id,
    word: palindrome.word,
    createdAt: palindrome.createdAt,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

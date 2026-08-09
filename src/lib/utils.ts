import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Username validation (FR-U1) ──────────────────────────────────

/**
 * GitHub username format: alphanumeric, single hyphens allowed but not
 * consecutive or trailing, max 39 chars total. Matches FR-U1 exactly:
 * `[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}`
 */
const GITHUB_USERNAME_PATTERN =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export function isValidGitHubUsername(value: string): boolean {
  return GITHUB_USERNAME_PATTERN.test(value);
}

// ─── Debounce (FR-T3: regenerate ≤300ms, FR-D1: autosave) ────────

/**
 * Debounces a function, delaying invocation until `delayMs` has
 * elapsed since the last call. Used for Markdown regeneration (FR-T3)
 * and draft autosave (FR-D1).
 */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delayMs: number,
): (...args: Args) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Args) => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}

// ─── Safe JSON parse (draft restore, FR-D2) ───────────────────────

export type SafeJsonParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Parses JSON without throwing — used for restoring drafts from
 * localStorage (FR-D2), where corrupted or stale data must not crash
 * the app on load. Callers should still validate `data`'s shape since
 * this only guarantees valid JSON, not the right shape.
 */
export function safeJsonParse<T>(value: string): SafeJsonParseResult<T> {
  try {
    return { success: true, data: JSON.parse(value) as T };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }
}
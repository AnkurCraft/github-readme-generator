/**
 * Centralized English UI copy. Every user-facing string used by
 * landing, error messaging, and the setup guide lives here (PRD §5.8:
 * "Copy in English for MVP; strings externalized for future locales").
 *
 * Structure is grouped by feature area, one const object per group,
 * so a future locale file (e.g. strings.es.ts) can mirror this same
 * shape and a locale-switching layer can swap the import.
 */

// ─── Landing page ──────────────────────────────────────────────────

export const landingStrings = {
  hero: {
    title: "Build a GitHub profile README that actually looks good",
    subtitle:
      "Enter your username, pick a template, and get a polished profile README you can copy or download in minutes.",
    ctaPrimary: "Get started",
    ctaSecondary: "See templates",
  },
  usernameForm: {
    label: "GitHub username",
    placeholder: "e.g. octocat",
    submitLabel: "Generate my README",
    helperText:
      "We only read your public GitHub profile — nothing private, nothing written back.",
  },
  features: {
    heading: "Everything you need, nothing you don't",
    items: [
      {
        title: "Live preview",
        description:
          "See your README rendered as you edit, matching GitHub's own Markdown rendering.",
      },
      {
        title: "Multiple templates",
        description:
          "Choose from Minimal, Developer Stats, Card Grid, and more — switch anytime.",
      },
      {
        title: "No account needed",
        description:
          "Your draft is saved right in your browser. No sign-up, no server-side storage.",
      },
      {
        title: "One-click export",
        description:
          "Copy to clipboard or download README.md, ready to commit to your profile repo.",
      },
    ],
  },
  examplePreview: {
    heading: "See it in action",
    caption: "A sample profile README generated with this tool.",
  },
} as const;

// ─── Errors (profile fetch, network, rate limit) ───────────────────

export const errorStrings = {
  userNotFound: {
    title: "We couldn't find that user",
    description:
      "Double-check the username and try again — it should match exactly what appears in the GitHub profile URL.",
    action: "Try a different username",
  },
  repoNotFound: {
    title: "Repository not found",
    description:
      "This repository is either private, renamed, or doesn't exist.",
    action: "Go back",
  },
  rateLimited: {
    title: "Too many requests",
    description:
      "GitHub's API rate limit was reached. Please wait a moment and try again.",
    action: "Try again",
  },
  forbidden: {
    title: "Access denied",
    description:
      "This request was blocked. If this keeps happening, please try again later.",
    action: "Try again",
  },
  network: {
    title: "Connection problem",
    description:
      "We couldn't reach GitHub. Check your internet connection and try again.",
    action: "Retry",
  },
  unknown: {
    title: "Something went wrong",
    description: "An unexpected error occurred. Please try again.",
    action: "Retry",
  },
  validation: {
    invalidUsername:
      "Enter a valid GitHub username (letters, numbers, and single hyphens only).",
    required: "This field is required.",
  },
} as const;

// ─── Setup guide (FR-P4) ────────────────────────────────────────────

export const setupGuideStrings = {
  title: "Add this README to your GitHub profile",
  intro:
    "GitHub shows a special README on your profile page when a repository matching your username contains one. Here's how to set it up.",
  steps: [
    {
      title: "Create a new repository",
      description:
        "Create a public repository with the exact same name as your GitHub username.",
    },
    {
      title: "Make sure it's public",
      description:
        "Profile READMEs only work on public repositories — private repos won't show.",
    },
    {
      title: "Add a README.md at the root",
      description:
        "Create a README.md file in the root of the repository and paste in the Markdown you generated here.",
    },
    {
      title: "Commit and visit your profile",
      description:
        "Commit the file, then visit your GitHub profile page to see it live.",
    },
  ],
  officialDocsLabel: "Read GitHub's official documentation",
  officialDocsUrl:
    "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme",
  closeLabel: "Got it",
} as const;

// ─── Common / shared ─────────────────────────────────────────────

export const commonStrings = {
  loading: "Loading...",
  copySuccess: "Copied to clipboard",
  copyFailure: "Couldn't copy — try selecting and copying manually",
  downloadSuccess: "README.md downloaded",
} as const;
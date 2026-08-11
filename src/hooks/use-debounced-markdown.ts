"use client";

import { useEffect } from "react";

import { useGeneratorStore } from "@/stores/generator-store";

import type { HeaderConfig } from "@/lib/templates/definitions/types";

const DEBOUNCE_MS = 300;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeUrl(value: string): string {
  return value.trim();
}

/* -------------------------------------------------------------------------- */
/* Typing SVG                                                                 */
/* -------------------------------------------------------------------------- */

function buildTypingUrl(
  lines: string[],
  font: string,
  size: number,
  pause: number,
  color: string,
  width: number,
): string {
  const params = new URLSearchParams();

  params.set("font", font);
  params.set("size", String(size));
  params.set("pause", String(pause));
  params.set("color", color);
  params.set("center", "true");
  params.set("vCenter", "true");
  params.set("width", String(width));

  for (const line of lines) {
    if (!line.trim()) {
      continue;
    }

    params.append("lines", line.trim());
  }

  return (
    "https://readme-typing-svg.demolab.com?" +
    params.toString()
  );
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

function generateHeaderMarkdown(
  username: string,
  config: HeaderConfig,
  avatarUrl: string,
): string[] {
  const lines: string[] = [];

  const alignment = config.alignment;

  const safeUsername = username || "a GitHub developer";

  const greeting = config.greeting.trim();

  const headingText = greeting
    ? `${greeting} ${safeUsername}`
    : `Hi 👋, I'm ${safeUsername}`;

  /* ------------------------------------------------------------------------ */
  /* Avatar                                                                   */
  /* ------------------------------------------------------------------------ */

  let finalAvatarUrl = "";

  if (config.avatarSource === "custom") {
    finalAvatarUrl = config.customAvatarUrl.trim();
  } else {
    finalAvatarUrl = avatarUrl.trim();
  }

  if (config.showAvatar && finalAvatarUrl) {
    lines.push(`<p align="${alignment}">`);

    lines.push(
      `  <img src="${escapeUrl(
        finalAvatarUrl,
      )}" alt="${escapeHtml(
        safeUsername,
      )} avatar" width="${Math.max(
        60,
        Math.min(300, config.avatarSize),
      )}" />`,
    );

    lines.push("</p>");
    lines.push("");
  }

  /* ------------------------------------------------------------------------ */
  /* Greeting                                                                 */
  /* ------------------------------------------------------------------------ */

  lines.push(
    `<${config.headingLevel} align="${alignment}">${escapeHtml(
      headingText,
    )}</${config.headingLevel}>`,
  );

  /* ------------------------------------------------------------------------ */
  /* Tagline                                                                  */
  /* ------------------------------------------------------------------------ */

  if (config.tagline.trim()) {
    lines.push("");

    lines.push(
      `<h3 align="${alignment}">${escapeHtml(
        config.tagline.trim(),
      )}</h3>`,
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Quote                                                                    */
  /* ------------------------------------------------------------------------ */

  if (config.showQuote && config.quote.trim()) {
    lines.push("");

    lines.push(
      `<p align="${alignment}"><em>“${escapeHtml(
        config.quote.trim(),
      )}”</em></p>`,
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Typing animation                                                         */
  /* ------------------------------------------------------------------------ */

  if (config.typingEnabled) {
    const typingLines = config.typingLines.filter(
      (line) => line.trim().length > 0,
    );

    if (typingLines.length > 0) {
      lines.push("");

      const typingUrl = buildTypingUrl(
        typingLines,
        config.typingFont,
        config.typingSize,
        config.typingPause,
        config.typingColor,
        config.typingWidth,
      );

      lines.push(`<p align="${alignment}">`);

      lines.push(
        `  <img src="${typingUrl}" alt="Typing animation" />`,
      );

      lines.push("</p>");
    }

    /* ---------------------------------------------------------------------- */
    /* Static fallback                                                        */
    /* ---------------------------------------------------------------------- */

    if (config.staticFallback.trim()) {
      lines.push("");

      lines.push(
        `<p align="${alignment}"><strong>${escapeHtml(
          config.staticFallback.trim(),
        )}</strong></p>`,
      );
    }
  }

  return lines;
}

/* -------------------------------------------------------------------------- */
/* Main markdown generator                                                    */
/* -------------------------------------------------------------------------- */

function generateMarkdown(
  username: string,
  sections: ReturnType<
    typeof useGeneratorStore.getState
  >["sections"],
  avatarUrl: string,
): string {
  const enabledSections = [...sections]
    .filter((section) => section.enabled)
    .sort((a, b) => a.order - b.order);

  const lines: string[] = [];

  for (const section of enabledSections) {
    switch (section.type) {
      /* -------------------------------------------------------------------- */
      /* Header                                                               */
      /* -------------------------------------------------------------------- */

      case "header": {
        /*
         * SectionConfig is a union type.
         * Because this is the "header" section, narrow the config
         * explicitly before passing it to generateHeaderMarkdown().
         */
        const config = section.config as HeaderConfig | undefined;

        if (config) {
          lines.push(
            ...generateHeaderMarkdown(
              username,
              config,
              avatarUrl,
            ),
          );
        } else {
          lines.push(
            `<h1 align="center">Hi 👋, I'm ${escapeHtml(
              username || "a GitHub developer",
            )}</h1>`,
          );
        }

        break;
      }

      /* -------------------------------------------------------------------- */
      /* About                                                                */
      /* -------------------------------------------------------------------- */

      case "about":
        lines.push("## 🧬 About Me");

        lines.push("");

        lines.push(
          section.content ||
            "I build technology by understanding it and I work to make it easier to use.",
        );

        break;

      /* -------------------------------------------------------------------- */
      /* Stats                                                                */
      /* -------------------------------------------------------------------- */

      case "stats":
        lines.push("## 📊 GitHub Stats");

        lines.push("");

        lines.push(
          section.content ||
            `- 👤 **GitHub:** ${
              username || "Not specified"
            }`,
        );

        break;

      /* -------------------------------------------------------------------- */
      /* Projects                                                             */
      /* -------------------------------------------------------------------- */

      case "projects":
        lines.push("## 🚀 Featured Projects");

        lines.push("");

        lines.push(
          section.content ||
            "My featured projects and open-source work.",
        );

        break;

      /* -------------------------------------------------------------------- */
      /* Languages                                                            */
      /* -------------------------------------------------------------------- */

      case "languages":
        lines.push("## 💻 Languages & Technologies");

        lines.push("");

        lines.push(
          section.content ||
            "Languages and technologies will appear here.",
        );

        break;

      /* -------------------------------------------------------------------- */
      /* Contact                                                              */
      /* -------------------------------------------------------------------- */

      case "contact":
        lines.push("## 🌐 Connect With Me");

        lines.push("");

        if (section.content) {
          lines.push(section.content);
        } else if (username) {
          lines.push(
            `- GitHub: https://github.com/${username}`,
          );
        } else {
          lines.push("- GitHub: Not specified");
        }

        break;

      /* -------------------------------------------------------------------- */
      /* Custom section                                                       */
      /* -------------------------------------------------------------------- */

      default:
        if (section.content) {
          lines.push(`## ${section.title}`);

          lines.push("");

          lines.push(section.content);
        }

        break;
    }

    lines.push("");
  }

  return lines.join("\n").trim();
}

/* -------------------------------------------------------------------------- */
/* Hook                                                                       */
/* -------------------------------------------------------------------------- */

export function useDebouncedMarkdown() {
  const username = useGeneratorStore(
    (state) => state.username,
  );

  const sections = useGeneratorStore(
    (state) => state.sections,
  );

  const profileBundle = useGeneratorStore(
    (state) => state.profileBundle,
  );

  const setMarkdown = useGeneratorStore(
    (state) => state.setMarkdown,
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const avatarUrl =
        profileBundle?.user.avatarUrl ?? "";

      const markdown = generateMarkdown(
        username,
        sections,
        avatarUrl,
      );

      setMarkdown(markdown);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    username,
    sections,
    profileBundle,
    setMarkdown,
  ]);
}

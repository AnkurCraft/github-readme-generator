"use client";

import { useEffect } from "react";
import { useGeneratorStore } from "@/stores/generator-store";

const DEBOUNCE_MS = 300;

function generateMarkdown(
  username: string,
  sections: ReturnType<typeof useGeneratorStore.getState>["sections"],
): string {
  const enabledSections = [...sections]
    .filter((section) => section.enabled)
    .sort((a, b) => a.order - b.order);

  const lines: string[] = [];

  for (const section of enabledSections) {
    switch (section.type) {
      case "header":
        lines.push(`# Hi, I'm ${username || "a GitHub developer"}`);
        break;

      case "about":
        lines.push("## About Me");
        lines.push("");
        lines.push(
          section.content ||
            "I'm a developer who enjoys building things and learning new technologies.",
        );
        break;

      case "stats":
        lines.push("## GitHub Stats");
        lines.push("");
        lines.push(
          `- GitHub username: ${username || "Not specified"}`,
        );
        break;

      case "projects":
        lines.push("## Featured Projects");
        lines.push("");
        lines.push(
          section.content ||
            "My favorite projects and open-source work will appear here.",
        );
        break;

      case "languages":
        lines.push("## Languages");
        lines.push("");
        lines.push(
          section.content ||
            "Languages and technologies will appear here.",
        );
        break;

      case "contact":
        lines.push("## Connect With Me");
        lines.push("");
        lines.push(
          section.content ||
            `- GitHub: https://github.com/${username}`,
        );
        break;

      default:
        if (section.content) {
          lines.push(`## ${section.title}`);
          lines.push("");
          lines.push(section.content);
        }
    }

    lines.push("");
  }

  return lines.join("\n").trim();
}

export function useDebouncedMarkdown() {
  const username = useGeneratorStore((state) => state.username);
  const sections = useGeneratorStore((state) => state.sections);
  const setMarkdown = useGeneratorStore((state) => state.setMarkdown);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const markdown = generateMarkdown(username, sections);
      setMarkdown(markdown);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [username, sections, setMarkdown]);
}
import type { ProfileBundle } from "@/types/github";
import type { TemplateDefinition } from "./types";

export const minimalTemplate: TemplateDefinition = {
  id: "minimal",
  name: "Minimal",
  description:
    "A clean and lightweight profile README focused on identity, skills, projects, and contact information.",

  createSections: (profileBundle: ProfileBundle) => {
    const user = profileBundle.user;

    return [
      {
        id: "header",
        type: "header",
        title: "Header",
        enabled: true,
        order: 0,
        content: [
          `# ${user.name ?? user.login}`,
          "",
          user.bio ?? "Welcome to my GitHub profile.",
        ].join("\n"),
      },

      {
        id: "about",
        type: "about",
        title: "About Me",
        enabled: Boolean(
          user.bio || user.location || user.company,
        ),
        order: 1,
        content: [
          user.bio ?? "",
          user.company ? `- 🏢 ${user.company}` : "",
          user.location ? `- 📍 ${user.location}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },

      {
        id: "languages",
        type: "languages",
        title: "Languages",
        enabled: profileBundle.languages.length > 0,
        order: 2,
        content:
          profileBundle.languages.length > 0
            ? profileBundle.languages
                .slice(0, 6)
                .map(
                  (language) =>
                    `- **${language.language}** — ${language.percentage.toFixed(1)}%`,
                )
                .join("\n")
            : "",
      },

      {
        id: "projects",
        type: "projects",
        title: "Featured Projects",
        enabled:
          profileBundle.pinnedRepos.length > 0 ||
          profileBundle.repos.length > 0,
        order: 3,
        content: profileBundle.pinnedRepos
          .slice(0, 4)
          .map(
            (repo) =>
              `- [**${repo.name}**](${repo.htmlUrl})${
                repo.description
                  ? ` — ${repo.description}`
                  : ""
              }`,
          )
          .join("\n"),
      },

      {
        id: "stats",
        type: "stats",
        title: "GitHub Stats",
        enabled: true,
        order: 4,
        content: [
          `- **Public repositories:** ${profileBundle.repos.length}`,
          `- **Followers:** ${user.followers}`,
          `- **Following:** ${user.following}`,
        ].join("\n"),
      },

      {
        id: "contact",
        type: "contact",
        title: "Connect With Me",
        enabled: Boolean(user.blog || user.twitterUsername),
        order: 5,
        content: [
          user.blog ? `- 🌐 [Website](${user.blog})` : "",
          user.twitterUsername
            ? `- 𝕏 [@${user.twitterUsername}](https://twitter.com/${user.twitterUsername})`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ];
  },
};
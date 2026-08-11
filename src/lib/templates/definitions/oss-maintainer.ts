import type { ProfileBundle } from "@/types/github";
import type { TemplateDefinition } from "./types";

export const ossMaintainerTemplate: TemplateDefinition = {
  id: "oss-maintainer",
  name: "OSS Maintainer",
  description:
    "A profile designed for open-source maintainers with emphasis on projects, contributions, technologies, and community links.",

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
          user.bio ??
            "Open-source developer and software enthusiast.",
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
        id: "projects",
        type: "projects",
        title: "Open Source Projects",
        enabled:
          profileBundle.pinnedRepos.length > 0 ||
          profileBundle.repos.length > 0,
        order: 2,
        content: profileBundle.pinnedRepos
          .slice(0, 8)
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
        id: "languages",
        type: "languages",
        title: "Technologies",
        enabled: profileBundle.languages.length > 0,
        order: 3,
        content:
          profileBundle.languages.length > 0
            ? profileBundle.languages
                .slice(0, 10)
                .map(
                  (language) =>
                    `- **${language.language}** — ${language.percentage.toFixed(1)}%`,
                )
                .join("\n")
            : "",
      },

      {
        id: "stats",
        type: "stats",
        title: "GitHub Activity",
        enabled: true,
        order: 4,
        content: [
          `- **Repositories:** ${profileBundle.repos.length}`,
          `- **Followers:** ${user.followers}`,
          `- **Following:** ${user.following}`,
        ].join("\n"),
      },

      {
        id: "contact",
        type: "contact",
        title: "Community & Links",
        enabled: Boolean(
          user.blog || user.twitterUsername,
        ),
        order: 5,
        content: [
          user.blog
            ? `- 🌐 [Website](${user.blog})`
            : "",
          user.twitterUsername
            ? `- 𝕏 [@${user.twitterUsername}](https://twitter.com/${user.twitterUsername})`
            : "",
          `- 💻 [GitHub](https://github.com/${user.login})`,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ];
  },
};
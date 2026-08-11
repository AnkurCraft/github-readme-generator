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
      /* ------------------------------------------------------------------ */
      /* Header                                                             */
      /* ------------------------------------------------------------------ */

      {
        id: "header",

        type: "header",

        title: "Header",

        enabled: true,

        order: 0,

        config: {
          greeting: "Hi 👋, I'm",

          tagline: user.bio ?? "",

          quote: "",

          showQuote: false,

          headingLevel: "h1",

          alignment: "center",

          showAvatar: false,

          avatarSource: "github",

          customAvatarUrl: "",

          avatarSize: 120,

          typingEnabled: false,

          typingLines: [],

          typingFont: "Fira Code",

          typingSize: 32,

          typingPause: 2000,

          typingColor: "FFFFFF",

          typingWidth: 700,

          staticFallback: "",

          animation: "typing-loop",

          animationSpeed: 1,

          animationLoop: true,

          mediaType: "none",

          mediaUrl: "",

          mediaAlt: "GitHub profile header",

          mediaWidth: 800,

          mediaHeight: 200,

          headerStyle: "classic",
        },
      },

      /* ------------------------------------------------------------------ */
      /* About                                                              */
      /* ------------------------------------------------------------------ */

      {
        id: "about",

        type: "about",

        title: "About Me",

        enabled: Boolean(
          user.bio ||
            user.location ||
            user.company,
        ),

        order: 1,

        content: [
          user.bio ?? "",

          user.company
            ? `- 🏢 ${user.company}`
            : "",

          user.location
            ? `- 📍 ${user.location}`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },

      /* ------------------------------------------------------------------ */
      /* Languages                                                          */
      /* ------------------------------------------------------------------ */

      {
        id: "languages",

        type: "languages",

        title: "Languages & Technologies",

        enabled:
          profileBundle.languages.length > 0,

        order: 2,

        content:
          profileBundle.languages.length > 0
            ? [
                "## 💻 Languages & Technologies",

                "",

                ...profileBundle.languages
                  .slice(0, 8)
                  .map(
                    (language) =>
                      `- 🔹 **${language.language}** — ${language.percentage.toFixed(
                        1,
                      )}%`,
                  ),
              ].join("\n")
            : "",
      },

      /* ------------------------------------------------------------------ */
      /* Projects                                                           */
      /* ------------------------------------------------------------------ */

      {
        id: "projects",

        type: "projects",

        title: "Featured Projects",

        enabled:
          profileBundle.pinnedRepos.length > 0 ||
          profileBundle.repos.length > 0,

        order: 3,

        content:
          profileBundle.pinnedRepos.length > 0
            ? [
                "## 🚀 Featured Projects",

                "",

                ...profileBundle.pinnedRepos
                  .slice(0, 4)
                  .map(
                    (repo) =>
                      `- [**${repo.name}**](${repo.htmlUrl})${
                        repo.description
                          ? ` — ${repo.description}`
                          : ""
                      }`,
                  ),
              ].join("\n")
            : profileBundle.repos.length > 0
              ? [
                  "## 🚀 Featured Projects",

                  "",

                  ...profileBundle.repos
                    .slice(0, 4)
                    .map(
                      (repo) =>
                        `- [**${repo.name}**](${repo.htmlUrl})${
                          repo.description
                            ? ` — ${repo.description}`
                            : ""
                        }`,
                    ),
                ].join("\n")
              : "",
      },

      /* ------------------------------------------------------------------ */
      /* Stats                                                              */
      /* ------------------------------------------------------------------ */

      {
        id: "stats",

        type: "stats",

        title: "GitHub Stats",

        enabled: true,

        order: 4,

        config: {
          displayMode: "both",

          showText: true,

          showGraphs: true,

          showCards: true,

          showOverview: true,

          showStars: true,

          showFollowers: true,

          showFollowing: true,

          showRepositories: true,

          showContributions: true,

          showCommits: true,

          showPullRequests: true,

          showIssues: true,

          showLanguages: true,

          showStreak: true,

          showActivityGraph: true,

          showContributionGraph: true,

          graphType: "overview",

          layout: "horizontal",

          theme: "default",

          compact: false,

          hideBorder: false,
        },

        content: [
          "## 📊 GitHub Stats",

          "",

          `- 📦 **Public repositories:** ${profileBundle.repos.length}`,

          `- 👥 **Followers:** ${user.followers}`,

          `- 👤 **Following:** ${user.following}`,
        ].join("\n"),
      },

      /* ------------------------------------------------------------------ */
      /* Contact                                                            */
      /* ------------------------------------------------------------------ */

      {
        id: "contact",

        type: "contact",

        title: "Connect With Me",

        enabled: Boolean(
          user.blog ||
            user.twitterUsername,
        ),

        order: 5,

        content: [
          "## 🌐 Connect With Me",

          "",

          user.blog
            ? `- 🌐 [Website](${user.blog})`
            : "",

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

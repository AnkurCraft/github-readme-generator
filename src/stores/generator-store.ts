import { create } from "zustand";

import type { ProfileBundle } from "@/types/github";

import { getTemplateDefinition } from "@/lib/templates/definitions";

import type {
  HeaderConfig,
  StatsConfig,
  SectionConfig,
  TemplateSectionDefinition,
} from "@/lib/templates/definitions/types";

export type {
  HeaderAnimation,
  HeaderFont,
  HeaderMediaType,
  HeaderStyle,
} from "@/lib/templates/definitions/types";

/* -------------------------------------------------------------------------- */
/* Header types                                                               */
/* -------------------------------------------------------------------------- */

export type HeaderAlignment =
  | "left"
  | "center"
  | "right";

export type HeaderHeadingLevel =
  | "h1"
  | "h2"
  | "h3";

/* -------------------------------------------------------------------------- */
/* Default header configuration                                               */
/* -------------------------------------------------------------------------- */

export const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  greeting: "Hi 👋, I'm",

  tagline: "",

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

  typingFont: "Inter",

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

  headerStyle: "modern",
};

/* -------------------------------------------------------------------------- */
/* Default stats configuration                                                */
/* -------------------------------------------------------------------------- */

export const DEFAULT_STATS_CONFIG: StatsConfig = {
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
};

/* -------------------------------------------------------------------------- */
/* Section                                                                    */
/* -------------------------------------------------------------------------- */

export interface GeneratorSection {
  id: string;

  type: string;

  title: string;

  enabled: boolean;

  order: number;

  content?: string;

  config?: SectionConfig;
}

/* -------------------------------------------------------------------------- */
/* Store                                                                      */
/* -------------------------------------------------------------------------- */

interface GeneratorState {
  username: string;

  templateId: string;

  sections: GeneratorSection[];

  profileBundle: ProfileBundle | null;

  markdown: string;

  setUsername: (username: string) => void;

  setTemplateId: (templateId: string) => void;

  setProfileBundle: (
    profileBundle: ProfileBundle | null,
  ) => void;

  setMarkdown: (markdown: string) => void;

  applyTemplate: (templateId: string) => void;

  addSection: (
    section: GeneratorSection,
  ) => void;

  updateSection: (
    id: string,
    updates: Partial<GeneratorSection>,
  ) => void;

  updateHeaderConfig: (
    id: string,
    updates: Partial<HeaderConfig>,
  ) => void;

  updateStatsConfig: (
    id: string,
    updates: Partial<StatsConfig>,
  ) => void;

  removeSection: (id: string) => void;

  reorderSections: (
    activeId: string,
    overId: string,
  ) => void;

  toggleSection: (id: string) => void;

  reset: () => void;
}

/* -------------------------------------------------------------------------- */
/* Config helpers                                                             */
/* -------------------------------------------------------------------------- */

function getTypingLines(
  config: SectionConfig | undefined,
): string[] {
  if (
    !config ||
    !("typingLines" in config)
  ) {
    return [];
  }

  return Array.isArray(config.typingLines)
    ? config.typingLines.filter(
        (line): line is string =>
          typeof line === "string",
      )
    : [];
}

function isHeaderConfig(
  config: SectionConfig | undefined,
): config is HeaderConfig {
  return (
    !!config &&
    "typingLines" in config &&
    "avatarSource" in config
  );
}

function isStatsConfig(
  config: SectionConfig | undefined,
): config is StatsConfig {
  return (
    !!config &&
    "displayMode" in config &&
    "showGraphs" in config
  );
}

/* -------------------------------------------------------------------------- */
/* Defaults                                                                   */
/* -------------------------------------------------------------------------- */

const DEFAULT_TEMPLATE_ID = "minimal";

const DEFAULT_SECTIONS: GeneratorSection[] = [
  {
    id: "header",

    type: "header",

    title: "Header",

    enabled: true,

    order: 0,

    config: {
      ...DEFAULT_HEADER_CONFIG,

      typingLines: [],
    },
  },

  {
    id: "about",

    type: "about",

    title: "About Me",

    enabled: true,

    order: 1,
  },

  {
    id: "stats",

    type: "stats",

    title: "GitHub Stats",

    enabled: true,

    order: 2,

    config: {
      ...DEFAULT_STATS_CONFIG,
    },
  },

  {
    id: "projects",

    type: "projects",

    title: "Featured Projects",

    enabled: true,

    order: 3,
  },

  {
    id: "languages",

    type: "languages",

    title: "Languages",

    enabled: true,

    order: 4,
  },

  {
    id: "contact",

    type: "contact",

    title: "Connect With Me",

    enabled: true,

    order: 5,
  },
];

/* -------------------------------------------------------------------------- */
/* Clone defaults                                                             */
/* -------------------------------------------------------------------------- */

const cloneDefaultSections =
  (): GeneratorSection[] =>
    DEFAULT_SECTIONS.map(
      (section) => {
        if (
          isHeaderConfig(section.config)
        ) {
          return {
            ...section,

            config: {
              ...DEFAULT_HEADER_CONFIG,

              ...section.config,

              typingLines: [
                ...section.config.typingLines,
              ],
            },
          };
        }

        if (
          isStatsConfig(section.config)
        ) {
          return {
            ...section,

            config: {
              ...DEFAULT_STATS_CONFIG,

              ...section.config,
            },
          };
        }

        return {
          ...section,
        };
      },
    );

/* -------------------------------------------------------------------------- */
/* Default state                                                              */
/* -------------------------------------------------------------------------- */

const createDefaultState = () => ({
  username: "",

  templateId: DEFAULT_TEMPLATE_ID,

  sections: cloneDefaultSections(),

  profileBundle:
    null as ProfileBundle | null,

  markdown: "",
});

/* -------------------------------------------------------------------------- */
/* Template → sections                                                        */
/* -------------------------------------------------------------------------- */

const createSectionsFromTemplate = (
  templateId: string,
  profileBundle: ProfileBundle,
): GeneratorSection[] | null => {
  const definition =
    getTemplateDefinition(
      templateId,
    );

  if (!definition) {
    return null;
  }

  const sections =
    definition.createSections(
      profileBundle,
    );

  return sections
    .map(
      (
        section: TemplateSectionDefinition,
      ): GeneratorSection => {
        /* ------------------------------------------------------------------ */
        /* Header                                                             */
        /* ------------------------------------------------------------------ */

        if (
          section.type === "header"
        ) {
          const templateConfig =
            isHeaderConfig(
              section.config,
            )
              ? section.config
              : undefined;

          return {
            id: section.id,

            type: section.type,

            title: section.title,

            enabled: section.enabled,

            order: section.order,

            content: section.content,

            config: {
              ...DEFAULT_HEADER_CONFIG,

              ...(templateConfig ?? {}),

              typingLines:
                getTypingLines(
                  section.config,
                ),
            },
          };
        }

        /* ------------------------------------------------------------------ */
        /* Stats                                                              */
        /* ------------------------------------------------------------------ */

        if (
          section.type === "stats"
        ) {
          const templateConfig =
            isStatsConfig(
              section.config,
            )
              ? section.config
              : undefined;

          return {
            id: section.id,

            type: section.type,

            title: section.title,

            enabled: section.enabled,

            order: section.order,

            content: section.content,

            config: {
              ...DEFAULT_STATS_CONFIG,

              ...(templateConfig ?? {}),
            },
          };
        }

        /* ------------------------------------------------------------------ */
        /* Other sections                                                     */
        /* ------------------------------------------------------------------ */

        return {
          id: section.id,

          type: section.type,

          title: section.title,

          enabled: section.enabled,

          order: section.order,

          content: section.content,

          config: section.config,
        };
      },
    )
    .sort(
      (
        a: GeneratorSection,
        b: GeneratorSection,
      ) =>
        a.order - b.order,
    );
};

/* -------------------------------------------------------------------------- */
/* Preserve user edits when switching templates                               */
/* -------------------------------------------------------------------------- */

const preserveMappedEdits = (
  previousSections: GeneratorSection[],

  nextSections: GeneratorSection[],
): GeneratorSection[] => {
  const previousByType =
    new Map<
      string,
      GeneratorSection
    >();

  for (
    const section of previousSections
  ) {
    previousByType.set(
      section.type,
      section,
    );
  }

  return nextSections.map(
    (section) => {
      const previous =
        previousByType.get(
          section.type,
        );

      if (!previous) {
        return section;
      }

      /* -------------------------------------------------------------------- */
      /* Header                                                               */
      /* -------------------------------------------------------------------- */

      if (
        section.type === "header"
      ) {
        const previousConfig =
          isHeaderConfig(
            previous.config,
          )
            ? previous.config
            : undefined;

        const nextConfig =
          isHeaderConfig(
            section.config,
          )
            ? section.config
            : undefined;

        return {
          ...section,

          content:
            previous.content !==
            undefined
              ? previous.content
              : section.content,

          config: {
            ...DEFAULT_HEADER_CONFIG,

            ...(nextConfig ?? {}),

            ...(previousConfig ?? {}),

            typingLines: [
              ...(previousConfig
                ?.typingLines ??
                getTypingLines(
                  nextConfig,
                )),
            ],
          },
        };
      }

      /* -------------------------------------------------------------------- */
      /* Stats                                                                */
      /* -------------------------------------------------------------------- */

      if (
        section.type === "stats"
      ) {
        const previousConfig =
          isStatsConfig(
            previous.config,
          )
            ? previous.config
            : undefined;

        const nextConfig =
          isStatsConfig(
            section.config,
          )
            ? section.config
            : undefined;

        return {
          ...section,

          content:
            previous.content !==
            undefined
              ? previous.content
              : section.content,

          config: {
            ...DEFAULT_STATS_CONFIG,

            ...(nextConfig ?? {}),

            ...(previousConfig ?? {}),
          },
        };
      }

      /* -------------------------------------------------------------------- */
      /* Other sections                                                       */
      /* -------------------------------------------------------------------- */

      return {
        ...section,

        content:
          previous.content !==
          undefined
            ? previous.content
            : section.content,

        config:
          previous.config ??
          section.config,
      };
    },
  );
};

/* -------------------------------------------------------------------------- */
/* Store                                                                      */
/* -------------------------------------------------------------------------- */

export const useGeneratorStore =
  create<GeneratorState>(
    (set) => ({
      ...createDefaultState(),

      /* -------------------------------------------------------------------- */
      /* Basic state                                                           */
      /* -------------------------------------------------------------------- */

      setUsername: (
        username,
      ) => {
        set({
          username,
        });
      },

      setTemplateId: (
        templateId,
      ) => {
        set({
          templateId,
        });
      },

      setProfileBundle: (
        profileBundle,
      ) => {
        set((state) => {
          if (!profileBundle) {
            return {
              profileBundle: null,
            };
          }

          const generatedSections =
            createSectionsFromTemplate(
              state.templateId,

              profileBundle,
            );

          if (!generatedSections) {
            return {
              profileBundle,
            };
          }

          return {
            profileBundle,

            sections:
              preserveMappedEdits(
                state.sections,

                generatedSections,
              ),
          };
        });
      },

      setMarkdown: (
        markdown,
      ) => {
        set({
          markdown,
        });
      },

      /* -------------------------------------------------------------------- */
      /* Templates                                                             */
      /* -------------------------------------------------------------------- */

      applyTemplate: (
        templateId,
      ) => {
        set((state) => {
          if (
            templateId ===
            state.templateId
          ) {
            return state;
          }

          const definition =
            getTemplateDefinition(
              templateId,
            );

          if (!definition) {
            return state;
          }

          /*
           * If profile data isn't loaded yet,
           * still allow the template ID to change.
           */
          if (!state.profileBundle) {
            return {
              templateId,
            };
          }

          const generatedSections =
            createSectionsFromTemplate(
              templateId,

              state.profileBundle,
            );

          if (!generatedSections) {
            return state;
          }

          return {
            templateId,

            sections:
              preserveMappedEdits(
                state.sections,

                generatedSections,
              ),

            markdown: "",
          };
        });
      },

      /* -------------------------------------------------------------------- */
      /* Section management                                                    */
      /* -------------------------------------------------------------------- */

      addSection: (
        section,
      ) => {
        set((state) => {
          const nextOrder =
            state.sections.length;

          /* ---------------------------------------------------------------- */
          /* Header                                                           */
          /* ---------------------------------------------------------------- */

          if (
            section.type === "header"
          ) {
            const suppliedConfig =
              isHeaderConfig(
                section.config,
              )
                ? section.config
                : undefined;

            const headerSection: GeneratorSection =
              {
                ...section,

                order: nextOrder,

                config: {
                  ...DEFAULT_HEADER_CONFIG,

                  ...(suppliedConfig ?? {}),

                  typingLines:
                    suppliedConfig
                      ?.typingLines
                      ? [
                          ...suppliedConfig.typingLines,
                        ]
                      : [],
                },
              };

            return {
              sections: [
                ...state.sections,

                headerSection,
              ],
            };
          }

          /* ---------------------------------------------------------------- */
          /* Stats                                                            */
          /* ---------------------------------------------------------------- */

          if (
            section.type === "stats"
          ) {
            const suppliedConfig =
              isStatsConfig(
                section.config,
              )
                ? section.config
                : undefined;

            const statsSection: GeneratorSection =
              {
                ...section,

                order: nextOrder,

                config: {
                  ...DEFAULT_STATS_CONFIG,

                  ...(suppliedConfig ?? {}),
                },
              };

            return {
              sections: [
                ...state.sections,

                statsSection,
              ],
            };
          }

          /* ---------------------------------------------------------------- */
          /* Other section                                                    */
          /* ---------------------------------------------------------------- */

          const normalSection: GeneratorSection =
            {
              ...section,

              order: nextOrder,
            };

          return {
            sections: [
              ...state.sections,

              normalSection,
            ],
          };
        });
      },

      /* -------------------------------------------------------------------- */
      /* Generic section update                                               */
      /* -------------------------------------------------------------------- */

      updateSection: (
        id,
        updates,
      ) => {
        set((state) => ({
          sections:
            state.sections.map(
              (section) =>
                section.id === id
                  ? {
                      ...section,

                      ...updates,
                    }
                  : section,
            ),
        }));
      },

      /* -------------------------------------------------------------------- */
      /* Header editor                                                        */
      /* -------------------------------------------------------------------- */

      updateHeaderConfig: (
        id,
        updates,
      ) => {
        set((state) => ({
          sections:
            state.sections.map(
              (section) => {
                if (
                  section.id !== id ||
                  section.type !==
                    "header"
                ) {
                  return section;
                }

                const existingConfig =
                  isHeaderConfig(
                    section.config,
                  )
                    ? section.config
                    : undefined;

                return {
                  ...section,

                  config: {
                    ...DEFAULT_HEADER_CONFIG,

                    ...(existingConfig ??
                      {}),

                    ...updates,

                    typingLines: [
                      ...(updates.typingLines ??
                        existingConfig
                          ?.typingLines ??
                        DEFAULT_HEADER_CONFIG.typingLines),
                    ],
                  },
                };
              },
            ),
        }));
      },

      /* -------------------------------------------------------------------- */
      /* Stats editor                                                         */
      /* -------------------------------------------------------------------- */

      updateStatsConfig: (
        id,
        updates,
      ) => {
        set((state) => ({
          sections:
            state.sections.map(
              (section) => {
                if (
                  section.id !== id ||
                  section.type !==
                    "stats"
                ) {
                  return section;
                }

                const existingConfig =
                  isStatsConfig(
                    section.config,
                  )
                    ? section.config
                    : undefined;

                return {
                  ...section,

                  config: {
                    ...DEFAULT_STATS_CONFIG,

                    ...(existingConfig ??
                      {}),

                    ...updates,
                  },
                };
              },
            ),
        }));
      },

      /* -------------------------------------------------------------------- */
      /* Remove section                                                       */
      /* -------------------------------------------------------------------- */

      removeSection: (
        id,
      ) => {
        set((state) => ({
          sections:
            state.sections
              .filter(
                (section) =>
                  section.id !== id,
              )
              .map(
                (
                  section,
                  index,
                ) => ({
                  ...section,

                  order: index,
                }),
              ),
        }));
      },

      /* -------------------------------------------------------------------- */
      /* Drag and drop                                                        */
      /* -------------------------------------------------------------------- */

      reorderSections: (
        activeId,

        overId,
      ) => {
        set((state) => {
          const sections = [
            ...state.sections,
          ];

          const activeIndex =
            sections.findIndex(
              (section) =>
                section.id ===
                activeId,
            );

          const overIndex =
            sections.findIndex(
              (section) =>
                section.id ===
                overId,
            );

          if (
            activeIndex === -1 ||
            overIndex === -1 ||
            activeIndex ===
              overIndex
          ) {
            return state;
          }

          const movedSection =
            sections[
              activeIndex
            ];

          if (!movedSection) {
            return state;
          }

          sections.splice(
            activeIndex,
            1,
          );

          sections.splice(
            overIndex,
            0,
            movedSection,
          );

          return {
            sections:
              sections.map(
                (
                  currentSection,
                  index,
                ) => ({
                  ...currentSection,

                  order: index,
                }),
              ),
          };
        });
      },

      /* -------------------------------------------------------------------- */
      /* Toggle section                                                       */
      /* -------------------------------------------------------------------- */

      toggleSection: (
        id,
      ) => {
        set((state) => ({
          sections:
            state.sections.map(
              (section) =>
                section.id === id
                  ? {
                      ...section,

                      enabled:
                        !section.enabled,
                    }
                  : section,
            ),
        }));
      },

      /* -------------------------------------------------------------------- */
      /* Reset                                                                */
      /* -------------------------------------------------------------------- */

      reset: () => {
        set(
          createDefaultState(),
        );
      },
    }),
  );
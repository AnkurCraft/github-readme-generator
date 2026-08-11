import { create } from "zustand";
import type { ProfileBundle } from "@/types/github";
import {
  getTemplateDefinition,
} from "@/lib/templates/definitions";
import type {
  TemplateSectionDefinition,
} from "@/lib/templates/definitions/types";

export interface GeneratorSection {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  order: number;
  content?: string;
}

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

  addSection: (section: GeneratorSection) => void;
  updateSection: (
    id: string,
    updates: Partial<GeneratorSection>,
  ) => void;
  removeSection: (id: string) => void;
  reorderSections: (
    activeId: string,
    overId: string,
  ) => void;
  toggleSection: (id: string) => void;

  reset: () => void;
}

const DEFAULT_TEMPLATE_ID = "minimal";

const DEFAULT_SECTIONS: GeneratorSection[] = [
  {
    id: "header",
    type: "header",
    title: "Header",
    enabled: true,
    order: 0,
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

const cloneDefaultSections = (): GeneratorSection[] =>
  DEFAULT_SECTIONS.map((section) => ({
    ...section,
  }));

const createDefaultState = () => ({
  username: "",
  templateId: DEFAULT_TEMPLATE_ID,
  sections: cloneDefaultSections(),
  profileBundle: null as ProfileBundle | null,
  markdown: "",
});

const createSectionsFromTemplate = (
  templateId: string,
  profileBundle: ProfileBundle,
): GeneratorSection[] | null => {
  const definition = getTemplateDefinition(templateId);

  if (!definition) {
    return null;
  }

  const sections: TemplateSectionDefinition[] =
    definition.createSections(profileBundle);

  return sections
    .map(
      (
        section: TemplateSectionDefinition,
      ): GeneratorSection => ({
        ...section,
      }),
    )
    .sort(
      (a: GeneratorSection, b: GeneratorSection) =>
        a.order - b.order,
    );
};

const preserveMappedEdits = (
  previousSections: GeneratorSection[],
  nextSections: GeneratorSection[],
): GeneratorSection[] => {
  const previousByType = new Map<
    string,
    GeneratorSection
  >();

  for (const section of previousSections) {
    previousByType.set(section.type, section);
  }

  return nextSections.map((section) => {
    const previous = previousByType.get(section.type);

    if (!previous) {
      return section;
    }

    return {
      ...section,
      content:
        previous.content !== undefined
          ? previous.content
          : section.content,
    };
  });
};

export const useGeneratorStore =
  create<GeneratorState>((set) => ({
    ...createDefaultState(),

    setUsername: (username) => {
      set({ username });
    },

    setTemplateId: (templateId) => {
      set({ templateId });
    },

    setProfileBundle: (profileBundle) => {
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
          sections: preserveMappedEdits(
            state.sections,
            generatedSections,
          ),
        };
      });
    },

    setMarkdown: (markdown) => {
      set({ markdown });
    },

    applyTemplate: (templateId) => {
      set((state) => {
        if (templateId === state.templateId) {
          return state;
        }

        const definition =
          getTemplateDefinition(templateId);

        if (!definition) {
          return state;
        }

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
          sections: preserveMappedEdits(
            state.sections,
            generatedSections,
          ),
          markdown: "",
        };
      });
    },

    addSection: (section) => {
      set((state) => {
        const nextOrder = state.sections.length;

        return {
          sections: [
            ...state.sections,
            {
              ...section,
              order: nextOrder,
            },
          ],
        };
      });
    },

    updateSection: (id, updates) => {
      set((state) => ({
        sections: state.sections.map((section) =>
          section.id === id
            ? {
                ...section,
                ...updates,
              }
            : section,
        ),
      }));
    },

    removeSection: (id) => {
      set((state) => ({
        sections: state.sections
          .filter((section) => section.id !== id)
          .map((section, index) => ({
            ...section,
            order: index,
          })),
      }));
    },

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
              section.id === activeId,
          );

        const overIndex =
          sections.findIndex(
            (section) =>
              section.id === overId,
          );

        if (
          activeIndex === -1 ||
          overIndex === -1 ||
          activeIndex === overIndex
        ) {
          return state;
        }

        const movedSection =
          sections[activeIndex];

        if (!movedSection) {
          return state;
        }

        sections.splice(activeIndex, 1);
        sections.splice(
          overIndex,
          0,
          movedSection,
        );

        return {
          sections: sections.map(
            (section, index) => ({
              ...section,
              order: index,
            }),
          ),
        };
      });
    },

    toggleSection: (id) => {
      set((state) => ({
        sections: state.sections.map(
          (section) =>
            section.id === id
              ? {
                  ...section,
                  enabled: !section.enabled,
                }
              : section,
        ),
      }));
    },

    reset: () => {
      set(createDefaultState());
    },
  }));
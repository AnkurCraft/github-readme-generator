"use client";

import type { GeneratorSection } from "@/stores/generator-store";

import HeaderSectionEditor from "./HeaderSectionEditor";
import AboutSectionEditor from "./AboutSectionEditor";
import StatsSectionEditor from "./StatsSectionEditor";
import ProjectsSectionEditor from "./ProjectsSectionEditor";
import LanguagesSectionEditor from "./LanguagesSectionEditor";
import ContactSectionEditor from "./ContactSectionEditor";

interface SectionEditorRouterProps {
  section: GeneratorSection;
  onUpdate: (
    id: string,
    updates: Partial<GeneratorSection>,
  ) => void;
  onToggle: (id: string) => void;
}

export default function SectionEditorRouter({
  section,
  onUpdate,
  onToggle,
}: SectionEditorRouterProps) {
  switch (section.type) {
    case "header":
      return (
        <HeaderSectionEditor
          section={section}
          onUpdate={(updates) =>
            onUpdate(section.id, updates)
          }
        />
      );

    case "about":
      return (
        <AboutSectionEditor
          section={section}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      );

    case "stats":
      return (
        <StatsSectionEditor
          section={section}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      );

    case "projects":
      return (
        <ProjectsSectionEditor
          section={section}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      );

    case "languages":
      return (
        <LanguagesSectionEditor
          section={section}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      );

    case "contact":
      return (
        <ContactSectionEditor
          section={section}
          onUpdate={onUpdate}
          onToggle={onToggle}
        />
      );

    default:
      return null;
  }
}
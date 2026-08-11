"use client";

import type { GeneratorSection } from "@/stores/generator-store";

import HeaderSectionEditor from "@/components/generator/editors/HeaderSectionEditor";

interface SectionEditorRouterProps {
  section: GeneratorSection;
}

/**
 * Routes each README section to its dedicated editor.
 *
 * Keep section-specific editing logic inside individual editor
 * components instead of putting all editing logic here.
 */
export default function SectionEditorRouter({
  section,
}: SectionEditorRouterProps) {
  switch (section.type) {
    case "header":
      return <HeaderSectionEditor section={section} />;

    case "about":
      return (
        <PlaceholderEditor
          title="About Me"
          description="Customize your introduction, bio, location, company, website, and writing style."
        />
      );

    case "stats":
      return (
        <PlaceholderEditor
          title="GitHub Stats"
          description="Choose which GitHub statistics, contribution information, text metrics, and graphs appear in your README."
        />
      );

    case "activity":
      return (
        <PlaceholderEditor
          title="Activity"
          description="Add contribution graphs, activity charts, streaks, and recent GitHub activity."
        />
      );

    case "projects":
      return (
        <PlaceholderEditor
          title="Featured Projects"
          description="Select projects and customize their layout, information, languages, topics, stars, and forks."
        />
      );

    case "languages":
      return (
        <PlaceholderEditor
          title="Languages"
          description="Display your programming languages using icons, badges, grids, or categorized layouts."
        />
      );

    case "skills":
      return (
        <PlaceholderEditor
          title="Skills"
          description="Add technologies and skills with icons, categories, proficiency indicators, and badges."
        />
      );

    case "education":
      return (
        <PlaceholderEditor
          title="Education"
          description="Add universities, degrees, fields of study, dates, locations, descriptions, and logos."
        />
      );

    case "experience":
      return (
        <PlaceholderEditor
          title="Experience"
          description="Add companies, roles, dates, locations, descriptions, technologies, and company logos."
        />
      );

    case "achievements":
      return (
        <PlaceholderEditor
          title="Achievements"
          description="Show awards, certifications, competitions, organizations, dates, descriptions, and links."
        />
      );

    case "contact":
      return (
        <PlaceholderEditor
          title="Connect With Me"
          description="Customize email, website, social profiles, location, and contact links."
        />
      );

    case "socials":
      return (
        <PlaceholderEditor
          title="Social Links"
          description="Add GitHub, LinkedIn, X, YouTube, Instagram, Kaggle, Hugging Face, ResearchGate, ORCID, and more."
        />
      );

    case "custom":
      return (
        <PlaceholderEditor
          title={section.title}
          description="Create a completely custom README section using Markdown."
        />
      );

    default:
      return (
        <PlaceholderEditor
          title={section.title}
          description="Customize this README section."
        />
      );
  }
}

/* -------------------------------------------------------------------------- */
/* Temporary editor placeholder                                               */
/* -------------------------------------------------------------------------- */

function PlaceholderEditor({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Section editor
        </p>

        <h3 className="mt-1 text-lg font-semibold">
          {title}
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="rounded-xl border bg-muted/20 p-5">
        <p className="text-sm font-medium">
          Dedicated editor coming next
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          The section structure is already supported by the generator.
          A dedicated visual editor will control these options here.
        </p>
      </div>
    </div>
  );
}
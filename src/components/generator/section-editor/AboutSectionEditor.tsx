"use client";

import type { GeneratorSection } from "@/stores/generator-store";

interface Props {
  section: GeneratorSection;
  onUpdate: (
    id: string,
    updates: Partial<GeneratorSection>,
  ) => void;
  onToggle: (id: string) => void;
}

export default function AboutSectionEditor({
  section,
  onUpdate,
  onToggle,
}: Props) {
  return (
    <SectionEditor
      section={section}
      onUpdate={onUpdate}
      onToggle={onToggle}
      description="Describe yourself, your background, location, company, or interests."
    />
  );
}

function SectionEditor({
  section,
  onUpdate,
  onToggle,
  description,
}: Props & { description: string }) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        {description}
      </p>

      <EditorFields
        section={section}
        onUpdate={onUpdate}
      />

      <button
        type="button"
        onClick={() => onToggle(section.id)}
        className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
      >
        {section.enabled ? "Disable" : "Enable"}
      </button>
    </div>
  );
}

function EditorFields({
  section,
  onUpdate,
}: {
  section: GeneratorSection;
  onUpdate: (
    id: string,
    updates: Partial<GeneratorSection>,
  ) => void;
}) {
  return (
    <>
      <div>
        <label
          htmlFor={`title-${section.id}`}
          className="text-sm font-medium"
        >
          Section title
        </label>

        <input
          id={`title-${section.id}`}
          value={section.title}
          onChange={(event) =>
            onUpdate(section.id, {
              title: event.target.value,
            })
          }
          className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label
          htmlFor={`content-${section.id}`}
          className="text-sm font-medium"
        >
          Content
        </label>

        <textarea
          id={`content-${section.id}`}
          value={section.content ?? ""}
          onChange={(event) =>
            onUpdate(section.id, {
              content: event.target.value,
            })
          }
          rows={12}
          className="mt-2 w-full resize-y rounded-md border bg-background p-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </>
  );
}
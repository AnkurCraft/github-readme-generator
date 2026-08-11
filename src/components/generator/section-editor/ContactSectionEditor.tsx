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

export default function ContactSectionEditor({
  section,
  onUpdate,
  onToggle,
}: Props) {
  return (
    <BasicSectionEditor
      section={section}
      onUpdate={onUpdate}
      onToggle={onToggle}
      description="Customize your website, social links, GitHub link, and other contact information."
    />
  );
}

function BasicSectionEditor({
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

      <input
        value={section.title}
        onChange={(event) =>
          onUpdate(section.id, {
            title: event.target.value,
          })
        }
        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        aria-label="Section title"
      />

      <textarea
        value={section.content ?? ""}
        onChange={(event) =>
          onUpdate(section.id, {
            content: event.target.value,
          })
        }
        rows={12}
        className="w-full resize-y rounded-md border bg-background p-3 text-sm leading-6"
        aria-label="Section content"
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
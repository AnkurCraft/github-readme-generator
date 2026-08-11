"use client";

import type { GeneratorSection } from "@/stores/generator-store";

interface HeaderSectionEditorProps {
  section: GeneratorSection;
  onUpdate: (
    updates: Partial<GeneratorSection>,
  ) => void;
}

export default function HeaderSectionEditor({
  section,
  onUpdate,
}: HeaderSectionEditorProps) {
  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="header-section-title"
          className="text-sm font-medium"
        >
          Section title
        </label>

        <input
          id="header-section-title"
          value={section.title}
          onChange={(event) =>
            onUpdate({
              title: event.target.value,
            })
          }
          className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label
          htmlFor="header-section-content"
          className="text-sm font-medium"
        >
          Header content
        </label>

        <textarea
          id="header-section-content"
          value={section.content ?? ""}
          onChange={(event) =>
            onUpdate({
              content: event.target.value,
            })
          }
          rows={10}
          placeholder="Write your profile header..."
          className="mt-2 w-full resize-y rounded-md border bg-background p-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-xs font-medium">
          Section type
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Header
        </p>

        <p className="mt-3 text-xs text-muted-foreground">
          This section controls the main introduction
          displayed at the top of your GitHub profile
          README.
        </p>
      </div>
    </div>
  );
}
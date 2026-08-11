"use client";

import { useGeneratorStore } from "@/stores/generator-store";
import {
  TEMPLATE_REGISTRY,
  type TemplateMetadata,
} from "@/lib/templates/registry";

export default function TemplatePicker() {
  const selectedTemplateId = useGeneratorStore(
    (state) => state.templateId,
  );

  const applyTemplate = useGeneratorStore(
    (state) => state.applyTemplate,
  );

  return (
    <section
      aria-labelledby="template-picker-title"
      className="mb-6 rounded-xl border bg-card p-5"
    >
      <div className="mb-5">
        <h2
          id="template-picker-title"
          className="text-lg font-semibold"
        >
          Choose a template
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Pick a layout for your GitHub profile README.
          Your profile data will be used to populate the
          selected template.
        </p>
      </div>

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        role="list"
        aria-label="Template options"
      >
        {TEMPLATE_REGISTRY.map(
          (template: TemplateMetadata) => {
            const isSelected =
              selectedTemplateId === template.id;

            return (
              <article
                key={template.id}
                role="listitem"
                className={[
                  "group flex h-full flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all",
                  isSelected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50 hover:shadow-md",
                ].join(" ")}
              >
                <div
                  className="relative aspect-[16/10] overflow-hidden border-b bg-muted"
                  aria-label={`${template.name} preview`}
                >
                  <img
                    src={template.previewThumbnailPath}
                    alt={`${template.name} template preview`}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />

                  {isSelected && (
                    <span className="absolute right-2 top-2 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground shadow-sm">
                      Selected
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-4 p-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold leading-tight">
                      {template.name}
                    </h3>

                    <p className="text-sm leading-5 text-muted-foreground">
                      {template.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      applyTemplate(template.id)
                    }
                    className={[
                      "mt-auto inline-flex h-9 w-full items-center justify-center rounded-md px-4 text-sm font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isSelected
                        ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                        : "bg-primary text-primary-foreground hover:bg-primary/90",
                    ].join(" ")}
                  >
                    {isSelected
                      ? "Using this"
                      : "Use template"}
                  </button>
                </div>
              </article>
            );
          },
        )}
      </div>
    </section>
  );
}
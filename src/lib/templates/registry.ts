export interface TemplateMetadata {
  id: string;
  name: string;
  description: string;
  previewThumbnailPath: string;
}

export const TEMPLATE_REGISTRY: TemplateMetadata[] = [
  {
    id: "minimal",
    name: "Minimal",
    description:
      "A clean and focused profile README with essential information and a simple layout.",
    previewThumbnailPath: "/templates/minimal.png",
  },
  {
    id: "modern",
    name: "Modern",
    description:
      "A polished developer profile with a balanced layout for showcasing your skills, stats, projects, and links.",
    previewThumbnailPath: "/templates/modern.png",
  },
  {
    id: "developer-stats",
    name: "Developer Stats",
    description:
      "A data-focused profile that puts GitHub activity, statistics, languages, and projects front and center.",
    previewThumbnailPath: "/templates/developer-stats.png",
  },
  {
    id: "card-grid",
    name: "Card Grid",
    description:
      "A structured profile layout using cards to organize projects, skills, statistics, and social links.",
    previewThumbnailPath: "/templates/card-grid.png",
  },
  {
    id: "oss-maintainer",
    name: "OSS Maintainer",
    description:
      "A profile designed for open-source maintainers with emphasis on projects, contributions, technologies, and community links.",
    previewThumbnailPath: "/templates/oss-maintainer.png",
  },
];

export function getTemplateById(
  id: string,
): TemplateMetadata | undefined {
  return TEMPLATE_REGISTRY.find(
    (template) => template.id === id,
  );
}
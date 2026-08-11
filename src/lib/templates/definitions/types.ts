import type { ProfileBundle } from "@/types/github";

export interface TemplateSectionDefinition {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  order: number;
  content?: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  createSections: (
    profileBundle: ProfileBundle,
  ) => TemplateSectionDefinition[];
}
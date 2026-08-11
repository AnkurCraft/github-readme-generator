import { animatedHeaderTemplate } from "./animated-header";
import { cardGridTemplate } from "./card-grid";
import { developerStatsTemplate } from "./developer-stats";
import { minimalTemplate } from "./minimal";
import { modernTemplate } from "./modern";
import { ossMaintainerTemplate } from "./oss-maintainer";

import type {
  TemplateDefinition,
  TemplateSectionDefinition,
} from "./types";

export const TEMPLATE_DEFINITIONS: readonly TemplateDefinition[] = [
  minimalTemplate,
  modernTemplate,
  developerStatsTemplate,
  cardGridTemplate,
  ossMaintainerTemplate,
  animatedHeaderTemplate,
];

export function getTemplateDefinition(
  id: string,
): TemplateDefinition | undefined {
  return TEMPLATE_DEFINITIONS.find(
    (template) => template.id === id,
  );
}

export {
  animatedHeaderTemplate,
  cardGridTemplate,
  developerStatsTemplate,
  minimalTemplate,
  modernTemplate,
  ossMaintainerTemplate,
};

export type {
  TemplateDefinition,
  TemplateSectionDefinition,
};
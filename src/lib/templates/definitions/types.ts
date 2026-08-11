import type { ProfileBundle } from "@/types/github";

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

export type HeaderAlignment =
  | "left"
  | "center"
  | "right";

export type HeaderHeadingLevel =
  | "h1"
  | "h2"
  | "h3";

export type HeaderAvatarSource =
  | "github"
  | "custom";

export type HeaderStyle =
  | "classic"
  | "modern"
  | "minimal"
  | "creative"
  | "developer"
  | "researcher"
  | "cybersecurity"
  | "ai";

export type HeaderAnimation =
  | "none"
  | "typing"
  | "typing-loop"
  | "fade"
  | "slide"
  | "bounce";

export type HeaderMediaType =
  | "none"
  | "image"
  | "gif";

/* -------------------------------------------------------------------------- */
/* Fonts                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Fonts supported by generated assets.
 *
 * These are intentionally curated instead of allowing arbitrary fonts.
 * A README cannot reliably load every font installed on a user's machine.
 */
export type HeaderFont =
  | "Inter"
  | "Roboto"
  | "Open Sans"
  | "Lato"
  | "Montserrat"
  | "Poppins"
  | "Raleway"
  | "Nunito"
  | "Ubuntu"
  | "Merriweather"
  | "Playfair Display"
  | "Fira Code"
  | "JetBrains Mono"
  | "Source Code Pro"
  | "Space Mono"
  | "IBM Plex Mono"
  | "DM Sans"
  | "Manrope"
  | "Outfit"
  | "Plus Jakarta Sans"
  | "Work Sans"
  | "Rubik"
  | "Quicksand"
  | "Mulish"
  | "Oswald"
  | "Bebas Neue"
  | "Bitter"
  | "Libre Baskerville"
  | "Roboto Slab"
  | "Roboto Mono"
  | "IBM Plex Sans"
  | "IBM Plex Serif"
  | "Source Sans 3"
  | "Source Serif 4"
  | "Noto Sans"
  | "Noto Serif"
  | "Inconsolata"
  | "Ubuntu Mono"
  | "Cascadia Code"
  | "monospace";

/* -------------------------------------------------------------------------- */
/* Header configuration                                                        */
/* -------------------------------------------------------------------------- */

export interface HeaderConfig {
  greeting: string;

  tagline: string;

  quote: string;

  showQuote: boolean;

  headingLevel: HeaderHeadingLevel;

  alignment: HeaderAlignment;

  showAvatar: boolean;

  avatarSource: HeaderAvatarSource;

  customAvatarUrl: string;

  avatarSize: number;

  /**
   * Static / animated tagline
   */
  typingEnabled: boolean;

  typingLines: string[];

  typingFont: HeaderFont | string;

  typingSize: number;

  typingPause: number;

  typingColor: string;

  typingWidth: number;

  staticFallback: string;

  animation: HeaderAnimation;

  animationSpeed: number;

  animationLoop: boolean;

  /**
   * Header image / GIF
   */
  mediaType: HeaderMediaType;

  mediaUrl: string;

  mediaAlt: string;

  mediaWidth: number;

  mediaHeight: number;

  /**
   * Header styling
   */
  headerStyle: HeaderStyle;
}

/* -------------------------------------------------------------------------- */
/* Stats                                                                      */
/* -------------------------------------------------------------------------- */

export type StatsDisplayMode =
  | "text"
  | "cards"
  | "graph"
  | "both";

export type StatsLayout =
  | "cards"
  | "grid"
  | "compact"
  | "github-cards"
  | "horizontal"
  | "vertical";

export type StatsTheme =
  | "default"
  | "dark"
  | "radical"
  | "tokyonight"
  | "dracula"
  | "merko"
  | "gruvbox"
  | "onedark"
  | "cobalt"
  | "synthwave"
  | "highcontrast";

export type StatsGraphType =
  | "overview"
  | "contributions"
  | "activity"
  | "languages"
  | "streak";

/* -------------------------------------------------------------------------- */
/* Stats configuration                                                         */
/* -------------------------------------------------------------------------- */

export interface StatsConfig {
  /**
   * Main output mode.
   *
   * "both" is the recommended default:
   * text statistics + visual graphs/cards.
   */
  displayMode: StatsDisplayMode;

  showText: boolean;

  showGraphs: boolean;

  showCards: boolean;

  showOverview: boolean;

  showStars: boolean;

  showFollowers: boolean;

  showFollowing: boolean;

  showRepositories: boolean;

  showContributions: boolean;

  showCommits: boolean;

  showPullRequests: boolean;

  showIssues: boolean;

  showLanguages: boolean;

  showStreak: boolean;

  showActivityGraph: boolean;

  showContributionGraph: boolean;

  graphType: StatsGraphType;

  layout: StatsLayout;

  theme: StatsTheme;

  compact: boolean;

  hideBorder: boolean;
}

/* -------------------------------------------------------------------------- */
/* Skills                                                                     */
/* -------------------------------------------------------------------------- */

export type SkillsLayout =
  | "icons"
  | "badges"
  | "grid"
  | "categorized"
  | "compact"
  | "marquee";

export interface SkillItem {
  name: string;

  icon?: string;

  color?: string;

  category?: string;

  proficiency?: number;

  /**
   * Optional official/simple-icons slug.
   *
   * Examples:
   * python
   * cpp
   * javascript
   * typescript
   * react
   * nextdotjs
   * docker
   * git
   */
  iconSlug?: string;

  url?: string;
}

export interface SkillsConfig {
  layout: SkillsLayout;

  showCategories: boolean;

  showProficiency: boolean;

  automatic: boolean;

  items: SkillItem[];
}

/* -------------------------------------------------------------------------- */
/* Education                                                                  */
/* -------------------------------------------------------------------------- */

export interface EducationItem {
  institution: string;

  degree?: string;

  field?: string;

  startYear?: string;

  endYear?: string;

  description?: string;

  logoUrl?: string;

  location?: string;

  url?: string;
}

export interface EducationConfig {
  automatic: boolean;

  items: EducationItem[];

  showLogos: boolean;

  showLocation: boolean;

  showDates: boolean;
}

/* -------------------------------------------------------------------------- */
/* Experience                                                                 */
/* -------------------------------------------------------------------------- */

export interface ExperienceItem {
  company: string;

  role: string;

  startDate?: string;

  endDate?: string;

  description?: string;

  location?: string;

  logoUrl?: string;

  technologies?: string[];

  url?: string;

  current?: boolean;
}

export interface ExperienceConfig {
  automatic: boolean;

  items: ExperienceItem[];

  showLogos: boolean;

  showLocation: boolean;

  showDates: boolean;

  showTechnologies: boolean;
}

/* -------------------------------------------------------------------------- */
/* Projects                                                                   */
/* -------------------------------------------------------------------------- */

export type ProjectsLayout =
  | "cards"
  | "grid"
  | "list"
  | "featured"
  | "compact";

export interface ProjectItem {
  name: string;

  description?: string;

  url?: string;

  homepage?: string;

  stars?: number;

  forks?: number;

  language?: string;

  topics?: string[];

  featured?: boolean;

  private?: boolean;

  updatedAt?: string;
}

export interface ProjectsConfig {
  layout: ProjectsLayout;

  automatic: boolean;

  maxProjects: number;

  showStars: boolean;

  showForks: boolean;

  showLanguage: boolean;

  showTopics: boolean;

  showDescription: boolean;

  items: ProjectItem[];
}

/* -------------------------------------------------------------------------- */
/* Social links                                                               */
/* -------------------------------------------------------------------------- */

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "twitter"
  | "x"
  | "youtube"
  | "instagram"
  | "facebook"
  | "email"
  | "website"
  | "discord"
  | "medium"
  | "dev"
  | "stackoverflow"
  | "kaggle"
  | "huggingface"
  | "researchgate"
  | "orcid"
  | "custom";

export interface SocialLink {
  platform: SocialPlatform;

  label: string;

  url: string;

  icon?: string;

  iconSlug?: string;
}

export interface SocialConfig {
  automatic: boolean;

  showLabels: boolean;

  showIcons: boolean;

  items: SocialLink[];
}

/* -------------------------------------------------------------------------- */
/* Achievements                                                               */
/* -------------------------------------------------------------------------- */

export interface AchievementItem {
  title: string;

  organization?: string;

  description?: string;

  year?: string;

  url?: string;

  icon?: string;

  iconSlug?: string;
}

export interface AchievementsConfig {
  automatic: boolean;

  items: AchievementItem[];

  showOrganization: boolean;

  showYear: boolean;

  showIcons: boolean;
}

/* -------------------------------------------------------------------------- */
/* Activity                                                                   */
/* -------------------------------------------------------------------------- */

export type ActivityLayout =
  | "graph"
  | "calendar"
  | "heatmap"
  | "compact";

export interface ActivityConfig {
  layout: ActivityLayout;

  showContributionGraph: boolean;

  showActivityGraph: boolean;

  showStreak: boolean;

  showRecentActivity: boolean;

  theme: StatsTheme;

  showLegend: boolean;
}

/* -------------------------------------------------------------------------- */
/* Contact                                                                    */
/* -------------------------------------------------------------------------- */

export interface ContactConfig {
  showEmail: boolean;

  showWebsite: boolean;

  showSocials: boolean;

  showLocation: boolean;

  automatic: boolean;
}

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

export type AboutTone =
  | "professional"
  | "friendly"
  | "technical"
  | "creative"
  | "research";

export interface AboutConfig {
  automatic: boolean;

  showBio: boolean;

  showLocation: boolean;

  showCompany: boolean;

  showWebsite: boolean;

  showAvatar: boolean;

  tone: AboutTone;
}

/* -------------------------------------------------------------------------- */
/* Custom section                                                             */
/* -------------------------------------------------------------------------- */

export interface CustomSectionConfig {
  icon?: string;

  title?: string;

  automatic: boolean;

  markdown?: string;

  data?: Record<string, unknown>;
}

/* -------------------------------------------------------------------------- */
/* Union of section configurations                                            */
/* -------------------------------------------------------------------------- */

export type SectionConfig =
  | HeaderConfig
  | StatsConfig
  | SkillsConfig
  | EducationConfig
  | ExperienceConfig
  | ProjectsConfig
  | SocialConfig
  | AchievementsConfig
  | ActivityConfig
  | ContactConfig
  | AboutConfig
  | CustomSectionConfig;

/* -------------------------------------------------------------------------- */
/* Section types                                                              */
/* -------------------------------------------------------------------------- */

export type TemplateSectionType =
  | "header"
  | "about"
  | "stats"
  | "activity"
  | "projects"
  | "languages"
  | "skills"
  | "education"
  | "experience"
  | "achievements"
  | "contact"
  | "socials"
  | "custom";

/* -------------------------------------------------------------------------- */
/* Template section                                                           */
/* -------------------------------------------------------------------------- */

export interface TemplateSectionDefinition {
  id: string;

  type: TemplateSectionType | string;

  title: string;

  enabled: boolean;

  order: number;

  content?: string;

  config?: SectionConfig;
}

/* -------------------------------------------------------------------------- */
/* Template definition                                                        */
/* -------------------------------------------------------------------------- */

export interface TemplateDefinition {
  id: string;

  name: string;

  description: string;

  createSections: (
    profileBundle: ProfileBundle,
  ) => TemplateSectionDefinition[];
}


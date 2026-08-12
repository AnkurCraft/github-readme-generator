"use client";

/* eslint-disable @next/next/no-img-element */

import { useMemo } from "react";

import {
  DEFAULT_HEADER_CONFIG,
  useGeneratorStore,
  type GeneratorSection,
  type HeaderAlignment,
  type HeaderAnimation,
  type HeaderFont,
  type HeaderHeadingLevel,
  type HeaderMediaType,
  type HeaderStyle,
} from "@/stores/generator-store";

import type { HeaderConfig } from "@/lib/templates/definitions/types";

interface HeaderSectionEditorProps {
  section: GeneratorSection;
}

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const FONT_OPTIONS: HeaderFont[] = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Raleway",
  "Nunito",
  "Ubuntu",
  "Merriweather",
  "Playfair Display",
  "Fira Code",
  "JetBrains Mono",
  "Source Code Pro",
  "Space Mono",
  "IBM Plex Mono",
  "DM Sans",
  "Manrope",
  "Outfit",
  "Plus Jakarta Sans",
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function updateLines(
  lines: string[],
  index: number,
  value: string,
): string[] {
  return lines.map((line, lineIndex) =>
    lineIndex === index ? value : line,
  );
}

/**
 * Accept normal direct image URLs.
 *
 * We intentionally do NOT require the URL to end with .png/.jpg/etc.
 * Many image/CDN services return images through URLs containing query
 * parameters or dynamic paths.
 */
function isValidImageUrl(value: string | undefined): boolean {
  if (!value) {
    return false;
  }

  const trimmed = value.trim();

  if (!/^https?:\/\//i.test(trimmed)) {
    return false;
  }

  try {
    const url = new URL(trimmed);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

/**
 * Basic image URL normalization.
 *
 * Users sometimes paste Markdown:
 *
 * ![alt](https://example.com/image.png)
 *
 * or:
 *
 * [https://example.com/image.png](https://example.com/image.png)
 *
 * We extract the actual URL so previews work.
 */
function normalizeImageUrl(value: string): string {
  const trimmed = value.trim();

  const markdownImageMatch = trimmed.match(
    /^!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/i,
  );

  if (markdownImageMatch?.[1]) {
    return markdownImageMatch[1];
  }

  const markdownLinkMatch = trimmed.match(
    /^\[https?:\/\/[^\]]+\]\((https?:\/\/[^)\s]+)\)$/i,
  );

  if (markdownLinkMatch?.[1]) {
    return markdownLinkMatch[1];
  }

  return trimmed;
}

/* -------------------------------------------------------------------------- */
/* HeaderSectionEditor                                                        */
/* -------------------------------------------------------------------------- */

export default function HeaderSectionEditor({
  section,
}: HeaderSectionEditorProps) {
  const profileBundle = useGeneratorStore(
    (state) => state.profileBundle,
  );

  const updateHeaderConfig = useGeneratorStore(
    (state) => state.updateHeaderConfig,
  );

  /* ------------------------------------------------------------------------ */
  /* Normalize configuration                                                  */
  /* ------------------------------------------------------------------------ */

  const config: HeaderConfig = {
    ...DEFAULT_HEADER_CONFIG,
    ...(section.config as Partial<HeaderConfig> | undefined),
    typingLines: [
      ...(
        (section.config as Partial<HeaderConfig> | undefined)
          ?.typingLines ??
        DEFAULT_HEADER_CONFIG.typingLines
      ),
    ],
  };

  /* ------------------------------------------------------------------------ */
  /* Avatar                                                                   */
  /* ------------------------------------------------------------------------ */

  const profileAvatar =
    profileBundle?.user.avatarUrl ?? "";

  const customAvatarUrl = normalizeImageUrl(
    config.customAvatarUrl ?? "",
  );

  const avatarUrl =
    config.avatarSource === "custom"
      ? customAvatarUrl
      : profileAvatar;

  const avatarIsValid =
    isValidImageUrl(avatarUrl);

  /* ------------------------------------------------------------------------ */
  /* Header media                                                             */
  /* ------------------------------------------------------------------------ */

  const normalizedMediaUrl = normalizeImageUrl(
    config.mediaUrl ?? "",
  );

  const mediaIsValid =
    isValidImageUrl(normalizedMediaUrl);

  /* ------------------------------------------------------------------------ */
  /* Preview heading                                                          */
  /* ------------------------------------------------------------------------ */

  const headingPreview = useMemo(() => {
    const Tag = config.headingLevel;

    const alignmentClass =
      config.alignment === "center"
        ? "text-center"
        : config.alignment === "right"
          ? "text-right"
          : "text-left";

    return (
      <Tag
        className={[
          "text-xl font-bold",
          alignmentClass,
        ].join(" ")}
      >
        {config.greeting || "Hi 👋, I'm"}
      </Tag>
    );
  }, [
    config.greeting,
    config.headingLevel,
    config.alignment,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Update helper                                                            */
  /* ------------------------------------------------------------------------ */

  const update = (
    updates: Partial<HeaderConfig>,
  ) => {
    updateHeaderConfig(
      section.id,
      updates,
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Typing lines                                                             */
  /* ------------------------------------------------------------------------ */

  const addTypingLine = () => {
    update({
      typingLines: [
        ...config.typingLines,
        "",
      ],
    });
  };

  const removeTypingLine = (
    index: number,
  ) => {
    if (
      config.typingLines.length <= 1
    ) {
      return;
    }

    update({
      typingLines:
        config.typingLines.filter(
          (_, lineIndex) =>
            lineIndex !== index,
        ),
    });
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------------ */}
      {/* Greeting                                                           */}
      {/* ------------------------------------------------------------------ */}

      <div>
        <label
          htmlFor="header-greeting"
          className="text-sm font-medium"
        >
          Greeting
        </label>

        <input
          id="header-greeting"
          value={config.greeting}
          onChange={(event) =>
            update({
              greeting:
                event.target.value,
            })
          }
          placeholder="Hi 👋, I'm Ankur Goswami"
          className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <p className="mt-1 text-xs text-muted-foreground">
          The main introduction at the top
          of your README.
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Tagline                                                            */}
      {/* ------------------------------------------------------------------ */}

      <div>
        <label
          htmlFor="header-tagline"
          className="text-sm font-medium"
        >
          Tagline
        </label>

        <input
          id="header-tagline"
          value={config.tagline}
          onChange={(event) =>
            update({
              tagline:
                event.target.value,
            })
          }
          placeholder="Cybersecurity Engineer | AI Researcher"
          className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <p className="mt-1 text-xs text-muted-foreground">
          A short professional description.
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Quote                                                              */}
      {/* ------------------------------------------------------------------ */}

      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">
              Quote
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Add an optional quote below your
              introduction.
            </p>
          </div>

          <button
            type="button"
            aria-label={
              config.showQuote
                ? "Disable quote"
                : "Enable quote"
            }
            onClick={() =>
              update({
                showQuote:
                  !config.showQuote,
              })
            }
            className={[
              "relative h-6 w-11 rounded-full p-0.5 transition-colors",
              config.showQuote
                ? "bg-primary"
                : "bg-muted",
            ].join(" ")}
          >
            <span
              className={[
                "block h-5 w-5 rounded-full bg-background shadow transition-transform",
                config.showQuote
                  ? "translate-x-5"
                  : "translate-x-0",
              ].join(" ")}
            />
          </button>
        </div>

        {config.showQuote && (
          <input
            value={config.quote}
            onChange={(event) =>
              update({
                quote:
                  event.target.value,
              })
            }
            placeholder="Build things that matter."
            className="mt-4 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Alignment + heading                                                */}
      {/* ------------------------------------------------------------------ */}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium">
            Alignment
          </label>

          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                "left",
                "center",
                "right",
              ] as HeaderAlignment[]
            ).map((alignment) => (
              <button
                key={alignment}
                type="button"
                onClick={() =>
                  update({
                    alignment,
                  })
                }
                className={[
                  "rounded-md border px-3 py-2 text-xs font-medium capitalize transition",
                  config.alignment ===
                  alignment
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-muted",
                ].join(" ")}
              >
                {alignment}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="header-heading"
            className="text-sm font-medium"
          >
            Greeting heading
          </label>

          <select
            id="header-heading"
            value={config.headingLevel}
            onChange={(event) =>
              update({
                headingLevel:
                  event.target
                    .value as HeaderHeadingLevel,
              })
            }
            className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="h1">
              H1 — Large
            </option>

            <option value="h2">
              H2 — Medium
            </option>

            <option value="h3">
              H3 — Small
            </option>
          </select>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Header style                                                        */}
      {/* ------------------------------------------------------------------ */}

      <div>
        <label
          htmlFor="header-style"
          className="text-sm font-medium"
        >
          Header style
        </label>

        <select
          id="header-style"
          value={config.headerStyle}
          onChange={(event) =>
            update({
              headerStyle:
                event.target
                  .value as HeaderStyle,
            })
          }
          className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          <option value="classic">
            Classic
          </option>

          <option value="modern">
            Modern
          </option>

          <option value="minimal">
            Minimal
          </option>

          <option value="creative">
            Creative
          </option>

          <option value="developer">
            Developer
          </option>

          <option value="researcher">
            Researcher
          </option>

          <option value="cybersecurity">
            Cybersecurity
          </option>

          <option value="ai">
            AI
          </option>
        </select>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Avatar                                                             */}
      {/* ------------------------------------------------------------------ */}

      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">
              Avatar
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Add a profile image to your
              header.
            </p>
          </div>

          <button
            type="button"
            aria-label={
              config.showAvatar
                ? "Disable avatar"
                : "Enable avatar"
            }
            onClick={() =>
              update({
                showAvatar:
                  !config.showAvatar,
              })
            }
            className={[
              "relative h-6 w-11 rounded-full p-0.5 transition-colors",
              config.showAvatar
                ? "bg-primary"
                : "bg-muted",
            ].join(" ")}
          >
            <span
              className={[
                "block h-5 w-5 rounded-full bg-background shadow transition-transform",
                config.showAvatar
                  ? "translate-x-5"
                  : "translate-x-0",
              ].join(" ")}
            />
          </button>
        </div>

        {config.showAvatar && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  update({
                    avatarSource:
                      "github",
                  })
                }
                className={[
                  "rounded-md border px-3 py-2 text-xs font-medium",
                  config.avatarSource ===
                  "github"
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-muted",
                ].join(" ")}
              >
                GitHub avatar
              </button>

              <button
                type="button"
                onClick={() =>
                  update({
                    avatarSource:
                      "custom",
                  })
                }
                className={[
                  "rounded-md border px-3 py-2 text-xs font-medium",
                  config.avatarSource ===
                  "custom"
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:bg-muted",
                ].join(" ")}
              >
                Custom URL
              </button>
            </div>

            {config.avatarSource ===
              "custom" && (
              <div>
                <input
                  value={
                    config.customAvatarUrl
                  }
                  onChange={(event) =>
                    update({
                      customAvatarUrl:
                        event.target.value,
                    })
                  }
                  placeholder="https://example.com/avatar.png"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />

                <p className="mt-1 text-xs text-muted-foreground">
                  Use a direct HTTPS image
                  URL, not a Google Images
                  search-result URL.
                </p>
              </div>
            )}

            {avatarIsValid && (
              <div className="flex items-center gap-3 rounded-md bg-muted/40 p-3">
                <img
                  src={avatarUrl}
                  alt="Header avatar preview"
                  className="h-12 w-12 rounded-full object-cover"
                />

                <div>
                  <p className="text-xs font-medium">
                    Avatar preview
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Direct image URL detected.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Typing / animation                                                 */}
      {/* ------------------------------------------------------------------ */}

      <div className="rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">
            Animation
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Add an animated effect to your
            header.
          </p>
        </div>

        <div className="mt-4">
          <label
            htmlFor="header-animation"
            className="text-sm font-medium"
          >
            Animation type
          </label>

          <select
            id="header-animation"
            value={config.animation}
            onChange={(event) =>
              update({
                animation:
                  event.target
                    .value as HeaderAnimation,
              })
            }
            className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="none">
              None
            </option>

            <option value="typing">
              Typing
            </option>

            <option value="typing-loop">
              Typing Loop
            </option>

            <option value="fade">
              Fade
            </option>

            <option value="slide">
              Slide
            </option>

            <option value="bounce">
              Bounce
            </option>
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 rounded-md bg-muted/30 p-3">
          <div>
            <p className="text-sm font-medium">
              Enable typing banner
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              When enabled, the typing content
              replaces the normal tagline in
              the live header.
            </p>
          </div>

          <button
            type="button"
            aria-label={
              config.typingEnabled
                ? "Disable typing effect"
                : "Enable typing effect"
            }
            onClick={() =>
              update({
                typingEnabled:
                  !config.typingEnabled,
              })
            }
            className={[
              "relative h-6 w-11 rounded-full p-0.5 transition-colors",
              config.typingEnabled
                ? "bg-primary"
                : "bg-muted",
            ].join(" ")}
          >
            <span
              className={[
                "block h-5 w-5 rounded-full bg-background shadow transition-transform",
                config.typingEnabled
                  ? "translate-x-5"
                  : "translate-x-0",
              ].join(" ")}
            />
          </button>
        </div>

        {config.typingEnabled && (
          <div className="mt-5 space-y-4">
            {/* Typing lines */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium">
                  Typing lines
                </label>

                <button
                  type="button"
                  onClick={
                    addTypingLine
                  }
                  className="rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                >
                  + Add line
                </button>
              </div>

              <div className="space-y-2">
                {config.typingLines.map(
                  (
                    line,
                    index,
                  ) => (
                    <div
                      key={index}
                      className="flex gap-2"
                    >
                      <input
                        value={line}
                        onChange={(event) =>
                          update({
                            typingLines:
                              updateLines(
                                config.typingLines,
                                index,
                                event.target
                                  .value,
                              ),
                          })
                        }
                        placeholder={`Typing line ${index + 1}`}
                        className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeTypingLine(
                            index,
                          )
                        }
                        disabled={
                          config.typingLines
                            .length <=
                          1
                        }
                        className="rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-40"
                        aria-label={`Remove typing line ${index + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Font */}
            <div>
              <label
                htmlFor="typing-font"
                className="text-sm font-medium"
              >
                Font
              </label>

              <select
                id="typing-font"
                value={
                  config.typingFont
                }
                onChange={(event) =>
                  update({
                    typingFont:
                      event.target
                        .value as HeaderFont,
                  })
                }
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                {FONT_OPTIONS.map(
                  (font) => (
                    <option
                      key={font}
                      value={font}
                    >
                      {font}
                    </option>
                  ),
                )}
              </select>

              <p className="mt-1 text-xs text-muted-foreground">
                20 carefully selected fonts
                for developer, research,
                creative, and professional
                profiles.
              </p>
            </div>

            {/* Size / pause */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">
                  Size
                </label>

                <input
                  type="number"
                  min={12}
                  max={64}
                  value={
                    config.typingSize
                  }
                  onChange={(event) =>
                    update({
                      typingSize:
                        Number(
                          event.target
                            .value,
                        ) || 32,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Pause (ms)
                </label>

                <input
                  type="number"
                  min={500}
                  max={10000}
                  step={100}
                  value={
                    config.typingPause
                  }
                  onChange={(event) =>
                    update({
                      typingPause:
                        Number(
                          event.target
                            .value,
                        ) || 2000,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
            </div>

            {/* Width / color */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">
                  Width
                </label>

                <input
                  type="number"
                  min={300}
                  max={1200}
                  step={50}
                  value={
                    config.typingWidth
                  }
                  onChange={(event) =>
                    update({
                      typingWidth:
                        Number(
                          event.target
                            .value,
                        ) || 700,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Text color
                </label>

                <input
                  value={
                    config.typingColor
                  }
                  onChange={(event) =>
                    update({
                      typingColor:
                        event.target.value,
                    })
                  }
                  placeholder="FFFFFF"
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
            </div>

            {/* Speed / loop */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">
                  Animation speed
                </label>

                <input
                  type="number"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={
                    config.animationSpeed
                  }
                  onChange={(event) =>
                    update({
                      animationSpeed:
                        Number(
                          event.target
                            .value,
                        ) || 1,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />

                <p className="mt-1 text-xs text-muted-foreground">
                  Higher values make the
                  animation faster.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">
                  Loop
                </label>

                <button
                  type="button"
                  onClick={() =>
                    update({
                      animationLoop:
                        !config.animationLoop,
                    })
                  }
                  className={[
                    "mt-2 flex h-10 w-full items-center justify-between rounded-md border px-3 text-sm",
                    config.animationLoop
                      ? "border-primary bg-primary/10 text-primary"
                      : "hover:bg-muted",
                  ].join(" ")}
                >
                  <span>
                    Repeat animation
                  </span>

                  <span>
                    {config.animationLoop
                      ? "On"
                      : "Off"}
                  </span>
                </button>
              </div>
            </div>

            {/* Static fallback */}
            <div>
              <label className="text-sm font-medium">
                Static fallback
              </label>

              <input
                value={
                  config.staticFallback
                }
                onChange={(event) =>
                  update({
                    staticFallback:
                      event.target.value,
                  })
                }
                placeholder="Imagination >>> Knowledge"
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />

              <p className="mt-1 text-xs text-muted-foreground">
                Used only when the generated
                animation cannot load.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Header media                                                       */}
      {/* ------------------------------------------------------------------ */}

      <div className="rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">
            Header media
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Add an optional image or GIF to
            your profile header.
          </p>
        </div>

        <div className="mt-4">
          <label
            htmlFor="header-media-type"
            className="text-sm font-medium"
          >
            Media type
          </label>

          <select
            id="header-media-type"
            value={config.mediaType}
            onChange={(event) =>
              update({
                mediaType:
                  event.target
                    .value as HeaderMediaType,
              })
            }
            className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="none">
              None
            </option>

            <option value="image">
              Image
            </option>

            <option value="gif">
              GIF
            </option>
          </select>
        </div>

        {config.mediaType !== "none" && (
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium">
                Media URL
              </label>

              <input
                value={
                  config.mediaUrl
                }
                onChange={(event) =>
                  update({
                    mediaUrl:
                      event.target.value,
                  })
                }
                placeholder="https://example.com/header.gif"
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
              />

              <p className="mt-1 text-xs text-muted-foreground">
                Paste the direct image URL.
                Google Images search URLs are
                not direct image URLs.
              </p>
            </div>

            <div>
              <label className="text-sm font-medium">
                Alt text
              </label>

              <input
                value={
                  config.mediaAlt
                }
                onChange={(event) =>
                  update({
                    mediaAlt:
                      event.target.value,
                  })
                }
                placeholder="GitHub profile header"
                className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">
                  Width
                </label>

                <input
                  type="number"
                  min={200}
                  max={1600}
                  value={
                    config.mediaWidth
                  }
                  onChange={(event) =>
                    update({
                      mediaWidth:
                        Number(
                          event.target
                            .value,
                        ) || 800,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Height
                </label>

                <input
                  type="number"
                  min={50}
                  max={800}
                  value={
                    config.mediaHeight
                  }
                  onChange={(event) =>
                    update({
                      mediaHeight:
                        Number(
                          event.target
                            .value,
                        ) || 200,
                    })
                  }
                  className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </div>
            </div>

            {mediaIsValid && (
              <div className="overflow-hidden rounded-md border bg-muted/20 p-3">
                <img
                  src={normalizedMediaUrl}
                  alt={
                    config.mediaAlt ||
                    "Header media preview"
                  }
                  className="mx-auto max-h-48 max-w-full object-contain"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Live header preview                                                */}
      {/* ------------------------------------------------------------------ */}

      <div className="rounded-xl border bg-muted/20 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Live header
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Approximate GitHub README appearance
            </p>
          </div>
        </div>

        <div
          className={[
            "rounded-lg border bg-background p-6",
            config.alignment === "center"
              ? "text-center"
              : config.alignment ===
                  "right"
                ? "text-right"
                : "text-left",
          ].join(" ")}
        >
          {config.mediaType !==
            "none" &&
            mediaIsValid && (
              <img
                src={normalizedMediaUrl}
                alt={
                  config.mediaAlt ||
                  "Header media"
                }
                className="mx-auto mb-5 max-h-48 max-w-full rounded-md object-contain"
              />
            )}

          {config.showAvatar &&
            avatarIsValid && (
              <img
                src={avatarUrl}
                alt=""
                className={[
                  "mb-4 h-20 w-20 rounded-full object-cover",
                  config.alignment ===
                    "center"
                    ? "mx-auto"
                    : config.alignment ===
                        "right"
                      ? "ml-auto"
                      : "",
                ].join(" ")}
              />
            )}

          {headingPreview}

          {/*
           * IMPORTANT:
           *
           * When typing is enabled, the normal tagline is hidden.
           * This prevents:
           *
           * Static tagline
           * +
           * Typing banner
           *
           * from appearing twice.
           */}
          {!config.typingEnabled &&
            config.tagline && (
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                {config.tagline}
              </p>
            )}

          {config.showQuote &&
            config.quote && (
              <p className="mt-3 text-sm italic text-muted-foreground">
                “{config.quote}”
              </p>
            )}

          {config.typingEnabled && (
            <div
              className="mt-5 rounded-md bg-muted/40 px-4 py-3 text-sm"
              style={{
                fontFamily:
                  config.typingFont,
                fontSize:
                  `${Math.min(config.typingSize, 32)}px`,
                color:
                  config.typingColor
                    ? `#${config.typingColor.replace(/^#/, "")}`
                    : undefined,
                maxWidth:
                  `${Math.min(config.typingWidth, 900)}px`,
                marginLeft:
                  config.alignment ===
                  "center"
                    ? "auto"
                    : undefined,
                marginRight:
                  config.alignment ===
                  "center"
                    ? "auto"
                    : undefined,
              }}
            >
              {config.typingLines.find(
                (line) => line.trim().length > 0,
              ) ||
                config.staticFallback ||
                "Typing effect"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { useGeneratorStore } from "@/stores/generator-store";
import { useDebouncedMarkdown } from "@/hooks/use-debounced-markdown";
import { getTemplateDefinition } from "@/lib/templates/definitions";
import type { ProfileBundle } from "@/types/github";

import TemplatePicker from "@/components/generator/template-picker/TemplatePicker";

interface ProfileResponse {
  data?: ProfileBundle;
  error?: string;
  message?: string;
}

type ProfileErrorType =
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "NETWORK"
  | "UNKNOWN";

type WorkspaceTab = "sections" | "edit" | "preview";
type OutputTab = "preview" | "source";

function ProfileSkeleton() {
  return (
    <div
      className="mt-8 space-y-6"
      aria-label="Loading profile"
      aria-busy="true"
    >
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 animate-pulse rounded-full bg-muted" />

        <div className="space-y-2">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-4 w-full max-w-lg animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 max-w-lg animate-pulse rounded bg-muted" />
      </div>

      <div className="grid max-w-lg grid-cols-3 gap-3">
        <div className="h-16 animate-pulse rounded-md bg-muted" />
        <div className="h-16 animate-pulse rounded-md bg-muted" />
        <div className="h-16 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}

function ErrorState({
  type,
  message,
  onRetry,
}: {
  type: ProfileErrorType;
  message: string;
  onRetry: () => void;
}) {
  const title =
    type === "NOT_FOUND"
      ? "GitHub user not found"
      : type === "RATE_LIMITED"
        ? "GitHub rate limit reached"
        : type === "NETWORK"
          ? "Unable to reach GitHub"
          : "Something went wrong";

  const description =
    type === "NOT_FOUND"
      ? "Check the username and try again."
      : type === "RATE_LIMITED"
        ? "Please wait a little while before trying again."
        : type === "NETWORK"
          ? "Check your connection and try again."
          : message;

  return (
    <div
      role="alert"
      className="mt-8 max-w-xl rounded-lg border p-5"
    >
      <h2 className="font-semibold">{title}</h2>

      <p className="mt-2 text-sm text-muted-foreground">
        {description}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
      >
        Try again
      </button>
    </div>
  );
}

function ProfileRepoStatusBanner({
  profileRepo,
  login,
}: {
  profileRepo: NonNullable<ProfileBundle["profileRepo"]>;
  login: string;
}) {
  const repoUrl = `https://github.com/${login}/${login}`;

  if (profileRepo.exists && profileRepo.hasReadme) {
    return (
      <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm dark:border-green-900 dark:bg-green-950/30">
        <p className="font-medium text-green-800 dark:text-green-300">
          Your profile README exists.
        </p>

        <p className="mt-1 text-green-700 dark:text-green-400">
          You can use the README generated here to update your existing
          profile README.
        </p>

        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block font-medium text-green-800 underline underline-offset-2 hover:no-underline dark:text-green-300"
        >
          View your profile repository →
        </a>
      </div>
    );
  }

  if (profileRepo.exists && !profileRepo.hasReadme) {
    return (
      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/30">
        <p className="font-medium text-amber-800 dark:text-amber-300">
          Your profile repository exists, but it has no README yet.
        </p>

        <p className="mt-1 text-amber-700 dark:text-amber-400">
          You can add the README generated here to your profile repository
          to make it appear on your GitHub profile.
        </p>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-amber-800 underline underline-offset-2 hover:no-underline dark:text-amber-300"
          >
            View your profile repository →
          </a>

          <Link
            href="/setup-guide"
            className="font-medium text-amber-800 underline underline-offset-2 hover:no-underline dark:text-amber-300"
          >
            See the setup guide →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/30">
      <p className="font-medium text-amber-800 dark:text-amber-300">
        Your profile repository hasn&apos;t been created yet.
      </p>

      <p className="mt-1 text-amber-700 dark:text-amber-400">
        You&apos;ll need to create a repository named {login} before your
        generated README can be added to your profile.
      </p>

      <Link
        href="/setup-guide"
        className="mt-2 inline-block font-medium text-amber-800 underline underline-offset-2 hover:no-underline dark:text-amber-300"
      >
        See the setup guide →
      </Link>
    </div>
  );
}

export default function GeneratorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = useGeneratorStore((state) => state.username);
  const sections = useGeneratorStore((state) => state.sections);
  const profileBundle = useGeneratorStore((state) => state.profileBundle);
  const markdown = useGeneratorStore((state) => state.markdown);
  const templateId = useGeneratorStore((state) => state.templateId);

  const setUsername = useGeneratorStore((state) => state.setUsername);
  const setProfileBundle = useGeneratorStore(
    (state) => state.setProfileBundle,
  );
  const applyTemplate = useGeneratorStore(
    (state) => state.applyTemplate,
  );
  const updateSection = useGeneratorStore(
    (state) => state.updateSection,
  );
  const toggleSection = useGeneratorStore(
    (state) => state.toggleSection,
  );
  const reorderSections = useGeneratorStore(
    (state) => state.reorderSections,
  );

  useDebouncedMarkdown();

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<{
    type: ProfileErrorType;
    message: string;
  } | null>(null);

  const [selectedSectionId, setSelectedSectionId] = useState("header");

  const [activeTab, setActiveTab] =
    useState<WorkspaceTab>("preview");

  const [outputTab, setOutputTab] =
    useState<OutputTab>("preview");

  const [copied, setCopied] = useState(false);

  /*
   * Prevents the deep-link template from being applied repeatedly
   * after React rerenders.
   */
  const appliedDeepLinkTemplateRef = useRef<string | null>(null);

  const fetchProfile = useCallback(
    async (value: string) => {
      const trimmedUsername = value.trim();

      if (!trimmedUsername) {
        setProfileBundle(null);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/profile/${encodeURIComponent(trimmedUsername)}`,
        );

        const body = (await response.json()) as ProfileResponse;

        if (!response.ok) {
          if (response.status === 404) {
            setError({
              type: "NOT_FOUND",
              message:
                body.message ?? "GitHub user not found.",
            });
          } else if (response.status === 429) {
            setError({
              type: "RATE_LIMITED",
              message:
                body.message ??
                "Too many requests. Please try again later.",
            });
          } else {
            setError({
              type: "UNKNOWN",
              message:
                body.message ??
                "Unable to load the GitHub profile.",
            });
          }

          setProfileBundle(null);
          return;
        }

        if (!body.data) {
          setProfileBundle(null);

          setError({
            type: "UNKNOWN",
            message: "Profile response was empty.",
          });

          return;
        }

        setProfileBundle(body.data);
      } catch {
        setProfileBundle(null);

        setError({
          type: "NETWORK",
          message:
            "Unable to connect to the profile service.",
        });
      } finally {
        setLoading(false);
      }
    },
    [setProfileBundle],
  );

  /*
   * Read username and optional template from the URL.
   *
   * Examples:
   * /generator?username=octocat
   * /generator?username=octocat&template=modern
   */
  useEffect(() => {
    const queryUsername = searchParams.get("username");
    const queryTemplate = searchParams.get("template");

    if (!queryUsername?.trim()) {
      router.replace("/");
      return;
    }

    setUsername(queryUsername);

    void fetchProfile(queryUsername);

    /*
     * Store the requested template ID temporarily through the ref.
     * It will be validated and applied after the profile bundle loads.
     */
    if (queryTemplate?.trim()) {
      appliedDeepLinkTemplateRef.current = `pending:${queryTemplate.trim()}`;
    }
  }, [
    searchParams,
    router,
    fetchProfile,
    setUsername,
  ]);

  /*
   * Apply ?template=... only after the GitHub profile has loaded.
   *
   * This is important because applyTemplate() needs profileBundle
   * to generate the template's sections.
   */
  useEffect(() => {
    if (!profileBundle) {
      return;
    }

    const queryTemplate = searchParams.get("template")?.trim();

    if (!queryTemplate) {
      return;
    }

    const marker = `applied:${queryTemplate}`;

    if (appliedDeepLinkTemplateRef.current === marker) {
      return;
    }

    const definition = getTemplateDefinition(queryTemplate);

    if (!definition) {
      appliedDeepLinkTemplateRef.current = marker;
      return;
    }

    if (templateId !== queryTemplate) {
      applyTemplate(queryTemplate);
    }

    appliedDeepLinkTemplateRef.current = marker;
  }, [
    profileBundle,
    searchParams,
    templateId,
    applyTemplate,
  ]);

  const orderedSections = useMemo(
    () =>
      [...sections].sort(
        (a, b) => a.order - b.order,
      ),
    [sections],
  );

  const selectedSection =
    orderedSections.find(
      (section) =>
        section.id === selectedSectionId,
    ) ?? orderedSections[0];

  const moveSection = (
    sectionId: string,
    direction: "up" | "down",
  ) => {
    const index = orderedSections.findIndex(
      (section) => section.id === sectionId,
    );

    if (index === -1) {
      return;
    }

    const targetIndex =
      direction === "up"
        ? index - 1
        : index + 1;

    if (
      targetIndex < 0 ||
      targetIndex >= orderedSections.length
    ) {
      return;
    }

    const targetSection =
      orderedSections[targetIndex];

    if (!targetSection) {
      return;
    }

    reorderSections(
      sectionId,
      targetSection.id,
    );
  };

  const handleCopy = async () => {
    if (!markdown) {
      return;
    }

    try {
      await navigator.clipboard.writeText(markdown);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!markdown) {
      return;
    }

    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");

    anchor.href = url;

    anchor.download = `${
      username || "github-profile"
    }-README.md`;

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">
          GitHub README Generator
        </h1>

        <ProfileSkeleton />
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-3xl font-bold tracking-tight">
          GitHub README Generator
        </h1>

        <ErrorState
          type={error.type}
          message={error.message}
          onRetry={() =>
            void fetchProfile(username)
          }
        />
      </main>
    );
  }

  if (!profileBundle) {
    return null;
  }

  const profileUser = profileBundle.user;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        <header className="mb-6 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              README Generator
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Build a professional GitHub profile README for{" "}
              <span className="font-medium text-foreground">
                @{username}
              </span>
            </p>
          </div>

          {profileUser && (
            <div className="flex items-center gap-3">
              <img
                src={profileUser.avatarUrl}
                alt={`${profileUser.login}'s avatar`}
                className="h-10 w-10 rounded-full"
              />

              <div>
                <p className="text-sm font-medium">
                  {profileUser.name ??
                    profileUser.login}
                </p>

                <p className="text-xs text-muted-foreground">
                  @{profileUser.login}
                </p>
              </div>
            </div>
          )}
        </header>

        {profileBundle.profileRepo && (
          <ProfileRepoStatusBanner
            profileRepo={profileBundle.profileRepo}
            login={profileUser.login}
          />
        )}

        <TemplatePicker />

        <div className="mb-4 flex rounded-lg border bg-card p-1 lg:hidden">
          <button
            type="button"
            onClick={() =>
              setActiveTab("sections")
            }
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              activeTab === "sections"
                ? "bg-muted"
                : "hover:bg-muted/50"
            }`}
          >
            Sections
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("edit")
            }
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              activeTab === "edit"
                ? "bg-muted"
                : "hover:bg-muted/50"
            }`}
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("preview")
            }
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
              activeTab === "preview"
                ? "bg-muted"
                : "hover:bg-muted/50"
            }`}
          >
            Preview
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[220px_minmax(280px,1fr)_minmax(360px,1.2fr)]">
          <aside
            className={`rounded-xl border bg-card p-4 lg:sticky lg:top-4 lg:h-fit ${
              activeTab === "sections"
                ? "block"
                : "hidden lg:block"
            }`}
          >
            <div className="mb-4">
              <h2 className="text-sm font-semibold">
                Sections
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Choose what appears in your README.
              </p>
            </div>

            <div className="space-y-2">
              {orderedSections.map(
                (section, index) => {
                  const selected =
                    selectedSection?.id ===
                    section.id;

                  return (
                    <div
                      key={section.id}
                      className={`flex items-center gap-1 rounded-lg border p-2 ${
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-transparent"
                      }`}
                    >
                      <div className="flex flex-col">
                        <button
                          type="button"
                          aria-label={`Move ${section.title} up`}
                          disabled={index === 0}
                          onClick={() =>
                            moveSection(
                              section.id,
                              "up",
                            )
                          }
                          className="rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                        >
                          ▲
                        </button>

                        <button
                          type="button"
                          aria-label={`Move ${section.title} down`}
                          disabled={
                            index ===
                            orderedSections.length - 1
                          }
                          onClick={() =>
                            moveSection(
                              section.id,
                              "down",
                            )
                          }
                          className="rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                        >
                          ▼
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSectionId(
                            section.id,
                          );
                          setActiveTab("edit");
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block truncate text-sm font-medium">
                          {section.title}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          {section.enabled
                            ? "Included"
                            : "Hidden"}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={`${
                          section.enabled
                            ? "Disable"
                            : "Enable"
                        } ${section.title}`}
                        onClick={() =>
                          toggleSection(
                            section.id,
                          )
                        }
                        className={`h-5 w-9 rounded-full p-0.5 transition ${
                          section.enabled
                            ? "bg-primary"
                            : "bg-muted"
                        }`}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-background shadow transition-transform ${
                            section.enabled
                              ? "translate-x-4"
                              : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  );
                },
              )}
            </div>
          </aside>

          <section
            className={`min-h-[560px] rounded-xl border bg-card p-5 ${
              activeTab === "edit"
                ? "block"
                : "hidden lg:block"
            }`}
          >
            {selectedSection ? (
              <>
                <div className="mb-6 border-b pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Section editor
                      </p>

                      <h2 className="mt-1 text-xl font-semibold">
                        {selectedSection.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleSection(
                          selectedSection.id,
                        )
                      }
                      className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                    >
                      {selectedSection.enabled
                        ? "Disable"
                        : "Enable"}
                    </button>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="section-title"
                      className="text-sm font-medium"
                    >
                      Section title
                    </label>

                    <input
                      id="section-title"
                      value={
                        selectedSection.title
                      }
                      onChange={(event) =>
                        updateSection(
                          selectedSection.id,
                          {
                            title:
                              event.target.value,
                          },
                        )
                      }
                      className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="section-content"
                      className="text-sm font-medium"
                    >
                      Content
                    </label>

                    <textarea
                      id="section-content"
                      value={
                        selectedSection.content ??
                        ""
                      }
                      onChange={(event) =>
                        updateSection(
                          selectedSection.id,
                          {
                            content:
                              event.target.value,
                          },
                        )
                      }
                      rows={12}
                      placeholder="Write or customize this section..."
                      className="mt-2 w-full resize-y rounded-md border bg-background p-3 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="text-xs font-medium">
                      Section type
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedSection.type}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[500px] items-center justify-center text-sm text-muted-foreground">
                Select a section to start editing.
              </div>
            )}
          </section>

          <section
            className={`min-h-[560px] rounded-xl border bg-card ${
              activeTab === "preview"
                ? "block"
                : "hidden lg:block"
            }`}
          >
            <div className="flex items-center justify-between border-b px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">
                  Output
                </h2>

                <p className="text-xs text-muted-foreground">
                  Live README
                </p>
              </div>

              <div className="flex rounded-md border p-1">
                <button
                  type="button"
                  onClick={() =>
                    setOutputTab("preview")
                  }
                  className={`rounded px-3 py-1 text-xs font-medium ${
                    outputTab === "preview"
                      ? "bg-muted"
                      : ""
                  }`}
                >
                  Preview
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOutputTab("source")
                  }
                  className={`rounded px-3 py-1 text-xs font-medium ${
                    outputTab === "source"
                      ? "bg-muted"
                      : ""
                  }`}
                >
                  Source
                </button>
              </div>
            </div>

            <div className="p-5">
              {outputTab === "source" ? (
                <pre className="max-h-[650px] overflow-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-4 font-mono text-xs leading-6">
                  {markdown ||
                    "Markdown will appear here..."}
                </pre>
              ) : (
                <article className="max-h-[650px] overflow-auto rounded-lg border bg-background p-6">
                  {markdown ? (
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-7">
                      {markdown}
                    </pre>
                  ) : (
                    <div className="py-16 text-center">
                      <p className="font-medium">
                        Your README preview
                      </p>

                      <p className="mt-2 text-sm text-muted-foreground">
                        Enable and edit sections to
                        generate your README.
                      </p>
                    </div>
                  )}
                </article>
              )}
            </div>
          </section>
        </div>

        <div className="sticky bottom-4 z-20 mt-4 flex flex-col gap-3 rounded-xl border bg-background/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs text-muted-foreground">
            Changes are automatically reflected in
            your Markdown.
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() =>
                void handleCopy()
              }
              disabled={!markdown}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied
                ? "Copied!"
                : "Copy Markdown"}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!markdown}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download README
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
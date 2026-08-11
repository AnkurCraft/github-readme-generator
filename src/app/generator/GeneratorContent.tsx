"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  useGeneratorStore,
  type GeneratorSection,
} from "@/stores/generator-store";

import { useDebouncedMarkdown } from "@/hooks/use-debounced-markdown";
import { getTemplateDefinition } from "@/lib/templates/definitions";
import type { ProfileBundle } from "@/types/github";

import TemplatePicker from "@/components/generator/template-picker/TemplatePicker";
import SectionEditorRouter from "@/components/generator/editors/SectionEditorRouter";

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Sortable section item                                                      */
/* -------------------------------------------------------------------------- */

function SortableSectionItem({
  section,
  index,
  total,
  selected,
  onSelect,
  onMove,
  onToggle,
}: {
  section: GeneratorSection;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
  onMove: (direction: "up" | "down") => void;
  onToggle: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        "group flex items-center gap-1 rounded-lg border p-2 transition-all",
        selected
          ? "border-primary bg-primary/5"
          : "border-transparent hover:border-border hover:bg-muted/40",
        isDragging ? "z-50 opacity-80 shadow-lg" : "",
      ].join(" ")}
    >
      {/* Drag handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag ${section.title}`}
        title="Drag to reorder"
        className="flex h-10 w-8 shrink-0 cursor-grab touch-none select-none items-center justify-center rounded-md text-lg leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
      >
        ⋮⋮
      </button>

      {/* Move buttons */}
      <div className="flex shrink-0 flex-col">
        <button
          type="button"
          aria-label={`Move ${section.title} up`}
          title="Move up"
          disabled={index === 0}
          onClick={() => onMove("up")}
          className="flex h-4 w-5 items-center justify-center rounded text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
        >
          ▲
        </button>

        <button
          type="button"
          aria-label={`Move ${section.title} down`}
          title="Move down"
          disabled={index === total - 1}
          onClick={() => onMove("down")}
          className="flex h-4 w-5 items-center justify-center rounded text-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
        >
          ▼
        </button>
      </div>

      {/* Section selector */}
      <button
        type="button"
        onClick={onSelect}
        className="min-w-0 flex-1 rounded-md px-2 py-1.5 text-left"
      >
        <span className="block truncate text-sm font-medium">
          {section.title}
        </span>

        <span className="text-xs text-muted-foreground">
          {section.enabled ? "Included" : "Hidden"}
        </span>
      </button>

      {/* Enable / disable */}
      <button
        type="button"
        aria-label={`${section.enabled ? "Disable" : "Enable"} ${
          section.title
        }`}
        title={section.enabled ? "Disable section" : "Enable section"}
        onClick={onToggle}
        className={[
          "relative h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors",
          section.enabled ? "bg-primary" : "bg-muted",
        ].join(" ")}
      >
        <span
          className={[
            "block h-4 w-4 rounded-full bg-background shadow transition-transform",
            section.enabled ? "translate-x-4" : "translate-x-0",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading state                                                              */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Error state                                                                */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Profile repository status                                                  */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

export default function GeneratorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const username = useGeneratorStore((state) => state.username);
  const sections = useGeneratorStore((state) => state.sections);
  const profileBundle = useGeneratorStore((state) => state.profileBundle);
  const markdown = useGeneratorStore((state) => state.markdown);
  const templateId = useGeneratorStore((state) => state.templateId);

  const setUsername = useGeneratorStore(
    (state) => state.setUsername,
  );

  const setProfileBundle = useGeneratorStore(
    (state) => state.setProfileBundle,
  );

  const applyTemplate = useGeneratorStore(
    (state) => state.applyTemplate,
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

  const [selectedSectionId, setSelectedSectionId] =
    useState("header");

  const [activeTab, setActiveTab] =
    useState<WorkspaceTab>("sections");

  const [outputTab, setOutputTab] =
    useState<OutputTab>("preview");

  const [copied, setCopied] = useState(false);

  /* ------------------------------------------------------------------------ */
  /* DnD sensors                                                              */
  /* ------------------------------------------------------------------------ */

  const sensors = useSensors(
    /* Desktop mouse / trackpad */
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),

    /* Mobile / tablet touch */
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),

    /* Keyboard accessibility */
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /* ------------------------------------------------------------------------ */
  /* Prevent repeated deep-link template application                          */
  /* ------------------------------------------------------------------------ */

  const appliedDeepLinkTemplateRef =
    useRef<string | null>(null);

  /* ------------------------------------------------------------------------ */
  /* Fetch GitHub profile                                                     */
  /* ------------------------------------------------------------------------ */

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

        const body =
          (await response.json()) as ProfileResponse;

        if (!response.ok) {
          if (response.status === 404) {
            setError({
              type: "NOT_FOUND",
              message:
                body.message ??
                "GitHub user not found.",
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

  /* ------------------------------------------------------------------------ */
  /* Read URL parameters                                                      */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const queryUsername =
      searchParams.get("username");

    const queryTemplate =
      searchParams.get("template");

    if (!queryUsername?.trim()) {
      router.replace("/");
      return;
    }

    setUsername(queryUsername);

    void fetchProfile(queryUsername);

    if (queryTemplate?.trim()) {
      appliedDeepLinkTemplateRef.current =
        `pending:${queryTemplate.trim()}`;
    }
  }, [
    searchParams,
    router,
    fetchProfile,
    setUsername,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Apply template from URL                                                  */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (!profileBundle) {
      return;
    }

    const queryTemplate =
      searchParams.get("template")?.trim();

    if (!queryTemplate) {
      return;
    }

    const marker =
      `applied:${queryTemplate}`;

    if (
      appliedDeepLinkTemplateRef.current ===
      marker
    ) {
      return;
    }

    const definition =
      getTemplateDefinition(queryTemplate);

    if (!definition) {
      appliedDeepLinkTemplateRef.current =
        marker;
      return;
    }

    if (templateId !== queryTemplate) {
      applyTemplate(queryTemplate);
    }

    appliedDeepLinkTemplateRef.current =
      marker;
  }, [
    profileBundle,
    searchParams,
    templateId,
    applyTemplate,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Ordered sections                                                         */
  /* ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------ */
  /* Move section                                                             */
  /* ------------------------------------------------------------------------ */

  const moveSection = (
    sectionId: string,
    direction: "up" | "down",
  ) => {
    const index =
      orderedSections.findIndex(
        (section) =>
          section.id === sectionId,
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

  /* ------------------------------------------------------------------------ */
  /* Drag and drop                                                            */
  /* ------------------------------------------------------------------------ */

  const handleDragEnd = (
    event: DragEndEvent,
  ) => {
    const { active, over } = event;

    if (!over) {
      return;
    }

    if (active.id === over.id) {
      return;
    }

    const oldIndex =
      orderedSections.findIndex(
        (section) =>
          section.id === String(active.id),
      );

    const newIndex =
      orderedSections.findIndex(
        (section) =>
          section.id === String(over.id),
      );

    if (
      oldIndex === -1 ||
      newIndex === -1
    ) {
      return;
    }

    const targetSection =
      orderedSections[newIndex];

    if (!targetSection) {
      return;
    }

    reorderSections(
      String(active.id),
      targetSection.id,
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Copy markdown                                                            */
  /* ------------------------------------------------------------------------ */

  const handleCopy = async () => {
    if (!markdown) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        markdown,
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setCopied(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Download markdown                                                        */
  /* ------------------------------------------------------------------------ */

  const handleDownload = () => {
    if (!markdown) {
      return;
    }

    const blob = new Blob(
      [markdown],
      {
        type: "text/markdown;charset=utf-8",
      },
    );

    const url =
      URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = url;

    anchor.download = `${
      username || "github-profile"
    }-README.md`;

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);
  };

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                   */
  /* ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------ */
  /* Error                                                                     */
  /* ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------ */
  /* Empty state                                                               */
  /* ------------------------------------------------------------------------ */

  if (!profileBundle) {
    return null;
  }

  const profileUser =
    profileBundle.user;

  /* ------------------------------------------------------------------------ */
  /* UI                                                                        */
  /* ------------------------------------------------------------------------ */

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">

        {/* Header */}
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

        {/* Profile repository status */}
        {profileBundle.profileRepo && (
          <ProfileRepoStatusBanner
            profileRepo={
              profileBundle.profileRepo
            }
            login={profileUser.login}
          />
        )}

        {/* Template picker */}
        <TemplatePicker />

        {/* Mobile tabs */}
        <div className="mb-4 flex rounded-lg border bg-card p-1 lg:hidden">
          <button
            type="button"
            onClick={() =>
              setActiveTab("sections")
            }
            className={[
              "flex-1 rounded-md px-3 py-2 text-sm font-medium transition",
              activeTab === "sections"
                ? "bg-muted"
                : "hover:bg-muted/50",
            ].join(" ")}
          >
            Sections
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("edit")
            }
            className={[
              "flex-1 rounded-md px-3 py-2 text-sm font-medium transition",
              activeTab === "edit"
                ? "bg-muted"
                : "hover:bg-muted/50",
            ].join(" ")}
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveTab("preview")
            }
            className={[
              "flex-1 rounded-md px-3 py-2 text-sm font-medium transition",
              activeTab === "preview"
                ? "bg-muted"
                : "hover:bg-muted/50",
            ].join(" ")}
          >
            Preview
          </button>
        </div>

        {/* Main workspace */}
        <div className="grid gap-4 lg:grid-cols-[240px_minmax(280px,1fr)_minmax(360px,1.2fr)]">

          {/* Sections sidebar */}
          <aside
            className={[
              "rounded-xl border bg-card p-4 lg:sticky lg:top-4 lg:h-fit",
              activeTab === "sections"
                ? "block"
                : "hidden lg:block",
            ].join(" ")}
          >
            <div className="mb-4">
              <h2 className="text-sm font-semibold">
                Sections
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Drag the ⋮⋮ handle to change the
                section order.
              </p>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={orderedSections.map(
                  (section) => section.id,
                )}
                strategy={
                  verticalListSortingStrategy
                }
              >
                <div className="space-y-2">
                  {orderedSections.map(
                    (section, index) => {
                      const selected =
                        selectedSection?.id ===
                        section.id;

                      return (
                        <SortableSectionItem
                          key={section.id}
                          section={section}
                          index={index}
                          total={
                            orderedSections.length
                          }
                          selected={selected}
                          onSelect={() => {
                            setSelectedSectionId(
                              section.id,
                            );
                            setActiveTab("edit");
                          }}
                          onMove={(direction) =>
                            moveSection(
                              section.id,
                              direction,
                            )
                          }
                          onToggle={() =>
                            toggleSection(
                              section.id,
                            )
                          }
                        />
                      );
                    },
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </aside>

          {/* Editor */}
          <section
            className={[
              "min-h-[560px] rounded-xl border bg-card p-5",
              activeTab === "edit"
                ? "block"
                : "hidden lg:block",
            ].join(" ")}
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

                <SectionEditorRouter
                  section={selectedSection}
                />
              </>
            ) : (
              <div className="flex h-full min-h-[500px] items-center justify-center text-sm text-muted-foreground">
                Select a section to start editing.
              </div>
            )}
          </section>

          {/* Preview */}
          <section
            className={[
              "min-h-[560px] rounded-xl border bg-card",
              activeTab === "preview"
                ? "block"
                : "hidden lg:block",
            ].join(" ")}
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
                  className={[
                    "rounded px-3 py-1 text-xs font-medium",
                    outputTab === "preview"
                      ? "bg-muted"
                      : "",
                  ].join(" ")}
                >
                  Preview
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOutputTab("source")
                  }
                  className={[
                    "rounded px-3 py-1 text-xs font-medium",
                    outputTab === "source"
                      ? "bg-muted"
                      : "",
                  ].join(" ")}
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
                    <div className="github-readme-preview">
                      <ReactMarkdown
                        remarkPlugins={[
                          remarkGfm,
                        ]}
                        rehypePlugins={[
                          rehypeRaw,
                        ]}
                        components={{
                          img: (props) => (
                            <img
                              {...props}
                              alt={
                                props.alt ?? ""
                              }
                              className="my-3 max-w-full rounded-md"
                              loading="lazy"
                            />
                          ),

                          a: (props) => (
                            <a
                              {...props}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline underline-offset-2 hover:no-underline"
                            />
                          ),

                          h1: (props) => (
                            <h1
                              {...props}
                              className="mb-4 mt-6 text-2xl font-bold first:mt-0"
                            />
                          ),

                          h2: (props) => (
                            <h2
                              {...props}
                              className="mb-3 mt-6 border-b pb-2 text-xl font-semibold"
                            />
                          ),

                          h3: (props) => (
                            <h3
                              {...props}
                              className="mb-2 mt-5 text-lg font-semibold"
                            />
                          ),

                          p: (props) => (
                            <p
                              {...props}
                              className="my-3 leading-7"
                            />
                          ),

                          ul: (props) => (
                            <ul
                              {...props}
                              className="my-3 list-disc space-y-1 pl-6"
                            />
                          ),

                          ol: (props) => (
                            <ol
                              {...props}
                              className="my-3 list-decimal space-y-1 pl-6"
                            />
                          ),

                          blockquote: (
                            props,
                          ) => (
                            <blockquote
                              {...props}
                              className="my-4 border-l-4 pl-4 italic text-muted-foreground"
                            />
                          ),

                          code: ({
                            className,
                            children,
                            ...props
                          }) => (
                            <code
                              {...props}
                              className={[
                                "rounded bg-muted px-1.5 py-0.5 font-mono text-sm",
                                className ?? "",
                              ].join(" ")}
                            >
                              {children}
                            </code>
                          ),

                          table: (props) => (
                            <div className="my-4 overflow-x-auto">
                              <table
                                {...props}
                                className="w-full border-collapse text-sm"
                              />
                            </div>
                          ),

                          th: (props) => (
                            <th
                              {...props}
                              className="border bg-muted px-3 py-2 text-left font-semibold"
                            />
                          ),

                          td: (props) => (
                            <td
                              {...props}
                              className="border px-3 py-2"
                            />
                          ),

                          hr: (props) => (
                            <hr
                              {...props}
                              className="my-6 border-border"
                            />
                          ),
                        }}
                      >
                        {markdown}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="py-16 text-center">
                      <p className="font-medium">
                        Your README preview
                      </p>

                      <p className="mt-2 text-sm text-muted-foreground">
                        Enable and edit sections
                        to generate your README.
                      </p>
                    </div>
                  )}
                </article>
              )}
            </div>
          </section>
        </div>

        {/* Bottom actions */}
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
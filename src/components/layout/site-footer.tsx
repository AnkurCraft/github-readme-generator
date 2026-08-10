import { cn } from "@/lib/utils";

const GITHUB_TERMS_URL =
  "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={cn("border-t border-border bg-background")}>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {year} README Generator. Not affiliated with GitHub, Inc.</p>

        {/* FR-L1: GitHub trademark attribution + link to GitHub Terms */}
        <p>
          GitHub and the GitHub logo are trademarks of GitHub, Inc., used for
          identification purposes only. See{" "}
          <a
            href={GITHUB_TERMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 transition-colors hover:text-foreground"
          >
            GitHub Terms of Service
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
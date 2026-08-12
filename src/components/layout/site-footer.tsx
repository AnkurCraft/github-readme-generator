import Link from "next/link";
import { cn } from "@/lib/utils";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={cn("border-t border-border bg-background")}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p>
            &copy; {year} README Generator. Not affiliated with GitHub, Inc.
          </p>

          <p className="max-w-xl text-xs leading-5">
            GitHub and the GitHub logo are trademarks of GitHub, Inc., used
            for identification purposes only.
          </p>
        </div>

        <nav
          aria-label="Legal"
          className="flex items-center gap-4"
        >
          <Link
            href="/privacy"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Privacy Policy
          </Link>

          <Link
            href="/terms"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}

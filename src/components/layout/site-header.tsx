import Link from "next/link";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur",
        "supports-[backdrop-filter]:bg-background/60",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-accent-foreground"
          >
            R
          </span>

          <span>README Generator</span>
        </Link>

        <div className="flex items-center gap-4">
          <nav
            aria-label="Primary"
            className="flex items-center gap-4 text-sm"
          >
            <Link
              href="/generator"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Generator
            </Link>
          </nav>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
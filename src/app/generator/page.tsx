import { Suspense } from "react";
import GeneratorContent from "./GeneratorContent";

function GeneratorFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            GitHub README Generator
          </h1>
          <p className="mt-2 text-muted-foreground">
            Enter a GitHub username to get started.
          </p>
        </div>

        <div className="h-11 w-full max-w-md animate-pulse rounded-md bg-muted" />
      </div>
    </main>
  );
}

export default function GeneratorPage() {
  return (
    <Suspense fallback={<GeneratorFallback />}>
      <GeneratorContent />
    </Suspense>
  );
}
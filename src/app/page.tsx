import Link from "next/link";
import Hero from "@/components/landing/Hero";
import FeatureBullets from "@/components/landing/FeatureBullets";
import ExamplePreview from "@/components/landing/ExamplePreview";

export default function HomePage() {
  return (
    <main>
      <Hero />

      <FeatureBullets />

      <ExamplePreview />

      <section className="border-b">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Ready to build your profile?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Generate a professional GitHub Profile README from your GitHub
            profile in just a few steps.
          </p>

          <Link
            href="/generator"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
          >
            Start Generating →
          </Link>
        </div>
      </section>
    </main>
  );
}
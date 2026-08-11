import Link from "next/link";
import UsernameForm from "./UsernameForm";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="mx-auto max-w-6xl px-6 py-24 text-center sm:py-32">
        <div className="mx-auto mb-6 inline-flex items-center rounded-full border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
          ✨ Build a better GitHub profile
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl">
          Create your GitHub Profile README in minutes
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          Generate a professional, personalized GitHub Profile README using
          your GitHub profile and repository data.
        </p>

        <UsernameForm />

        <div className="mt-6">
          <Link
            href="/generator"
            className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          >
            Or open the generator directly
          </Link>
        </div>
      </div>
    </section>
  );
}
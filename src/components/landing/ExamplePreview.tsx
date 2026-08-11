export default function ExamplePreview() {
  return (
    <section className="border-b">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-primary">PREVIEW</p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              See your README before you publish it
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              Build your profile README visually and review the generated
              content before copying it to GitHub.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border bg-card shadow-lg">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <div className="h-3 w-3 rounded-full bg-muted" />
              <div className="h-3 w-3 rounded-full bg-muted" />
              <div className="h-3 w-3 rounded-full bg-muted" />

              <span className="ml-2 text-xs text-muted-foreground">
                GitHub Profile README
              </span>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <div className="h-6 w-3/5 rounded bg-muted" />
                <div className="mt-3 h-3 w-4/5 rounded bg-muted" />
                <div className="mt-2 h-3 w-3/5 rounded bg-muted" />
              </div>

              <div>
                <div className="h-4 w-32 rounded bg-muted" />

                <div className="mt-3 grid grid-cols-3 gap-3">
                  <div className="h-20 rounded-lg border bg-muted/50" />
                  <div className="h-20 rounded-lg border bg-muted/50" />
                  <div className="h-20 rounded-lg border bg-muted/50" />
                </div>
              </div>

              <div>
                <div className="h-4 w-40 rounded bg-muted" />
                <div className="mt-3 h-3 w-full rounded bg-muted" />
                <div className="mt-2 h-3 w-4/5 rounded bg-muted" />
                <div className="mt-2 h-3 w-2/3 rounded bg-muted" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
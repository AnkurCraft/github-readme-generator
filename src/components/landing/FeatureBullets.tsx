const features = [
  {
    title: "GitHub profile data",
    description:
      "Automatically use your public GitHub profile information instead of entering everything manually.",
  },
  {
    title: "Repository insights",
    description:
      "Showcase your repositories, stars, forks, languages, and other useful profile statistics.",
  },
  {
    title: "Pinned repositories",
    description:
      "Highlight the repositories you want visitors to notice first.",
  },
  {
    title: "Custom sections",
    description:
      "Build your README around the sections and information that represent you best.",
  },
  {
    title: "Live preview",
    description:
      "See how your profile README will look before you copy or publish it.",
  },
  {
    title: "Ready-to-use Markdown",
    description:
      "Generate clean Markdown that you can copy directly into your GitHub profile repository.",
  },
];

export default function FeatureBullets() {
  return (
    <section id="features" className="border-b">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-primary">FEATURES</p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need for your profile README
          </h2>

          <p className="mt-4 text-muted-foreground">
            Turn your GitHub activity and profile information into a polished
            README without starting from scratch.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border bg-card p-6 shadow-sm"
            >
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                ✓
              </div>

              <h3 className="font-semibold">{feature.title}</h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
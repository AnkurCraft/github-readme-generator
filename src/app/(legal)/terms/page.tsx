import Link from "next/link";

export const metadata = {
  title: "Terms of Service | README Generator",
  description:
    "Terms of Service for README Generator, a GitHub profile README generation tool.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            ← Back to README Generator
          </Link>
        </div>

        <article className="prose prose-neutral max-w-none dark:prose-invert">
          <h1>Terms of Service</h1>

          <p className="text-muted-foreground">
            Last updated: August 12, 2026
          </p>

          <p>
            These Terms of Service govern your use of README Generator, a
            web-based tool that helps users create GitHub profile README
            content.
          </p>

          <h2>1. Acceptance of these terms</h2>
          <p>
            By accessing or using README Generator, you agree to be bound by
            these Terms of Service. If you do not agree with these terms,
            please do not use the service.
          </p>

          <h2>2. Description of the service</h2>
          <p>
            README Generator provides tools for creating and customizing
            Markdown content intended for use as a GitHub profile README.
            The service may retrieve publicly available information from
            GitHub profiles and repositories to help populate generated
            content.
          </p>

          <h2>3. GitHub relationship</h2>
          <p>
            README Generator is an independent project and is not affiliated
            with, sponsored by, or endorsed by GitHub, Inc.
          </p>

          <p>
            GitHub and related marks are trademarks of GitHub, Inc. This
            service uses GitHub-related information only for its intended
            functionality.
          </p>

          <h2>4. User responsibility</h2>
          <p>
            You are responsible for reviewing generated content before using
            or publishing it. You are also responsible for ensuring that your
            use of generated content complies with applicable laws, platform
            rules, and third-party terms.
          </p>

          <h2>5. Public GitHub information</h2>
          <p>
            The generator may use information that is publicly available on
            GitHub, such as public profile information and public repository
            information. We do not claim ownership of that information.
          </p>

          <h2>6. Generated content</h2>
          <p>
            Generated README content is provided as a convenience. We do not
            guarantee that generated content will always be accurate,
            complete, current, or suitable for a particular purpose.
          </p>

          <h2>7. Availability</h2>
          <p>
            We may modify, suspend, or discontinue parts of the service at any
            time. We do not guarantee that the service will always be
            available or operate without interruption.
          </p>

          <h2>8. Prohibited use</h2>
          <ul>
            <li>Violate applicable laws or regulations.</li>
            <li>Abuse, attack, or disrupt the service.</li>
            <li>Attempt to gain unauthorized access to systems or data.</li>
            <li>Misrepresent another person or organization.</li>
            <li>Use the service in a way that violates third-party rights.</li>
          </ul>

          <h2>9. Disclaimer</h2>
          <p>
            The service is provided on an &quot;as is&quot; and &quot;as available&quot; basis to
            the extent permitted by applicable law. We make no warranties
            regarding the accuracy, reliability, availability, or suitability
            of the service.
          </p>

          <h2>10. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by applicable law, README
            Generator and its contributors will not be liable for indirect,
            incidental, consequential, or other damages arising from your use
            of or inability to use the service.
          </p>

          <h2>11. Changes to these terms</h2>
          <p>
            These Terms of Service may be updated from time to time. When
            changes are made, the updated version will be published on this
            page with a revised update date.
          </p>

          <h2>12. Contact</h2>
          <p>
            If you have questions about these Terms of Service, please use
            the contact method provided by the project owner or repository.
          </p>
        </article>
      </div>
    </main>
  );
}


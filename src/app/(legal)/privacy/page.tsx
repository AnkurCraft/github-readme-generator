import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | README Generator",
  description:
    "Privacy Policy for README Generator, a GitHub profile README generation tool.",
};

export default function PrivacyPage() {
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
          <h1>Privacy Policy</h1>

          <p className="text-muted-foreground">
            Last updated: August 12, 2026
          </p>

          <p>
            This Privacy Policy explains how README Generator handles
            information when you use the service.
          </p>

          <h2>1. Information we process</h2>

          <p>
            README Generator may process information that you provide directly
            through the application, such as a GitHub username entered into
            the generator.
          </p>

          <p>
            The application may also retrieve publicly available GitHub
            profile and repository information associated with the username
            you provide.
          </p>

          <h2>2. Public GitHub information</h2>

          <p>
            When you request a profile, the service may retrieve publicly
            available information from GitHub to generate your README.
            Examples may include public profile information, public
            repositories, programming languages, and other publicly available
            profile data.
          </p>

          <h2>3. GitHub authentication</h2>

          <p>
            README Generator does not require you to provide your GitHub
            password to generate a README.
          </p>

          <h2>4. How information is used</h2>

          <p>Information processed by the service may be used to:</p>

          <ul>
            <li>Retrieve GitHub profile information.</li>
            <li>Generate and customize README content.</li>
            <li>Display your generated README preview.</li>
            <li>Operate, maintain, and improve the service.</li>
            <li>Protect the service against abuse and technical problems.</li>
          </ul>

          <h2>5. Data storage</h2>

          <p>
            README Generator is designed to generate README content based on
            the information required for the current session. You should not
            enter passwords, private keys, access tokens, or other sensitive
            credentials into the generator.
          </p>

          <p>
            Certain technical information may be temporarily processed or
            cached when necessary for the operation and performance of the
            service.
          </p>

          <h2>6. Cookies and similar technologies</h2>

          <p>
            The service may use browser storage or similar technologies where
            necessary to provide application functionality, maintain
            preferences, or improve the user experience.
          </p>

          <h2>7. Third-party services</h2>

          <p>
            README Generator may rely on third-party infrastructure and APIs,
            including GitHub and hosting or infrastructure providers, to
            operate its functionality.
          </p>

          <h2>8. GitHub relationship</h2>

          <p>
            README Generator is an independent project and is not affiliated
            with, sponsored by, or endorsed by GitHub, Inc.
          </p>

          <h2>9. Security</h2>

          <p>
            Reasonable technical measures are used to operate the service
            securely. However, no internet-based service can guarantee
            absolute security.
          </p>

          <h2>10. Changes to this policy</h2>

          <p>
            This Privacy Policy may be updated as the service changes. Any
            updated version will be published on this page with a revised
            update date.
          </p>

          <h2>11. Contact</h2>

          <p>
            If you have questions or concerns about this Privacy Policy,
            please use the contact method provided by the project owner or
            repository.
          </p>
        </article>
      </div>
    </main>
  );
}

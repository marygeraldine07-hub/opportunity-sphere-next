
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie Policy | Opportunity Sphere",
  description:
    "Learn how Opportunity Sphere uses cookies and similar technologies, why they are used, and how you can manage your cookie preferences.",
  alternates: {
    canonical: "/cookie-policy",
  },
};

export default function CookiePolicyPage() {
  const lastUpdated = "November 26, 2026";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 sm:py-16">
      <article className="mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
        <header className="mb-10 border-b border-gray-200 pb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">
            Website Policies
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Cookie Policy
          </h1>

          <p className="mt-4 text-sm text-gray-500">
            Last updated: {lastUpdated}
          </p>

          <p className="mt-5 leading-7 text-gray-600">
            This Cookie Policy explains how Opportunity Sphere uses cookies
            and similar technologies when you visit our website. It describes
            what these technologies do, why they may be used, and the choices
            available to you.
          </p>
        </header>

        <div className="space-y-9 leading-7 text-gray-700">
          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              1. What Are Cookies?
            </h2>

            <p>
              Cookies are small text files that websites may store on your
              device when you visit them. They can help websites remember
              preferences, maintain certain functions, understand how visitors
              use their pages, and support other website features.
            </p>

            <p className="mt-3">
              Similar technologies, such as local storage, pixels, and tags,
              may also be used for purposes related to website functionality,
              measurement, or advertising.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              2. How We May Use Cookies
            </h2>

            <p>
              Opportunity Sphere may use cookies or similar technologies for
              the following purposes, depending on which services are enabled
              on the website:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong>Essential functionality:</strong> Supporting features
                required for the website or a service to operate properly.
              </li>

              <li>
                <strong>Preferences:</strong> Remembering certain choices or
                settings where these features are available.
              </li>

              <li>
                <strong>Analytics:</strong> Understanding website traffic,
                page visits, and general visitor interactions so we can
                evaluate and improve the website.
              </li>

              <li>
                <strong>Advertising:</strong> If advertising services are
                introduced in the future, cookies or similar technologies
                may be used by advertising providers to deliver, measure,
                personalise, and improve advertisements, subject to
                applicable settings and consent requirements.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              3. Analytics Technologies
            </h2>

            <p>
              We may use analytics services, such as Google Analytics or
              website analytics provided by our hosting platform, to understand
              how visitors interact with Opportunity Sphere. These services
              may use cookies or similar technologies to collect information
              such as pages viewed, referring websites, device or browser
              information, and general usage patterns.
            </p>

            <p className="mt-3">
              We use analytics information to assess website performance,
              identify areas for improvement, and make our content and
              navigation more useful. The information collected and how it is
              processed depend on the services enabled and their respective
              configurations.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              4. Advertising and Third-Party Cookies
            </h2>

            <p>
              Opportunity Sphere is not currently using Monetag as an
              advertising provider. We may consider introducing Google
              AdSense in the future to display advertisements and help
              support the operation, maintenance, and development of our
              website. Any advertising service will only be introduced
              following consideration of its requirements and applicable
              privacy and consent obligations.
            </p>

            <p className="mt-3">
              If Google AdSense or another advertising service is introduced,
              the provider and its advertising partners may use cookies,
              web beacons, scripts, device identifiers, IP addresses, and
              similar technologies in connection with advertisements
              displayed on our website.
            </p>

            <p className="mt-3">
              Depending on the advertising service, visitor location,
              advertising settings, and applicable consent requirements,
              these technologies may be used for purposes such as:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Delivering advertisements on our website.</li>
              <li>Measuring advertisement impressions and performance.</li>
              <li>Controlling how frequently advertisements are displayed.</li>
              <li>Detecting invalid traffic and preventing advertising fraud.</li>
              <li>Understanding visitor interactions with advertisements.</li>
              <li>Supporting personalised or contextual advertising.</li>
            </ul>

            <p className="mt-3">
              Information collected through advertising technologies may
              include technical details about your browser, device, IP
              address, pages visited, and interactions with advertisements.
              The exact information collected will depend on the advertising
              services enabled and their configurations.
            </p>

            <p className="mt-3">
              If Google AdSense is introduced, Google and its advertising
              partners may process information in accordance with Google's
              applicable privacy policies, advertising settings, and terms.
              Opportunity Sphere does not control all data collection and
              processing activities carried out by independent third-party
              providers.
            </p>

            <p className="mt-3">
              Visitors are encouraged to review the privacy policies and
              privacy controls provided by relevant third-party services
              to understand how their information is handled.
            </p>

            <p className="mt-3">
              This policy will be updated if we introduce advertising
              services or make significant changes to the technologies
              used on our website.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              5. Managing Your Cookie Preferences
            </h2>

            <p>
              You can manage cookies through your browser settings. Depending
              on your browser, you may be able to view, delete, block, or
              restrict cookies.
            </p>

            <p className="mt-3">
              Blocking certain cookies may affect the availability or
              functionality of some website features. Deleting cookies
              generally does not prevent new cookies from being stored if
              you subsequently visit a website that uses them.
            </p>

            <p className="mt-3">
              Where applicable, you can also use the website's cookie consent
              controls or the privacy settings provided by third-party
              services to manage your choices.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              6. Cookie Consent
            </h2>

            <p>
              Where required by applicable law, non-essential cookies and
              similar technologies should be used in accordance with the
              relevant consent requirements. Your available choices may vary
              depending on your location and the services used on the website.
            </p>

            <p className="mt-3">
              If a consent banner or preference tool is provided, you can use
              it to review and manage the options presented to you. Simply
              publishing this policy does not itself collect or record consent.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              7. Data Retention and Third Parties
            </h2>

            <p>
              Cookies may be session-based, meaning they expire when you close
              your browser, or persistent, meaning they remain for a specified
              period or until you delete them. Retention periods vary according
              to the technology and service involved.
            </p>

            <p className="mt-3">
              Opportunity Sphere does not control every cookie or tracking
              technology that may be used by third-party services. For details
              about their practices, consult the privacy documentation of the
              relevant provider.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              8. Changes to This Policy
            </h2>

            <p>
              We may update this Cookie Policy when our website, the services
              we use, or applicable legal requirements change. Updates will
              be published on this page with a revised date where appropriate.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              9. Contact Us
            </h2>

            <p>
              If you have questions about this Cookie Policy or our website
              privacy practices, contact us at:
            </p>

            <p className="mt-3">
              <strong>Opportunity Sphere</strong>
              <br />
              Email:{" "}
              <a
                href="mailto:contact@opportunitysphere.com"
                className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
              >
                contact@opportunitysphere.com
              </a>
            </p>
          </section>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-6">
          <p className="text-sm leading-6 text-gray-600">
            For more information, please read our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/terms-and-conditions"
              className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              Terms and Conditions
            </Link>
            .
          </p>
        </div>
      </article>
    </main>
  );
}


import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Opportunity Sphere",
  description:
    "Read the Opportunity Sphere Privacy Policy to understand how personal information may be collected, used, stored, and protected when you use our website.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  const lastUpdated = "October 30, 2026";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 sm:py-16">
      <article className="mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
        <header className="mb-10 border-b border-gray-200 pb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">
            Website Policies
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-4 text-sm text-gray-500">
            Last updated: {lastUpdated}
          </p>

          <p className="mt-5 leading-7 text-gray-600">
            Opportunity Sphere respects your privacy. This Privacy Policy
            explains how information may be collected, used, stored, and
            shared when you visit or interact with our website. It also
            describes the choices available to you regarding your information.
          </p>
        </header>

        <div className="space-y-9 leading-7 text-gray-700">
          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              1. Introduction and Scope
            </h2>

            <p>
              Opportunity Sphere helps visitors discover scholarships, jobs,
              internships, grants, fellowships, conferences, research
              opportunities, training programmes, and other academic or
              professional opportunities.
            </p>

            <p className="mt-3">
              This policy applies to information processed through our
              website and its features, including contact forms, email
              subscriptions, analytics, advertising, and other services we
              may enable. The information actually processed depends on
              the features available and how they are configured.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              2. Information We May Collect
            </h2>

            <h3 className="mb-2 mt-4 font-semibold text-gray-900">
              Information you provide
            </h3>

            <p>
              Depending on the features you use, you may provide information
              such as:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                Your email address when subscribing to opportunity updates.
              </li>
              <li>
                Your name, email address, message, and other details you
                choose to provide through a contact form.
              </li>
              <li>
                Information you provide when communicating with us about
                the website or its services.
              </li>
            </ul>

            <h3 className="mb-2 mt-5 font-semibold text-gray-900">
              Technical and usage information
            </h3>

            <p>
              Depending on the services enabled, technical information may
              be collected automatically. This can include browser type,
              device information, pages visited, referring pages, approximate
              location inferred from an IP address, and general interaction
              or diagnostic information.
            </p>

            <p className="mt-3">
              The information collected varies by service, browser settings,
              and applicable privacy choices.
            </p>

            <h3 className="mb-2 mt-5 font-semibold text-gray-900">
              Public opportunity information
            </h3>

            <p>
              Visitors can browse publicly available opportunity listings
              without creating an account, unless a particular feature
              explicitly requires one. Applying for an opportunity may take
              you to an external provider that collects information under
              its own privacy policy.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              3. How We Use Information
            </h2>

            <p>
              Where applicable, we may use information for purposes such as:
            </p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Providing and maintaining website features.</li>
              <li>
                Sending newsletters and opportunity updates to subscribers
                who have requested them.
              </li>
              <li>Responding to contact messages and enquiries.</li>
              <li>
                Understanding website usage and improving navigation,
                content, and performance.
              </li>
              <li>
                Maintaining website security and helping detect spam,
                abuse, or unauthorised activity.
              </li>
              <li>
                Operating, displaying, and measuring advertisements and
                supporting advertising services.
              </li>
              <li>
                Meeting applicable legal obligations and handling legitimate
                operational requirements.
              </li>
            </ul>

            <p className="mt-3">
              We seek to use information only for relevant purposes and in
              accordance with applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              4. Email Subscriptions and Communications
            </h2>

            <p>
              If you subscribe to Opportunity Sphere email updates, we use
              the information you provide to manage your subscription and
              send the communications you requested.
            </p>

            <p className="mt-3">
              Our subscription and email-delivery providers may process
              relevant information to operate the service and deliver
              messages.
            </p>

            <p className="mt-3">
              You can unsubscribe from marketing or newsletter emails using
              the unsubscribe link included in those messages, where
              available. We may retain limited information about your
              unsubscribe request to help ensure that your preference is
              respected.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              5. Contact Forms and Enquiries
            </h2>

            <p>
              If you contact us through our website or by email, we may
              process the information you provide to respond to your
              enquiry, address an issue, or maintain relevant communication
              records.
            </p>

            <p className="mt-3">
              Please avoid including passwords, financial account details,
              identity documents, or other sensitive information unless
              it is genuinely necessary and we have provided an appropriate
              secure method for submitting it.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              6. Cookies and Similar Technologies
            </h2>

            <p>
              Opportunity Sphere may use cookies and similar technologies
              to support website functionality, understand visitor activity,
              remember preferences, and operate other enabled features.
            </p>

            <p className="mt-3">
              Analytics and advertising services may also use cookies,
              identifiers, scripts, or comparable technologies to collect
              information about website usage and interactions with
              advertisements.
            </p>

            <p className="mt-3">
              You may be able to manage cookies through your browser
              settings and any consent or preference controls made available
              on the website. Restricting cookies may affect certain
              features.
            </p>

            <p className="mt-3">
              For more information, read our{" "}
              <Link
                href="/cookie-policy"
                className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              7. Analytics and Website Performance
            </h2>

            <p>
              Where enabled, analytics tools may help us understand website
              traffic, visitor interactions, and technical performance.
              Depending on the tool and its configuration, information may
              include pages visited, referral sources, browser or device
              details, and general usage statistics.
            </p>

            <p className="mt-3">
              These insights help us identify technical problems, evaluate
              which content is useful, and improve the visitor experience.
              Analytics providers process information according to their
              own terms, privacy policies, and applicable settings.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              8. Advertising and Third-Party Technologies
            </h2>

            <p>
              Opportunity Sphere may use third-party advertising services,
              such as Google AdSense, to display advertisements and help
              support the operation and maintenance of our website.
            </p>

            <p className="mt-3">
              Advertising providers may use cookies, web beacons, scripts,
              device identifiers, IP addresses, and similar technologies
              to deliver advertisements, measure advertising performance,
              prevent fraudulent activity, and understand interactions
              with advertising content.
            </p>

            <p className="mt-3">
              Depending on the advertising provider, your location,
              browser settings, and applicable privacy requirements,
              these technologies may collect information about your
              visits, device, browsing activity, and interactions
              with advertisements.
            </p>

            <p className="mt-3">
              Some advertisements may be personalised based on available
              information, while others may be non-personalised or
              contextual.
            </p>

            <p className="mt-3">
              Google, as a third-party vendor, may use cookies to serve
              advertisements based on your previous visits to this website
              or other websites. You can manage personalised advertising
              through{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
              >
                Google Ads Settings
              </a>
              , and you can learn more about how Google uses information
              from sites that use its services in{" "}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
              >
                Google&apos;s advertising policies
              </a>
              .
            </p>

            <p className="mt-3">
              Google and other advertising providers operate under
              their own privacy policies and terms. Opportunity Sphere
              does not control all information collection and processing
              carried out by these independent providers.
            </p>

            <p className="mt-3">
              Visitors are encouraged to review the relevant advertising
              providers' privacy policies and available privacy controls.
              You may also manage certain tracking technologies through
              your browser settings and any consent or preference controls
              provided on our website.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              9. Service Providers and Sharing of Information
            </h2>

            <p>
              We may use third-party providers to support website hosting,
              database operations, email delivery, analytics, security, and
              advertising, where applicable. These providers may process
              information on our behalf or in accordance with their own
              service arrangements.
            </p>

            <p className="mt-3">
              We may also disclose information where reasonably necessary
              to comply with legal obligations, respond to lawful requests,
              protect the rights and security of our website or users, or
              address fraud and abuse.
            </p>

            <p className="mt-3">
              We do not control the privacy practices of independent
              third-party websites or services. We encourage you to review
              their policies before providing information to them.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              10. Data Storage, Security, and International Transfers
            </h2>

            <p>
              We take reasonable technical and organisational measures
              appropriate to the information and services involved to help
              protect personal information against unauthorised access,
              alteration, loss, or disclosure.
            </p>

            <p className="mt-3">
              No online transmission or storage system can be guaranteed
              to be completely secure. You should also take care to protect
              your own devices and accounts.
            </p>

            <p className="mt-3">
              Some service providers may process or store information in
              countries other than your own. Where applicable, such
              processing and transfers should be handled in accordance
              with relevant legal requirements and safeguards.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              11. Data Retention
            </h2>

            <p>
              We retain personal information for as long as reasonably
              necessary for the purposes described in this policy, subject
              to applicable legal requirements and legitimate operational
              needs.
            </p>

            <p className="mt-3">
              Retention periods may differ according to the type of
              information, the service involved, and the reason the
              information was collected. Certain records may be retained
              where necessary to maintain security, comply with the law,
              or respect an unsubscribe request.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              12. Your Privacy Rights and Choices
            </h2>

            <p>
              Depending on your location and applicable law, you may have
              rights concerning your personal information. These may include
              requesting access to information, asking for inaccurate
              information to be corrected, requesting deletion, objecting
              to certain processing, or withdrawing consent where processing
              relies on consent.
            </p>

            <p className="mt-3">
              You can also choose not to subscribe to email updates and
              use available unsubscribe or cookie-preference controls.
              Some requests may be subject to legal exceptions or
              verification requirements.
            </p>

            <p className="mt-3">
              To ask a question or submit a privacy request, contact us
              using the details in Section 16.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              13. Children's Privacy
            </h2>

            <p>
              Opportunity Sphere is intended for people seeking educational,
              career, research, and related opportunities. We do not
              knowingly collect children's personal information in
              circumstances where parental or guardian consent is required
              but has not been obtained.
            </p>

            <p className="mt-3">
              If you believe a child has provided personal information to
              us inappropriately, please contact us so we can review the
              request and take appropriate action where necessary.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              14. External Websites and Opportunity Providers
            </h2>

            <p>
              Our listings may link to universities, employers, scholarship
              providers, government agencies, application portals, and
              other external websites.
            </p>

            <p className="mt-3">
              When you follow an external link, the destination website's
              own privacy policy and practices apply to the information
              you provide there. Opportunity Sphere does not control those
              websites and cannot guarantee their privacy or security
              practices.
            </p>

            <p className="mt-3">
              Before submitting an application or personal information,
              review the destination website and make sure it is an
              appropriate and trustworthy provider.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              15. Changes to This Privacy Policy
            </h2>

            <p>
              We may revise this policy to reflect changes to our website,
              service providers, data practices, or applicable legal
              requirements. When changes are published, we will update
              the date at the top of this page.
            </p>

            <p className="mt-3">
              We encourage visitors to review this page periodically to
              understand our current privacy practices.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-gray-900">
              16. Contact Us
            </h2>

            <p>
              If you have questions about this Privacy Policy or wish to
              make a privacy-related request, contact Opportunity Sphere:
            </p>

            <div className="mt-4 rounded-xl bg-gray-50 p-5">
              <p className="font-semibold text-gray-900">
                Opportunity Sphere
              </p>

              <p className="mt-2">
                Email:{" "}
                <a
                  href="mailto:contact@opportunitysphere.com"
                  className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
                >
                  contact@opportunitysphere.com
                </a>
              </p>

              <p className="mt-2">
                You may also visit our{" "}
                <Link
                  href="/contact"
                  className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
                >
                  Contact page
                </Link>
                .
              </p>
            </div>
          </section>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-6">
          <p className="text-sm leading-6 text-gray-600">
            Please also review our{" "}
            <Link
              href="/cookie-policy"
              className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
            >
              Cookie Policy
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

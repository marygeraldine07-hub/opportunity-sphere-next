import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions | Opportunity Sphere",
  description:
    "Read the Terms and Conditions governing the use of Opportunity Sphere, including opportunity listings, external links, subscriptions, intellectual property, and user responsibilities.",
  alternates: {
    canonical: "/terms-and-conditions",
  },
};

const lastUpdated = "October 12, 2026";

export default function TermsAndConditionsPage() {
  return (
    <main className="flex-1 bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12 lg:px-14">
        <header className="mb-10 border-b border-slate-200 pb-8">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wider text-blue-700">
            LEGAL
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Last updated: {lastUpdated}
          </p>

          <p className="mt-5 leading-7 text-slate-600">
            These Terms &amp; Conditions explain the rules that apply when
            you access or use Opportunity Sphere. Please read them carefully
            before using the website.
          </p>
        </header>

        <div className="space-y-9 text-base leading-7 text-slate-700">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              1. Acceptance of These Terms
            </h2>
            <p>
              Welcome to Opportunity Sphere. By accessing or using this
              website, you agree to these Terms &amp; Conditions and to
              applicable laws. If you do not agree with these terms, please
              discontinue use of the website.
            </p>
            <p className="mt-3">
              These terms apply to visitors and other individuals who access
              or use the website, including its opportunity listings,
              informational pages, contact features, and email subscription
              service where available.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              2. About Opportunity Sphere
            </h2>
            <p>
              Opportunity Sphere is an independent information platform that
              helps people discover opportunities such as scholarships,
              jobs, internships, grants, fellowships, conferences, courses,
              training programmes, and research opportunities.
            </p>
            <p className="mt-3">
              We publish information intended to help visitors identify
              opportunities that may be relevant to their academic,
              professional, or personal development. Unless a page expressly
              states otherwise, Opportunity Sphere is not the organisation
              providing, sponsoring, funding, or administering a listed
              opportunity.
            </p>
            <p className="mt-3">
              Listing an opportunity does not mean that its provider endorses
              Opportunity Sphere or that Opportunity Sphere endorses the
              provider.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              3. Accuracy and Verification of Opportunity Information
            </h2>
            <p>
              We make reasonable efforts to publish useful and accurate
              information. However, opportunity details can change after
              publication, and we cannot guarantee that every listing is
              complete, current, available, or free from errors.
            </p>
            <p className="mt-3">
              Details that may change include application deadlines,
              eligibility requirements, funding amounts, available places,
              application procedures, required documents, and official
              application links.
            </p>
            <p className="mt-3">
              Before applying or making a decision, you should consult the
              official website or contact the organisation responsible for
              the opportunity. Where available, use the official application
              link provided in the listing.
            </p>
            <p className="mt-3">
              We may correct, update, archive, or remove listings when
              appropriate. We do not guarantee that every opportunity will
              remain available on the website for a particular period.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              4. No Guarantee of Selection or Funding
            </h2>
            <p>
              Opportunity Sphere provides information to help visitors
              discover opportunities. We do not guarantee admission,
              employment, funding, a scholarship award, an interview, or
              acceptance into any programme listed on the website.
            </p>
            <p className="mt-3">
              Selection decisions are made by the relevant providers
              according to their own criteria and procedures. Meeting the
              published eligibility requirements does not necessarily
              guarantee selection.
            </p>
            <p className="mt-3">
              Our content is for general informational purposes and should
              not be treated as a substitute for official instructions or
              individual professional advice where such advice is needed.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              5. Applications, Fees, and Third-Party Organisations
            </h2>
            <p>
              Unless expressly stated otherwise, Opportunity Sphere does not
              receive, process, or decide applications for the opportunities
              listed on the website. Applications are generally submitted
              directly to the relevant organisation.
            </p>
            <p className="mt-3">
              You are responsible for checking application requirements,
              submitting accurate information, meeting deadlines, and
              confirming whether any application or participation fees
              apply.
            </p>
            <p className="mt-3">
              Opportunity Sphere does not request that you pay us in order
              to obtain an award, admission, or job through a listed
              opportunity unless a clearly identified service expressly
              states otherwise. Be cautious of requests for payment or
              sensitive information from third parties, and independently
              verify their legitimacy before proceeding.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              6. External Websites and Links
            </h2>
            <p>
              Our pages may contain links to websites operated by
              universities, employers, government agencies, scholarship
              providers, and other third parties.
            </p>
            <p className="mt-3">
              These links are provided for convenience and to help visitors
              find additional information. We do not control third-party
              websites and cannot guarantee the accuracy of their content,
              their security, their availability, or their privacy practices.
            </p>
            <p className="mt-3">
              Visiting an external website is your choice. You should review
              its terms, privacy policy, and application instructions before
              sharing personal information or taking any action.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              7. Acceptable Use
            </h2>
            <p>
              You agree to use Opportunity Sphere lawfully and responsibly.
              You must not:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Use the website for unlawful, fraudulent, or deceptive purposes.</li>
              <li>
                Attempt to gain unauthorised access to administrative
                features, accounts, systems, or data.
              </li>
              <li>
                Interfere with the operation, security, or availability of
                the website.
              </li>
              <li>
                Upload or submit malicious code or content intended to
                damage or disrupt the website.
              </li>
              <li>
                Submit false, misleading, unlawful, or unauthorised
                information through website forms.
              </li>
              <li>
                Copy, reproduce, redistribute, or commercially exploit
                protected website content in ways that violate applicable
                law or the rights of others.
              </li>
              <li>
                Use automated methods to access or collect website content
                in a manner that violates applicable law or interferes with
                the website.
              </li>
            </ul>
            <p className="mt-3">
              We may take reasonable steps to protect the website and its
              users if we identify misuse or activity that threatens its
              security or operation.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              8. Email Subscriptions and Communications
            </h2>
            <p>
              Where email subscriptions are available, visitors may choose
              to subscribe to receive opportunity updates and related
              communications.
            </p>
            <p className="mt-3">
              Please provide an email address that you are authorised to use.
              You may unsubscribe from optional subscription emails using
              the unsubscribe method provided in the message, where
              available.
            </p>
            <p className="mt-3">
              Unsubscribing from opportunity updates does not necessarily
              prevent us from sending a response to a message you submitted
              or other communications that are necessary to provide a
              service you requested.
            </p>
            <p className="mt-3">
              More information about the collection and handling of personal
              information is available in our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              9. Intellectual Property and Content Use
            </h2>
            <p>
              Unless otherwise stated, original materials created for
              Opportunity Sphere, including its branding, website design,
              original written content, and site presentation, are owned by
              Opportunity Sphere or used with appropriate authorisation.
              They may be protected by applicable intellectual property laws.
            </p>
            <p className="mt-3">
              You may access and use the website for personal,
              non-commercial informational purposes. You must not reproduce
              substantial portions of our original content, republish it as
              your own, or use it commercially without appropriate permission,
              except where permitted by law.
            </p>
            <p className="mt-3">
              Third-party names, logos, trademarks, photographs, and other
              materials remain the property of their respective owners.
              Their appearance on our website does not imply ownership by
              Opportunity Sphere or an endorsement of our platform.
            </p>
            <p className="mt-3">
              If you believe content on this website infringes your rights,
              please contact us with sufficient information to identify the
              material and explain your concern.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              10. Website Availability and Disclaimer
            </h2>
            <p>
              Opportunity Sphere is provided on an “as available” basis.
              Although we aim to maintain a useful and accessible service,
              we cannot guarantee uninterrupted access, error-free
              operation, or that the website will always be free of
              technical problems.
            </p>
            <p className="mt-3">
              We may update, suspend, restrict, or discontinue parts of the
              website when reasonably necessary, including for maintenance,
              security, or operational reasons.
            </p>
            <p className="mt-3">
              To the extent permitted by applicable law, we disclaim
              warranties that cannot lawfully be guaranteed in relation to
              the website and its informational content. Nothing in these
              terms excludes a right or liability that cannot legally be
              excluded or limited.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              11. Limitation of Liability
            </h2>
            <p>
              To the extent permitted by applicable law, Opportunity Sphere
              will not be liable for indirect or consequential losses
              arising from your use of, or inability to use, the website,
              reliance on opportunity information, changes made by
              opportunity providers, or interactions with third-party
              websites and organisations.
            </p>
            <p className="mt-3">
              This provision does not exclude or limit liability where doing
              so would be unlawful. Your statutory rights, where applicable,
              remain unaffected.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              12. Privacy and Cookies
            </h2>
            <p>
              Your use of the website may involve the processing of
              information as described in our{" "}
              <Link
                href="/privacy-policy"
                className="font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                Privacy Policy
              </Link>
              . Cookies and similar technologies, where used, are explained
              in our{" "}
              <Link
                href="/cookie-policy"
                className="font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                Cookie Policy
              </Link>
              .
            </p>
            <p className="mt-3">
              The technologies and choices available may depend on the
              services enabled on the website and the applicable legal
              requirements.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              13. Changes to These Terms
            </h2>
            <p>
              We may revise these Terms &amp; Conditions from time to time
              to reflect changes to the website, its features, or applicable
              requirements. When we make changes, we will update the date
              shown at the top of this page.
            </p>
            <p className="mt-3">
              The revised terms will apply from the time they are published,
              subject to any requirements imposed by applicable law.
              We encourage visitors to review this page periodically.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              14. Governing Law
            </h2>
            <p>
              These terms are subject to applicable laws. Any question
              concerning their interpretation or enforcement will be handled
              in accordance with the laws and jurisdiction that properly
              apply to the relevant dispute.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-slate-900">
              15. Contact Us
            </h2>
            <p>
              If you have questions about these Terms &amp; Conditions or
              believe that content on the website requires correction,
              please contact us.
            </p>
            <p className="mt-3">
              Email:{" "}
              <a
                href="mailto:contact@opportunitysphere.com"
                className="font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                contact@opportunitysphere.com
              </a>
            </p>
            <p className="mt-3">
              You can also visit our{" "}
              <Link
                href="/contact"
                className="font-medium text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>

        <nav
          aria-label="Related legal policies"
          className="mt-12 border-t border-slate-200 pt-6"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Related policies
          </h2>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link
              href="/privacy-policy"
              className="font-medium text-blue-700 hover:text-blue-900"
            >
              Privacy Policy
            </Link>
            <Link
              href="/cookie-policy"
              className="font-medium text-blue-700 hover:text-blue-900"
            >
              Cookie Policy
            </Link>
            <Link
              href="/contact"
              className="font-medium text-blue-700 hover:text-blue-900"
            >
              Contact Us
            </Link>
          </div>
        </nav>
      </article>
    </main>
  );
}
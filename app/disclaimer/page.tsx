import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimer | Opportunity Sphere",
  description:
    "Read the Opportunity Sphere disclaimer covering opportunity listings, deadlines, eligibility, external websites, advertising, and user responsibilities.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
        {/* Page header */}
        <header className="mb-10 border-b border-slate-200 pb-8">
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
            Legal
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Disclaimer
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Last updated: October 12, 2026
          </p>

          <p className="mt-5 text-base leading-8 text-slate-600">
            This Disclaimer explains the purpose and limitations of the
            information published on Opportunity Sphere. Please read it
            before relying on information found on our website.
          </p>
        </header>

        <div className="space-y-9 text-sm leading-7 text-slate-600 sm:text-base">
          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              1. General Information
            </h2>

            <p>
              Opportunity Sphere is an online platform that shares
              information about scholarships, jobs, grants, internships,
              fellowships, conferences, courses, training programmes,
              research opportunities and other academic or professional
              opportunities.
            </p>

            <p className="mt-3">
              The content is provided for general informational purposes.
              Although we make reasonable efforts to publish useful and
              accurate information, we cannot guarantee that every listing
              or page is complete, accurate, current or free from errors.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              2. Opportunity Information and Eligibility
            </h2>

            <p>
              Opportunities may be offered by universities, government
              agencies, employers, foundations, research institutions,
              companies and other organisations. We may summarise or
              reorganise publicly available information to help visitors
              understand an opportunity.
            </p>

            <p className="mt-3">
              Eligibility requirements, eligible countries, study levels,
              fields of study, funding arrangements and application
              procedures vary by provider. A summary on our website may not
              include every condition or exception in the official
              announcement.
            </p>

            <p className="mt-3">
              Always read the official announcement and confirm that you
              meet all requirements before applying. Publication on
              Opportunity Sphere does not mean that an opportunity is
              suitable for every visitor.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              3. No Guarantee of Selection or Success
            </h2>

            <p>
              Opportunity Sphere does not guarantee admission, employment,
              scholarship awards, grants, funding, invitations or selection
              for any opportunity featured on the website.
            </p>

            <p className="mt-3">
              Application decisions are made by the relevant opportunity
              providers. Meeting the stated eligibility criteria does not
              necessarily guarantee shortlisting or selection.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              4. External Websites and Third-Party Links
            </h2>

            <p>
              Our website may link to external websites, including official
              application portals and websites operated by institutions,
              employers and other organisations.
            </p>

            <p className="mt-3">
              These links are provided for convenience and further
              information. Unless expressly stated otherwise,
              Opportunity Sphere does not own or control those websites
              and is not responsible for their content, security,
              availability, policies or practices.
            </p>

            <p className="mt-3">
              Review the relevant website's terms and privacy policy before
              submitting information, making payments or using its
              services. The inclusion of a link does not constitute an
              endorsement of the linked website or its services.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              5. Applications and Fees
            </h2>

            <p>
              Unless a listing expressly states otherwise, applications
              should be submitted directly through the official platform
              or website of the organisation offering the opportunity.
              Opportunity Sphere is an information platform and does not
              make application decisions on behalf of providers.
            </p>

            <p className="mt-3">
              Some providers may charge legitimate application or
              processing fees, while others do not. Check the official
              announcement to confirm whether a fee applies and who is
              authorised to receive payment. Be cautious of unsolicited
              requests for money or claims that payment guarantees
              selection.
            </p>

            <p className="mt-3">
              We are not responsible for application outcomes, missed
              deadlines, payment disputes or technical problems on
              third-party application platforms.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              6. Deadlines and Availability
            </h2>

            <p>
              We make reasonable efforts to display deadlines and
              availability information accurately. However, a provider
              may change, extend, shorten, suspend or cancel an
              opportunity without notifying us.
            </p>

            <p className="mt-3">
              An opportunity may also close before its displayed deadline
              or become unavailable for reasons outside our control.
              Confirm the deadline, time zone and application status on
              the official provider's website before preparing or
              submitting an application.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              7. Funding and Financial Information
            </h2>

            <p>
              Listings may describe scholarships, tuition waivers,
              stipends, salaries, grants, travel support or other
              financial benefits. The precise value and conditions of
              these benefits depend on the provider's official terms.
            </p>

            <p className="mt-3">
              Amounts, currencies, payment schedules, covered expenses
              and funding conditions may change. Verify these details
              directly with the provider, including whether funding
              covers tuition, accommodation, travel, living expenses or
              only specific costs.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              8. Advertising and Sponsored Content
            </h2>

            <p>
              Opportunity Sphere may display advertisements from
              third-party advertising providers, including Google
              AdSense, if enabled on the website.
            </p>

            <p className="mt-3">
              Advertisements are distinct from our editorial content.
              The appearance of an advertisement does not, by itself,
              constitute an endorsement or recommendation by
              Opportunity Sphere. Advertisers and advertising providers
              may apply their own terms and privacy practices.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              9. User Responsibility and Fraud Awareness
            </h2>

            <p>
              Visitors are responsible for conducting appropriate
              research and verifying information before applying,
              paying fees or sharing personal information with an
              opportunity provider.
            </p>

            <p className="mt-3">
              Be cautious of suspicious messages, unofficial email
              addresses, requests for passwords, demands for unexpected
              payments and claims that an award or job is guaranteed.
              When in doubt, contact the organisation through contact
              details published on its verified official website.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              10. Errors, Updates and Corrections
            </h2>

            <p>
              Despite reasonable efforts to maintain helpful content,
              errors, omissions or outdated details may occasionally
              occur. We may correct, update or remove website content
              when necessary, including when information changes or a
              listing is found to be inaccurate.
            </p>

            <p className="mt-3">
              If you identify a material error in a listing, please
              contact us so that we can review it.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              11. Limitation of Responsibility
            </h2>

            <p>
              To the extent permitted by applicable law, Opportunity
              Sphere disclaims responsibility for decisions made solely
              on the basis of information published on the website and
              for losses arising from reliance on inaccurate or
              outdated listings, third-party websites or the actions
              of opportunity providers.
            </p>

            <p className="mt-3">
              Nothing in this Disclaimer excludes or limits any
              responsibility that cannot lawfully be excluded or
              limited under applicable law.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              12. Changes to This Disclaimer
            </h2>

            <p>
              We may revise this Disclaimer to reflect changes to our
              website, services or applicable requirements. When we
              publish an update, we will revise the date shown at the
              top of this page.
            </p>

            <p className="mt-3">
              Visitors should review this page periodically to remain
              informed about the current Disclaimer.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              13. Contact Us
            </h2>

            <p>
              If you have questions about this Disclaimer or notice
              information that may need correction, please contact
              Opportunity Sphere.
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

            <div className="mt-5">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Contact Us <span className="ml-2" aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </div>

        {/* Back link */}
        <div className="mt-10 border-t border-slate-200 pt-6">
          <Link
            href="/"
            className="font-medium text-blue-700 transition-colors hover:text-blue-900"
          >
            ← Back to Opportunity Sphere
          </Link>
        </div>
      </article>
    </main>
  );
}
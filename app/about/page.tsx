import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Opportunity Sphere | Discover Opportunities",
  description:
    "Learn about Opportunity Sphere, an independent platform helping students, graduates, researchers, and professionals discover scholarships, jobs, grants, internships, fellowships, and more.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Opportunity Sphere",
    description:
      "Discover our mission, the opportunities we cover, and how we help people explore educational and professional possibilities.",
    url: "https://www.opportunitysphere.com/about",
    siteName: "Opportunity Sphere",
    type: "website",
  },
};

const opportunityTypes = [
  {
    icon: "🎓",
    title: "Scholarships",
    description:
      "Explore educational funding opportunities for eligible undergraduate, master's, doctoral, and other students. Listings may include funding coverage, eligibility criteria, study destinations, and application deadlines when available.",
    href: "/scholarships",
  },
  {
    icon: "💼",
    title: "Jobs",
    description:
      "Find employment opportunities across different sectors, experience levels, and professional fields. Review the advertised role, qualifications, location, and official application instructions before applying.",
    href: "/jobs",
  },
  {
    icon: "💰",
    title: "Grants",
    description:
      "Discover funding opportunities for eligible researchers, organisations, entrepreneurs, community projects, and other initiatives. Grant purposes, eligible applicants, and funding conditions vary by provider.",
    href: "/grants",
  },
  {
    icon: "🚀",
    title: "Internships",
    description:
      "Explore practical work and learning opportunities that may help participants gain experience, develop professional skills, and learn about different industries and research environments.",
    href: "/internships",
  },
  {
    icon: "🌍",
    title: "Fellowships",
    description:
      "Find fellowship programmes that may support research, leadership development, professional training, academic advancement, or specialised projects.",
    href: "/fellowships",
  },
  {
    icon: "🔬",
    title: "PhD & Research",
    description:
      "Explore doctoral opportunities, research positions, and related academic programmes. Check each provider's requirements for qualifications, research interests, funding, and application documents.",
    href: "/phd-research",
  },
  {
    icon: "🤝",
    title: "Conferences",
    description:
      "Discover academic and professional conferences, calls for participation, and related events. Confirm registration requirements, event dates, participation costs, and funding availability with the organiser.",
    href: "/conferences",
  },
  {
    icon: "📚",
    title: "Courses & Training",
    description:
      "Explore courses, training programmes, and learning opportunities that may help you build knowledge, strengthen practical skills, or pursue a new area of interest.",
    href: "/courses-training",
  },
];

const informationSteps = [
  {
    number: "01",
    title: "Explore the listing",
    description:
      "Read the opportunity description to understand its purpose, intended applicants, location, benefits, and other available details.",
  },
  {
    number: "02",
    title: "Review eligibility",
    description:
      "Check the provider's official requirements carefully. Academic qualifications, nationality, work experience, age limits, and other conditions can differ between opportunities.",
  },
  {
    number: "03",
    title: "Confirm the deadline",
    description:
      "Check the official provider's website for the current closing date, time zone, required documents, and any changes to the application schedule.",
  },
  {
    number: "04",
    title: "Apply through the official source",
    description:
      "Follow the provider's application instructions and submit your application directly through its authorised channel unless a listing explicitly states otherwise.",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-white text-slate-800">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 px-4 py-20 text-white sm:px-6 sm:py-28 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-blue-200">
            ABOUT OPPORTUNITY SPHERE
          </span>

          <h1 className="mt-7 max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Connecting people to{" "}
            <span className="text-blue-300">
              opportunities that matter.
            </span>
          </h1>

          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300 sm:text-xl">
            Opportunity Sphere helps people discover educational,
            professional, and research opportunities by bringing useful
            information together in one accessible place.
          </p>

          <p className="mt-5 max-w-3xl leading-7 text-slate-400">
            Whether you are searching for a scholarship, exploring a career
            opportunity, looking for research funding, or planning your next
            professional step, our platform helps you find opportunities
            worth exploring.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/opportunities"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Explore Opportunities
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg border border-white/25 px-6 py-3 font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction and mission */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.5fr_0.8fr] lg:gap-16">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
              Our purpose
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Making opportunities easier to discover
            </h2>

            <div className="mt-6 space-y-5 leading-8 text-slate-600">
              <p>
                Finding a suitable opportunity often involves searching
                across university websites, employer career pages, research
                institutions, government programmes, foundations, and other
                information sources. Important details may be spread across
                several pages, making it difficult to know where to begin.
              </p>

              <p>
                Opportunity Sphere exists to make that discovery process
                more manageable. We bring information about different types
                of opportunities together so visitors can explore available
                options, understand their general requirements, and find
                the official sources needed to take the next step.
              </p>

              <p>
                Our audience includes students, recent graduates, job
                seekers, researchers, academics, professionals, and others
                interested in further education, funding, employment,
                training, or professional development.
              </p>

              <p>
                We recognise that people have different backgrounds,
                qualifications, interests, and ambitions. Our aim is to
                help visitors discover possibilities they can investigate
                further, rather than assume that one opportunity will suit
                everyone.
              </p>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-blue-100 bg-blue-50 p-7 sm:p-8">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
            >
              🎯
            </div>

            <h3 className="mt-5 text-2xl font-bold text-slate-950">
              Our mission
            </h3>

            <p className="mt-4 leading-7 text-slate-700">
              To make useful educational and professional opportunities
              easier to discover by organising relevant information and
              directing visitors towards official sources.
            </p>

            <div className="mt-6 border-t border-blue-200 pt-5">
              <h4 className="font-semibold text-slate-900">
                What guides our work
              </h4>

              <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-700">
                <li className="flex gap-3">
                  <span className="text-blue-700" aria-hidden="true">
                    ✓
                  </span>
                  <span>Clear and useful opportunity information</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-700" aria-hidden="true">
                    ✓
                  </span>
                  <span>Practical details that support informed decisions</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-700" aria-hidden="true">
                    ✓
                  </span>
                  <span>Encouraging verification through official sources</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Opportunity categories */}
      <section className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
              What you can find
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Different opportunities for different goals
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Opportunity Sphere covers several areas of education,
              employment, funding, research, and professional development.
              The information available for each listing depends on what
              the opportunity provider publishes.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {opportunityTypes.map((item) => (
              <article
                key={item.title}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl"
                >
                  {item.icon}
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-950">
                  {item.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                  {item.description}
                </p>

                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  Explore {item.title}
                  <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How the platform helps */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
              How to use the platform
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              From discovery to an informed application
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Finding a listing is only the beginning. A careful review of
              the opportunity and its official requirements can help you
              decide whether it is worth pursuing.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              We encourage visitors to consider their own qualifications,
              interests, circumstances, and goals before investing time in
              an application.
            </p>

            <Link
              href="/opportunities"
              className="mt-7 inline-flex items-center justify-center rounded-lg bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              Browse All Opportunities
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Link>
          </div>

          <div className="space-y-4">
            {informationSteps.map((step) => (
              <article
                key={step.number}
                className="flex gap-5 rounded-xl border border-slate-200 p-5 sm:p-6"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-700">
                  {step.number}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-950">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial approach */}
      <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">
              Our approach to information
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Useful details, clear expectations
            </h2>

            <p className="mt-5 leading-8 text-slate-300">
              Opportunity listings can be most useful when readers can
              understand what is being offered, who may qualify, what
              benefits are available, and how to find the official
              application process.
            </p>

            <p className="mt-4 leading-8 text-slate-300">
              Where information is available, listings may include
              eligibility criteria, funding arrangements, study levels,
              fields of interest, locations, deadlines, and application
              links. The details vary according to each provider and
              opportunity.
            </p>
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">
              Accuracy and responsibility
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Verify important details before applying
            </h2>

            <p className="mt-5 leading-8 text-slate-300">
              Opportunity information can change. Deadlines may pass,
              programmes may close, and eligibility or funding conditions
              may be revised by the provider. We aim to make information
              useful, but we cannot guarantee that every listing remains
              current at all times.
            </p>

            <p className="mt-4 leading-8 text-slate-300">
              Always confirm important details on the official provider's
              website before applying. If you notice a possible error or
              outdated listing on Opportunity Sphere, please contact us so
              we can review it.
            </p>

            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-300 underline decoration-blue-400/50 underline-offset-4 hover:text-white"
            >
              Report an issue or contact us
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Independence */}
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-2xl border border-amber-200 bg-amber-50 p-7 sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
            >
              🔎
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-950">
                An independent information platform
              </h2>

              <p className="mt-4 leading-8 text-slate-700">
                Opportunity Sphere is an independent platform for discovering
                opportunity information. Unless explicitly stated, we are
                not affiliated with, sponsored by, or acting on behalf of
                the universities, employers, funding bodies, governments,
                or other organisations whose opportunities may appear on
                our website.
              </p>

              <p className="mt-4 leading-8 text-slate-700">
                We do not make selection decisions for these organisations
                and cannot guarantee admission, employment, funding, or
                acceptance into a programme. Application decisions remain
                with the relevant provider.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                For further information about using this website, please
                read our{" "}
                <Link
                  href="/terms-and-conditions"
                  className="font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950"
                >
                  Terms &amp; Conditions
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social links */}
      <section className="border-t border-slate-200 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
            Stay connected
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            Connect with Opportunity Sphere
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-8 text-slate-600">
            Follow our social channels for announcements and updates about
            the platform and the opportunities we publish.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a
              href="https://www.linkedin.com/company/opportunity-sphere01/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
              aria-label="Visit Opportunity Sphere on LinkedIn"
            >
              LinkedIn <span className="ml-2" aria-hidden="true">↗</span>
            </a>

            <a
              href="https://www.facebook.com/OpportunitySphere001"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
              aria-label="Visit Opportunity Sphere on Facebook"
            >
              Facebook <span className="ml-2" aria-hidden="true">↗</span>
            </a>

            <a
              href="https://x.com/opportunisphere?s=11"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
              aria-label="Visit Opportunity Sphere on X"
            >
              X <span className="ml-2" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl bg-blue-700 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your next opportunity could start here.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
            Explore opportunities, read the requirements carefully, and
            follow the official application instructions to find options
            that align with your goals.
          </p>

          <Link
            href="/opportunities"
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 font-semibold text-blue-800 transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-700"
          >
            Explore Opportunities
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
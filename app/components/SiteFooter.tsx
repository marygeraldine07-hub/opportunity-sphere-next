import Link from "next/link";

const opportunityLinks = [
  { label: "All Opportunities", href: "/opportunities" },
  { label: "Scholarships", href: "/scholarships" },
  { label: "Jobs", href: "/jobs" },
  { label: "Internships", href: "/internships" },
  { label: "Grants", href: "/grants" },
  { label: "Fellowships", href: "/fellowships" },
  { label: "Conferences", href: "/conferences" },
  { label: "Courses & Training", href: "/courses-training" },
  { label: "PhD & Research", href: "/phd-research" },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Cookie Policy", href: "/cookie-policy" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
        {/* Brand */}
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-xl font-bold text-white"
            aria-label="Opportunity Sphere homepage"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-extrabold text-white">
              O
            </span>

            <span>
              Opportunity<span className="text-blue-400">Sphere</span>
            </span>
          </Link>

          <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">
            Discover scholarships, jobs, grants, internships, fellowships,
            conferences and research opportunities. Explore opportunities
            from around the world and take your next academic or professional
            step.
          </p>

          <p className="mt-4 text-sm text-slate-400">
            Connecting people to opportunities.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Explore
          </h2>

          <ul className="space-y-3 text-sm">
            {opportunityLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Platform and Connect */}
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Platform
          </h2>

          <ul className="space-y-3 text-sm">
            <li>
              <Link
                href="/about"
                className="transition-colors hover:text-white"
              >
                About Us
              </Link>
            </li>

            <li>
              <Link
                href="/contact"
                className="transition-colors hover:text-white"
              >
                Contact Us
              </Link>
            </li>

            <li>
              <Link
                href="/opportunities"
                className="transition-colors hover:text-white"
              >
                Browse Opportunities
              </Link>
            </li>
          </ul>

          <h2 className="mb-4 mt-8 text-sm font-bold uppercase tracking-wider text-white">
            Connect
          </h2>

          <ul className="space-y-3 text-sm">
            <li>
              <a
                href="https://www.linkedin.com/company/opportunity-sphere01/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                LinkedIn
              </a>
            </li>

            <li>
              <a
                href="https://www.facebook.com/OpportunitySphere001"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Facebook
              </a>
            </li>

            <li>
              <a
                href="https://x.com/opportunisphere?s=11"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                X
              </a>
            </li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            Legal
          </h2>

          <ul className="space-y-3 text-sm">
            {legalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-center text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>
            © 2026 Opportunity Sphere. All rights reserved.
          </p>

          <p>
            Information is provided to help visitors discover opportunities.
            Always verify details with the official provider.
          </p>
        </div>
      </div>
    </footer>
  );
}
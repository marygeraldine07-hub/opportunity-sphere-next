"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "Opportunities", href: "/opportunities" },
  { label: "Scholarships", href: "/scholarships" },
  { label: "Jobs", href: "/jobs" },
  { label: "Internships", href: "/internships" },
  { label: "Grants", href: "/grants" },
];

const moreLinks = [
  { label: "Fellowships", href: "/fellowships" },
  { label: "Conferences", href: "/conferences" },
  { label: "Courses & Training", href: "/courses-training" },
  { label: "PhD & Research", href: "/phd-research" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMenus() {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  }

  function linkClass(href: string) {
    return [
      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      isActive(href)
        ? "bg-blue-50 text-blue-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-blue-700",
    ].join(" ");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo: clicking it always returns visitors home */}
        <Link
          href="/"
          onClick={closeMenus}
          className="inline-flex shrink-0 items-center gap-2"
          aria-label="Opportunity Sphere home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-xl font-extrabold text-white">
            O
          </span>

          <span className="text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">
            Opportunity<span className="text-blue-700">Sphere</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}

          {/* Additional pages */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              aria-expanded={moreMenuOpen}
              aria-haspopup="true"
              className={[
                "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                moreLinks.some((item) => isActive(item.href))
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-blue-700",
              ].join(" ")}
            >
              More
              <span aria-hidden="true">{moreMenuOpen ? "▲" : "▼"}</span>
            </button>

            {moreMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close additional navigation"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setMoreMenuOpen(false)}
                />

                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  {moreLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className={[
                        "block rounded-lg px-3 py-2.5 text-sm transition-colors",
                        isActive(item.href)
                          ? "bg-blue-50 font-semibold text-blue-700"
                          : "text-slate-700 hover:bg-slate-50 hover:text-blue-700",
                      ].join(" ")}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 xl:hidden"
          onClick={() => {
            setMobileMenuOpen(!mobileMenuOpen);
            setMoreMenuOpen(false);
          }}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg xl:hidden sm:px-6"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2">
            {primaryLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}

            {moreLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
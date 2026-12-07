
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SubscribeForm from "@/app/components/SubscribeForm";
import type { Opportunity } from "@/app/types/opportunity";

const categories = [
  { name: "Scholarships", emoji: "🎓", href: "/scholarships", color: "#e8efff", description: "Education funding and financial support." },
  { name: "Jobs", emoji: "💼", href: "/jobs", color: "#e3f7ed", description: "Employment and career opportunities." },
  { name: "Grants", emoji: "💰", href: "/grants", color: "#fff0d8", description: "Funding for projects and research." },
  { name: "Internships", emoji: "🌱", href: "/internships", color: "#e4f6f7", description: "Practical experience and career development." },
  { name: "Fellowships", emoji: "🌍", href: "/fellowships", color: "#f1e8ff", description: "Research, leadership and professional programmes." },
  { name: "Conferences", emoji: "🎤", href: "/conferences", color: "#ffe9e8", description: "Academic events and professional networking." },
  { name: "Courses & Training", emoji: "📚", href: "/courses-training", color: "#e8f5e9", description: "Build skills through learning programmes." },
  { name: "PhD & Research", emoji: "🔬", href: "/phd-research", color: "#fce8f3", description: "Doctoral study and research opportunities." },
];

const goals = [
  { emoji: "🎓", title: "Fund my education", description: "Explore scholarships, tuition assistance and funding options for your next academic step.", href: "/scholarships" },
  { emoji: "💼", title: "Advance my career", description: "Discover jobs and internships that may help you develop professional experience.", href: "/jobs" },
  { emoji: "🚀", title: "Fund my project", description: "Explore grants and research funding that may support eligible projects and initiatives.", href: "/grants" },
  { emoji: "🔬", title: "Pursue research", description: "Find doctoral programmes, research opportunities and fellowships.", href: "/phd-research" },
];

const listingSections = [
  { title: "Latest Scholarships", eyebrow: "Invest in your education", description: "Explore education funding, scholarship programmes and financial support for eligible students.", href: "/scholarships", category: "scholarship" },
  { title: "Latest Fellowships", eyebrow: "Grow your impact", description: "Discover research, leadership and professional development programmes.", href: "/fellowships", category: "fellowship" },
  { title: "Latest Grants", eyebrow: "Support your ideas", description: "Explore funding opportunities for eligible projects, research and initiatives.", href: "/grants", category: "grant" },
  { title: "Latest Jobs", eyebrow: "Take your next step", description: "Browse employment opportunities across different sectors and locations.", href: "/jobs", category: "job" },
];

type OpportunitiesApiResponse = {
  opportunities: Opportunity[];
  total: number;
  page: number;
  totalPages: number;
  countries: string[];
  error?: string;
};

function asText(value: string | string[] | null | undefined): string {
  if (Array.isArray(value)) return value.join(", ");
  return value ?? "";
}

function normalizeSearchText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function categoryValues(value: string | string[] | null | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }

  if (!value) return [];

  const trimmed = value.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // Treat invalid JSON as ordinary text.
    }
  }

  return trimmed
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function categoryText(opportunity: Opportunity): string {
  return categoryValues(opportunity.category).join(", ");
}

function matchesCategory(opportunity: Opportunity, requested: string): boolean {
  return categoryValues(opportunity.category).some((category) =>
    category.toLowerCase().includes(requested.toLowerCase())
  );
}

function parseDeadline(value: string | null): Date | null {
  if (!value) return null;

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T12:00:00` : value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value: string | null): string {
  if (!value) return "See opportunity details";

  const date = parseDeadline(value);
  if (!date) return "Check official details";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatCreatedDate(
  createdAt: string | null,
  publishAt?: string | null
): string {
  // Scheduled opportunities display their actual publication date.
  const value = publishAt || createdAt;

  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function isExpired(deadline: string | null): boolean {
  if (!deadline) return false;

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(deadline);

  if (dateOnly) {
    const deadlineEnd = new Date(`${deadline}T23:59:59.999`);
    if (Number.isNaN(deadlineEnd.getTime())) return false;
    return deadlineEnd.getTime() < Date.now();
  }

  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return false;

  return date.getTime() < Date.now();
}

/**
 * Only published opportunities whose publication time has arrived
 * may appear in public homepage sections or homepage search suggestions.
 */
function isPubliclyVisible(opportunity: Opportunity): boolean {
  const record = opportunity as Opportunity & {
    publication_status?: string | null;
    publish_at?: string | null;
  };

  if (record.publication_status !== "published") {
    return false;
  }

  if (!record.publish_at) {
    return true;
  }

  const publishTimestamp = new Date(record.publish_at).getTime();

  return Number.isFinite(publishTimestamp) && publishTimestamp <= Date.now();
}

function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const category = categoryValues(opportunity.category)[0] || "Opportunity";
  const slug = opportunity.slug || String(opportunity.id);
  const studyLevels = categoryValues(opportunity.study_level);

  const categoryEmoji =
    categories.find((item) =>
      category.toLowerCase().includes(item.name.toLowerCase().replace(/s$/, ""))
    )?.emoji || "✨";

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      <Link
        href={`/opportunity/${encodeURIComponent(slug)}`}
        className="flex h-full min-w-0 flex-col"
        aria-label={`View ${opportunity.title || "opportunity"}`}
      >
        <div className="relative flex h-36 shrink-0 items-center justify-center overflow-hidden bg-slate-100 min-[400px]:h-40 sm:h-44">
          {opportunity.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={opportunity.image_url}
              alt={opportunity.title || "Opportunity"}
              width={800}
              height={450}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
              <span className="text-4xl sm:text-5xl" aria-hidden="true">
                {categoryEmoji}
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/70" />
          <span className="absolute left-2 top-2 max-w-[65%] truncate rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-blue-800 shadow-sm sm:left-3 sm:top-3">
            {category}
          </span>
          {opportunity.featured && (
            <span className="absolute right-2 top-2 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-800 shadow-sm sm:right-3 sm:top-3 sm:text-xs">
              ★ Featured
            </span>
          )}
          <div className="absolute bottom-2 left-2 right-2 flex flex-wrap items-end gap-1 sm:bottom-3 sm:left-3 sm:right-3 sm:gap-1.5">
            {opportunity.country && (
              <span className="inline-flex max-w-full items-center break-words rounded-md border border-white/20 bg-slate-950/75 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm sm:text-xs">
                <span className="mr-1" aria-hidden="true">📍</span>
                {opportunity.country}
              </span>
            )}
            {studyLevels.map((level, index) => (
              <span
                key={`${level}-${index}`}
                className="inline-flex max-w-full break-words rounded-md border border-white/20 bg-slate-950/75 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm sm:text-xs"
              >
                {level}
              </span>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
          <h3 className="line-clamp-3 break-words text-base font-bold leading-snug text-slate-900 transition group-hover:text-blue-700 sm:line-clamp-2 sm:text-lg">
            {opportunity.title || "Opportunity details"}
          </h3>

          {opportunity.organization && (
            <p className="mt-1.5 line-clamp-2 break-words text-justify text-xs leading-5 text-slate-500 sm:line-clamp-1 sm:text-sm">
              {opportunity.organization}
            </p>
          )}

          {opportunity.funding && (
            <p className="mt-2.5 break-words text-xs font-semibold text-emerald-700 sm:text-sm">
              {opportunity.funding}
            </p>
          )}

          <div className="mt-3 border-t border-slate-100 pt-3">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 sm:text-xs">Date added</p>
                <p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-800 sm:text-sm">
                  {formatCreatedDate(
                    opportunity.created_at,
                    (opportunity as Opportunity & {
                      publish_at?: string | null;
                    }).publish_at
                  )}
                </p>
              </div>

              <div className="min-w-0 border-l border-slate-100 pl-2 sm:pl-3">
                <p className="text-[11px] text-slate-500 sm:text-xs">Deadline</p>
                <p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-800 sm:text-sm">
                  {formatDate(opportunity.deadline)}
                </p>
              </div>
            </div>

            <div className="mt-2 flex justify-end">
              <span
                className="text-lg font-bold text-blue-700 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              >
                →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <div className="mb-6 flex min-w-0 flex-col justify-between gap-3 sm:mb-7 sm:flex-row sm:items-end sm:gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700 sm:text-xs sm:tracking-[0.18em]">
          {eyebrow}
        </p>
        <h2 className="mt-2 break-words text-xl font-extrabold leading-tight tracking-tight text-slate-950 min-[400px]:text-2xl sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-justify text-sm leading-6 text-slate-600 sm:text-base">
          {description}
        </p>
      </div>

      <Link
        href={href}
        className="inline-flex w-fit shrink-0 items-center py-1 text-sm font-bold text-blue-700 hover:text-blue-900"
      >
        View all →
      </Link>
    </div>
  );
}

export default function HomeClient({
  initialOpportunities,
  initialError,
}: {
  initialOpportunities: Opportunity[];
  initialError: string;
}) {
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>(initialOpportunities);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(
    initialOpportunities.length === 0 && !initialError
  );

  const [error, setError] = useState(initialError);

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      async function fetchPage(page: number): Promise<OpportunitiesApiResponse> {
        const response = await fetch(
          `/api/opportunities?page=${page}&includeExpired=true`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result =
          (await response.json()) as OpportunitiesApiResponse;

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load opportunities."
          );
        }

        if (!Array.isArray(result.opportunities)) {
          throw new Error("The opportunities response was invalid.");
        }

        return result;
      }

      // Fetch the first page to determine how many pages exist.
      const firstPage = await fetchPage(1);

      // Retrieve all remaining pages from Neon.
      const remainingPages = await Promise.all(
        Array.from(
          { length: Math.max(0, firstPage.totalPages - 1) },
          (_, index) => fetchPage(index + 2)
        )
      );

      const allOpportunities = [
        ...firstPage.opportunities,
        ...remainingPages.flatMap((page) => page.opportunities),
      ];

      setOpportunities(
        allOpportunities.filter(
          (item) => Boolean(item.title) && isPubliclyVisible(item)
        )
      );
    } catch (fetchError) {
      console.error("Could not load opportunities from Neon:", fetchError);

      setError(
        "We couldn't load opportunities right now. Please try again shortly."
      );

      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialOpportunities.length === 0 && !initialError) {
      void loadOpportunities();
    }
  }, [initialOpportunities.length, initialError, loadOpportunities]);

  const normalizedSearch = normalizeSearchText(search);
  const searchTerms = normalizedSearch ? normalizedSearch.split(" ") : [];

  const searchResults = useMemo(() => {
    if (searchTerms.length === 0) return [];

    return opportunities
      .filter((item) => {
        if (!isPubliclyVisible(item)) return false;

        const searchable = normalizeSearchText(
          [
            item.title,
            item.organization,
            categoryText(item),
            item.country,
            asText(item.study_level),
            asText(item.field),
            item.funding,
            item.description,
          ]
            .filter(Boolean)
            .join(" ")
        );

        return searchTerms.every((term) => searchable.includes(term));
      })
      .slice(0, 5);
  }, [opportunities, normalizedSearch]);

  const currentOpportunities = useMemo(
    () =>
      opportunities.filter(
        (item) => isPubliclyVisible(item) && !isExpired(item.deadline)
      ),
    [opportunities]
  );

  const featured = useMemo(
    () => currentOpportunities.filter((item) => item.featured).slice(0, 6),
    [currentOpportunities]
  );

  function openSearchResults() {
    const query = search.trim();

    window.location.href = query
      ? `/opportunities?search=${encodeURIComponent(query)}`
      : "/opportunities";
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
      <div className="bg-slate-950 px-3 py-2 text-center text-[11px] font-medium leading-5 text-white sm:px-4 sm:text-sm">
        Your next opportunity could change everything. Start exploring today.
      </div>

      <section className="relative overflow-hidden bg-slate-950">
        <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl sm:h-96 sm:w-96" />
        <div className="pointer-events-none absolute -bottom-36 left-1/4 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl sm:h-80 sm:w-80" />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 min-[400px]:py-12 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          <div className="min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs leading-5 text-blue-100 sm:px-4 sm:text-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span>Opportunities for your next big step</span>
            </div>

            <h1 className="mt-5 max-w-3xl break-words text-3xl font-black leading-[1.12] tracking-tight text-white min-[400px]:text-4xl sm:mt-7 sm:text-5xl lg:text-6xl">
              Find the opportunity that moves{" "}
              <span className="text-blue-300">you forward.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-justify text-sm leading-6 text-slate-300 min-[400px]:text-base min-[400px]:leading-7 sm:mt-6 sm:text-lg sm:leading-8">
              Opportunity Sphere helps students, graduates, researchers and
              professionals discover scholarships, jobs, grants, internships,
              fellowships and learning programmes. Explore the available
              details, review eligibility requirements and follow the official
              application instructions before applying.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap">
              <Link
                href="/opportunities"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-4 py-3 text-center text-sm font-bold text-slate-950 transition hover:bg-blue-50 sm:px-6 sm:py-3.5"
              >
                Explore opportunities →
              </Link>

              <Link
                href="/scholarships"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10 sm:px-6 sm:py-3.5"
              >
                Find scholarships
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 text-xs leading-5 text-slate-300 min-[400px]:grid-cols-2 sm:mt-9 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-3 sm:text-sm">
              <span>✓ Multiple opportunity types</span>
              <span>✓ Local and international options</span>
              <span className="min-[400px]:col-span-2 sm:col-span-1">
                ✓ Official application links where provided
              </span>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl backdrop-blur sm:rounded-3xl sm:p-7">
            <div className="mb-4 sm:mb-5">
              <p className="text-xs font-semibold leading-5 text-blue-200 sm:text-sm">
                YOUR NEXT STEP STARTS HERE
              </p>

              <h2 className="mt-2 text-xl font-bold leading-tight text-white sm:text-2xl">
                What are you looking for?
              </h2>

              <p className="mt-2 text-justify text-sm leading-6 text-slate-300">
                Search the available listings by title, organisation, country,
                study level, field, description or funding type.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                openSearchResults();
              }}
              className="flex min-w-0 flex-col gap-2 rounded-xl bg-white p-2 min-[400px]:flex-row sm:rounded-2xl"
            >
              <label htmlFor="opportunity-search" className="sr-only">
                Search opportunities
              </label>

              <input
                id="opportunity-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="e.g. fully funded PhD..."
                className="min-h-11 min-w-0 w-full flex-1 rounded-lg px-3 py-3 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 sm:text-sm"
              />

              <button
                type="submit"
                className="min-h-11 w-full shrink-0 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 min-[400px]:w-auto"
              >
                Search
              </button>
            </form>

            {normalizedSearch && (
              <div className="mt-3 overflow-hidden rounded-xl bg-white text-slate-900">
                {loading ? (
                  <p className="p-3 text-sm text-slate-500 sm:p-4">
                    Loading matching opportunities…
                  </p>
                ) : searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/opportunity/${encodeURIComponent(
                        item.slug || String(item.id)
                      )}`}
                      className="block border-b border-slate-100 px-3 py-3 last:border-0 hover:bg-blue-50 sm:px-4"
                    >
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                        {item.title}
                        {isExpired(item.deadline) && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">
                            Deadline passed
                          </span>
                        )}
                      </span>

                      <span className="mt-1 block break-words text-xs text-slate-500">
                        {[item.organization, item.country]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>

                      <span className="mt-1 block text-xs text-slate-500">
                        Deadline: {formatDate(item.deadline)}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="p-3 text-justify text-sm leading-6 text-slate-500 sm:p-4">
                    No matching opportunities found in the current listings.
                    Try another keyword or view all results.
                  </p>
                )}

                <button
                  type="button"
                  onClick={openSearchResults}
                  className="block min-h-11 w-full bg-blue-50 px-3 py-3 text-left text-sm font-bold text-blue-800 hover:bg-blue-100 sm:px-4"
                >
                  See all search results →
                </button>
              </div>
            )}

            <div className="mt-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">
                Popular searches
              </p>

              <div className="flex flex-wrap gap-2">
                {["Fully funded", "PhD", "Internships", "Remote jobs"].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearch(term)}
                      className="min-h-9 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-100 bg-white">
        <h2 className="sr-only">Opportunity Sphere at a glance</h2>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 gap-y-5 px-4 py-6 min-[400px]:gap-5 sm:px-6 sm:py-7 md:grid-cols-4 lg:px-8">
          {[
            ["8", "Main categories"],
            ["Global", "Local and international listings"],
            ["Recent", "Listings ordered by date added"],
            ["Official links", "Application information where available"],
          ].map(([value, label]) => (
            <div key={label} className="min-w-0 text-center">
              <p className="break-words text-lg font-extrabold leading-tight text-blue-800 min-[400px]:text-xl sm:text-2xl">
                {value}
              </p>
              <p className="mx-auto mt-1 max-w-40 text-xs leading-5 text-slate-500 sm:text-sm">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <SectionHeading
          eyebrow="Browse by category"
          title="Find opportunities that fit your goals"
          description="Choose a category to explore relevant listings, review the details and check the application requirements."
          href="/opportunities"
        />

        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group flex min-w-0 flex-col rounded-xl border border-slate-200 p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md sm:rounded-2xl sm:p-5"
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-2xl sm:h-12 sm:w-12"
                style={{ backgroundColor: category.color }}
                aria-hidden="true"
              >
                {category.emoji}
              </span>

              <h3 className="mt-3 break-words text-base font-bold text-slate-900 group-hover:text-blue-700 sm:mt-4">
                {category.name}
              </h3>

              <p className="mt-2 text-justify text-sm leading-5 text-slate-600">
                {category.description}
              </p>

              <span className="mt-3 inline-block text-xs font-bold text-blue-700 sm:mt-4">
                Explore listings →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-10 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Start with your goal"
            title="Make your next move count"
            description="Not sure where to begin? Choose the goal that best describes what you want to achieve."
            href="/opportunities"
          />

          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {goals.map((goal) => (
              <Link
                key={goal.title}
                href={goal.href}
                className="group flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md sm:rounded-2xl sm:p-6"
              >
                <span className="text-3xl" aria-hidden="true">
                  {goal.emoji}
                </span>

                <h3 className="mt-3 break-words text-lg font-bold text-slate-900 group-hover:text-blue-700 sm:mt-4">
                  {goal.title}
                </h3>

                <p className="mt-2 text-justify text-sm leading-6 text-slate-600">
                  {goal.description}
                </p>

                <span className="mt-4 inline-block text-sm font-bold text-blue-700 sm:mt-5">
                  Get started →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <SectionHeading
          eyebrow="Selected listings"
          title="Featured opportunities"
          description="Explore selected listings and open their detail pages to review eligibility, deadlines and application instructions."
          href="/opportunities"
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-6">
            <p className="text-justify text-sm leading-6 text-amber-900">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadOpportunities()}
              className="mt-3 min-h-10 text-sm font-bold text-blue-700"
            >
              Try again →
            </button>
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {featured.map((item) => (
              <OpportunityCard key={item.id} opportunity={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center sm:p-10">
            <p className="text-base font-bold text-slate-800 sm:text-lg">
              No featured opportunities are available right now.
            </p>
            <p className="mt-2 text-justify text-sm leading-6 text-slate-500">
              You can still browse the current listings by category.
            </p>
            <Link
              href="/opportunities"
              className="mt-4 inline-block font-bold text-blue-700"
            >
              Browse opportunities →
            </Link>
          </div>
        )}
      </section>

      {listingSections.map((section, index) => {
        const items = currentOpportunities
          .filter((item) => matchesCategory(item, section.category))
          .slice(0, 6);

        return (
          <section
            key={section.title}
            className={
              index % 2 === 0
                ? "bg-slate-50 py-10 sm:py-16"
                : "bg-white py-10 sm:py-16"
            }
          >
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading
                eyebrow={section.eyebrow}
                title={section.title}
                description={section.description}
                href={section.href}
              />

              {loading ? (
                <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-80 animate-pulse rounded-2xl bg-slate-200/70"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-6">
                  <p className="text-justify text-sm leading-6 text-amber-900">
                    These listings could not be loaded. Please try again
                    shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadOpportunities()}
                    className="mt-3 min-h-10 text-sm font-bold text-blue-700"
                  >
                    Try again →
                  </button>
                </div>
              ) : items.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                  {items.map((item) => (
                    <OpportunityCard key={item.id} opportunity={item} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8">
                  <p className="font-semibold text-slate-800">
                    No current listings in this category.
                  </p>
                  <p className="mt-2 text-justify text-sm leading-6 text-slate-600">
                    Check the category page for the latest available
                    information.
                  </p>
                  <Link
                    href={section.href}
                    className="mt-3 inline-block text-sm font-bold text-blue-700"
                  >
                    Explore {section.title.toLowerCase()} →
                  </Link>
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section className="border-t border-slate-100 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-7xl rounded-2xl bg-blue-50 px-5 py-7 sm:rounded-3xl sm:px-10 sm:py-12">
          <div className="grid min-w-0 gap-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-800 sm:text-sm sm:tracking-[0.18em]">
                Before you apply
              </p>

              <h2 className="mt-3 break-words text-xl font-extrabold leading-tight tracking-tight text-slate-950 min-[400px]:text-2xl sm:text-3xl">
                Make an informed application
              </h2>

              <p className="mt-4 text-justify text-sm leading-6 text-slate-700 sm:max-w-3xl sm:text-base sm:leading-7">
                Read each listing carefully. Check the eligibility criteria,
                required documents, funding conditions and closing date. Follow
                the official application link when provided, and confirm that
                the opportunity is still open before submitting personal
                information or paying any application fee.
              </p>

              <p className="mt-3 text-justify text-sm leading-6 text-slate-700 sm:max-w-3xl sm:leading-7">
                Opportunity Sphere shares information to help you discover
                opportunities. Final eligibility decisions and application
                requirements are determined by the relevant provider.
              </p>
            </div>

            <Link
              href="/opportunities"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-700 px-5 py-3.5 text-center text-sm font-bold text-white transition hover:bg-blue-800 md:w-auto md:shrink-0"
            >
              Browse all opportunities →
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-2xl bg-blue-700 px-5 py-9 text-center sm:rounded-3xl sm:px-12 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-100 sm:text-sm sm:tracking-[0.18em]">
            Your next chapter starts here
          </p>

          <h2 className="mx-auto mt-4 max-w-3xl break-words text-2xl font-black leading-tight tracking-tight text-white min-[400px]:text-3xl sm:text-4xl">
            The right opportunity can open a new door.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-justify text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
            Explore opportunities that align with your education, career,
            research and professional goals.
          </p>

          <Link
            href="/opportunities"
            className="mt-6 inline-flex min-h-12 max-w-full items-center justify-center rounded-xl bg-white px-5 py-3.5 text-center text-sm font-bold text-blue-800 transition hover:bg-blue-50 sm:mt-7 sm:px-6"
          >
            Browse all opportunities →
          </Link>
        </div>
      </section>

      <SubscribeForm />
    </div>
  );
}

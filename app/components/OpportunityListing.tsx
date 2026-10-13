
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Opportunity = {
  id: string | number;
  title: string;
  organization?: string | null;
  category?: string | string[] | null;
  country?: string | null;
  study_level?: string | string[] | null;
  field?: string | string[] | null;
  funding?: string | null;
  deadline?: string | null;
  application_link?: string | null;
  image_url?: string | null;
  featured?: boolean | null;
  slug?: string | null;
  created_at?: string | null;
  description?: string | null;
};

type SortOption =
  | "newest"
  | "oldest"
  | "deadline-soonest"
  | "deadline-latest";

const PAGE_SIZE = 12;

const CATEGORIES = [
  {
    label: "Scholarships",
    slug: "scholarships",
    match: ["scholarship", "scholarships"],
  },
  {
    label: "Jobs",
    slug: "jobs",
    match: ["job", "jobs", "employment"],
  },
  {
    label: "Internships",
    slug: "internships",
    match: ["internship", "internships"],
  },
  {
    label: "Grants",
    slug: "grants",
    match: ["grant", "grants"],
  },
  {
    label: "Fellowships",
    slug: "fellowships",
    match: ["fellowship", "fellowships"],
  },
  {
    label: "Conferences",
    slug: "conferences",
    match: ["conference", "conferences"],
  },
  {
    label: "Courses & Training",
    slug: "courses-training",
    match: [
      "course & training",
      "courses & training",
      "course and training",
      "courses and training",
      "course",
      "courses",
      "training",
    ],
  },
  {
    label: "PhD & Research",
    slug: "phd-research",
    match: [
      "phd & research",
      "phd and research",
      "phd",
      "ph.d",
      "research",
    ],
  },
];

/**
 * Converts normal arrays and JSON-encoded/nested arrays into
 * a clean array of text values.
 *
 * Examples:
 * ["Postdoctoral"]                         -> ["Postdoctoral"]
 * ["Masters", "PhD"]                       -> ["Masters", "PhD"]
 * ["[\"Postdoctoral\"]"]                   -> ["Postdoctoral"]
 * ["[\"[\\\"Postdoctoral\\\"]\"]"]          -> ["Postdoctoral"]
 */
function normalizeArrayValue(value: unknown): string[] {
  const result: string[] = [];

  function flatten(item: unknown, depth = 0): void {
    if (depth > 15 || item == null) {
      return;
    }

    if (Array.isArray(item)) {
      item.forEach((entry) => flatten(entry, depth + 1));
      return;
    }

    if (typeof item !== "string") {
      return;
    }

    const text = item.trim();

    if (!text) {
      return;
    }

    // Decode JSON-encoded strings and arrays when present.
    try {
      const parsed: unknown = JSON.parse(text);

      if (Array.isArray(parsed)) {
        flatten(parsed, depth + 1);
        return;
      }

      if (typeof parsed === "string" && parsed !== text) {
        flatten(parsed, depth + 1);
        return;
      }
    } catch {
      // This is ordinary text, not JSON. Keep it as it is.
    }

    result.push(text);
  }

  flatten(value);

  // Remove duplicate values without changing their order.
  return Array.from(new Set(result));
}

function normalise(value: unknown): string[] {
  return normalizeArrayValue(value).flatMap((item) =>
    item
      .split(",")
      .map((part) =>
        part.trim().toLowerCase().replace(/\s+/g, " ")
      )
      .filter(Boolean)
  );
}

/**
 * Normalises a search phrase so differences in capitalisation,
 * punctuation, spacing and "&"/"and" do not prevent matches.
 */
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

function categoryMatches(
  opportunity: Opportunity,
  selectedCategory: string
): boolean {
  if (selectedCategory === "all") {
    return true;
  }

  const selected = CATEGORIES.find(
    (item) => item.slug === selectedCategory
  );

  if (!selected) {
    return false;
  }

  const values = normalise(opportunity.category);

  return values.some((value) =>
    selected.match.some((match) => value === match)
  );
}

/**
 * Use this function whenever displaying category, field,
 * study_level, or any other value that might contain nested JSON.
 */
function displayValue(
  value?: string | string[] | null
): string {
  return normalizeArrayValue(value).join(", ");
}

function formatDeadline(deadline?: string | null): string {
  if (!deadline) {
    return "Check official website";
  }

  const match = deadline.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    const [, year, month, day] = match;

    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    if (Number.isNaN(date.getTime())) {
      return deadline;
    }

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) {
    return deadline;
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

function formatDateAdded(
  createdAt?: string | null
): string {
  if (!createdAt) {
    return "Date unavailable";
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

function getOpportunityUrl(item: Opportunity): string {
  return `/opportunity/${encodeURIComponent(
    item.slug || String(item.id)
  )}`;
}

function getDeadlineTimestamp(
  deadline?: string | null
): number | null {
  if (!deadline) {
    return null;
  }

  const match = deadline.match(/^(\d{4})-(\d{2})-(\d{2})/);

  const timestamp = match
    ? new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
      ).getTime()
    : new Date(deadline).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
}

function getCreatedTimestamp(
  createdAt?: string | null
): number {
  if (!createdAt) {
    return 0;
  }

  const timestamp = new Date(createdAt).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Uses the Nigerian calendar date to prevent timezone shifts.
 * The deadline remains valid throughout its listed date.
 */
function getTodayInNigeria(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year =
    parts.find((part) => part.type === "year")?.value ?? "";
  const month =
    parts.find((part) => part.type === "month")?.value ?? "";
  const day =
    parts.find((part) => part.type === "day")?.value ?? "";

  return `${year}-${month}-${day}`;
}

function isOpportunityExpired(
  deadline?: string | null
): boolean {
  if (!deadline) {
    return false;
  }

  const match = deadline.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    const deadlineDate = `${match[1]}-${match[2]}-${match[3]}`;
    return deadlineDate < getTodayInNigeria();
  }

  const parsed = new Date(deadline);

  if (Number.isNaN(parsed.getTime())) {
    return false;
  }

  const deadlineDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);

  return deadlineDate < getTodayInNigeria();
}

type Props = {
  category?: string;
};

export default function OpportunityListing({
  category = "all",
}: Props) {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("all");
  const [funding, setFunding] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  /**
   * Read the search query passed from the homepage.
   *
   * For example:
   * /opportunities?search=fully%20funded%20PhD
   *
   * The input will automatically display "fully funded PhD".
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("search");

    if (query) {
      setSearch(query);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadOpportunities() {
      setLoading(true);
      setError("");

      const { data, error: queryError } = await supabase
        .from("Opportunities")
        .select(
          "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, featured, slug, created_at, description"
        )
        .order("created_at", { ascending: false })
        .limit(1000);

      if (cancelled) {
        return;
      }

      if (queryError) {
        console.error(
          "Could not load opportunities:",
          queryError
        );

        setError(
          "We couldn't load opportunities right now. Please refresh the page and try again."
        );

        setOpportunities([]);
        setLoading(false);
        return;
      }

      // Keep expired records so they can still be found by search.
      setOpportunities((data ?? []) as Opportunity[]);
      setLoading(false);
    }

    void loadOpportunities();

    return () => {
      cancelled = true;
    };
  }, []);

  const countries = useMemo(() => {
    return Array.from(
      new Set(
        opportunities
          .map((item) => item.country?.trim())
          .filter(
            (value): value is string => Boolean(value)
          )
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const filtered = useMemo(() => {
    const term = normalizeSearchText(search);
    const searchTerms = term ? term.split(" ") : [];
    const searching = searchTerms.length > 0;

    return opportunities.filter((item) => {
      const expired = isOpportunityExpired(item.deadline);

      // Hide expired opportunities during normal browsing.
      // Allow them to appear when a search is active.
      if (expired && !searching) {
        return false;
      }

      const matchesSelectedCategory = categoryMatches(
        item,
        category
      );

      const searchable = normalizeSearchText(
        [
          item.title,
          item.organization,
          item.country,
          displayValue(item.category),
          displayValue(item.field),
          displayValue(item.study_level),
          item.funding,
          item.description,
          item.deadline,
        ]
          .filter(Boolean)
          .join(" ")
      );

      // All words must match, but they may appear in
      // different parts of the listing.
      const matchesSearch =
        !searching ||
        searchTerms.every((word) =>
          searchable.includes(word)
        );

      const matchesCountry =
        country === "all" ||
        item.country?.trim() === country;

      const matchesFunding =
        funding === "all" ||
        item.funding?.trim().toLowerCase() ===
          funding.toLowerCase();

      return (
        matchesSelectedCategory &&
        matchesSearch &&
        matchesCountry &&
        matchesFunding
      );
    });
  }, [opportunities, category, search, country, funding]);

  const sorted = useMemo(() => {
    const result = [...filtered];

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          getCreatedTimestamp(a.created_at) -
          getCreatedTimestamp(b.created_at)
        );
      }

      if (
        sortBy === "deadline-soonest" ||
        sortBy === "deadline-latest"
      ) {
        const aDeadline = getDeadlineTimestamp(a.deadline);
        const bDeadline = getDeadlineTimestamp(b.deadline);

        if (aDeadline === null && bDeadline !== null) {
          return 1;
        }

        if (aDeadline !== null && bDeadline === null) {
          return -1;
        }

        if (aDeadline === null && bDeadline === null) {
          return (
            getCreatedTimestamp(b.created_at) -
            getCreatedTimestamp(a.created_at)
          );
        }

        if (aDeadline === bDeadline) {
          return (
            getCreatedTimestamp(b.created_at) -
            getCreatedTimestamp(a.created_at)
          );
        }

        if (sortBy === "deadline-soonest") {
          return aDeadline! - bDeadline!;
        }

        return bDeadline! - aDeadline!;
      }

      return (
        getCreatedTimestamp(b.created_at) -
        getCreatedTimestamp(a.created_at)
      );
    });

    return result;
  }, [filtered, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [category, search, country, funding, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(sorted.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visible = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const selectedCategory = CATEGORIES.find(
    (item) => item.slug === category
  );

  const heading =
    category === "all"
      ? "Explore All Opportunities"
      : selectedCategory?.label ?? "Explore Opportunities";

  const isSearching = normalizeSearchText(search).length > 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 text-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <Link
            href="/"
            className="text-sm font-semibold text-emerald-200 hover:text-white"
          >
            ← Opportunity Sphere
          </Link>

          <p className="mt-7 text-sm font-bold uppercase tracking-[0.2em] text-emerald-200">
            Find your next opportunity
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            {heading}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
            Discover opportunities for your education,
            career, research and professional development.
            Explore the details and check the official
            application requirements before applying.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/opportunities"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50"
            >
              All opportunities
            </Link>

            <Link
              href="/"
              className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"
            >
              Back to homepage
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="opportunity-search"
              className="mb-2 block text-sm font-semibold"
            >
              Search opportunities
            </label>

            <input
              id="opportunity-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Try a subject, organisation or keyword"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />

            {isSearching && (
              <p className="mt-2 text-xs text-slate-500">
                Search includes expired opportunities. Check
                the status before applying.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="country-filter"
              className="mb-2 block text-sm font-semibold"
            >
              Country
            </label>

            <select
              id="country-filter"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="all">All countries</option>

              {countries.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="funding-filter"
              className="mb-2 block text-sm font-semibold"
            >
              Funding
            </label>

            <select
              id="funding-filter"
              value={funding}
              onChange={(event) => setFunding(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="all">All funding types</option>
              <option value="Fully Funded">Fully Funded</option>
              <option value="Partially Funded">
                Partially Funded
              </option>
              <option value="Paid">Paid</option>
              <option value="Unfunded">Unfunded</option>
            </select>
          </div>
        </div>

        <div className="mt-5 max-w-sm">
          <label
            htmlFor="opportunity-sort"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            Sort opportunities by
          </label>

          <select
            id="opportunity-sort"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as SortOption)
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="deadline-soonest">
              Deadline: soonest first
            </option>
            <option value="deadline-latest">
              Deadline: latest first
            </option>
          </select>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                category === item.slug
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">
              {heading}
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {loading
                ? "Loading opportunities..."
                : `${sorted.length} ${
                    sorted.length === 1
                      ? "opportunity"
                      : "opportunities"
                  } found`}
            </p>
          </div>
        </div>

        {loading && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
            <p className="font-semibold">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && sorted.length === 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <h3 className="text-xl font-bold">
              No matching opportunities found
            </h3>

            <p className="mx-auto mt-2 max-w-lg text-slate-600">
              Try another keyword or change your filters.
              New opportunities may be added over time.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCountry("all");
                setFunding("all");
                setSortBy("newest");
              }}
              className="mt-5 rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-900"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <>
            <div className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => {
                const opportunityUrl = getOpportunityUrl(item);
                const expired = isOpportunityExpired(item.deadline);
                const studyLevel = displayValue(item.study_level);
                const categoryValue = displayValue(item.category);

                return (
                  <article
                    key={String(item.id)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                  >
                    <Link
                      href={opportunityUrl}
                      aria-label={`View details for ${item.title}`}
                      className="flex h-full flex-1 flex-col rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-emerald-500"
                    >
                      {item.image_url ? (
                        <div className="relative h-44 overflow-hidden bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image_url}
                            alt=""
                            loading="lazy"
                            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                              expired ? "opacity-75" : ""
                            }`}
                          />

                          {expired && (
                            <span className="absolute left-3 top-3 rounded-full bg-red-700 px-3 py-1.5 text-xs font-bold text-white shadow">
                              Application Closed
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="relative flex h-28 items-end bg-gradient-to-br from-emerald-100 to-teal-50 p-5">
                          <span className="text-sm font-bold uppercase tracking-wide text-emerald-900">
                            {categoryValue || "Opportunity"}
                          </span>

                          {expired && (
                            <span className="absolute right-3 top-3 rounded-full bg-red-700 px-3 py-1.5 text-xs font-bold text-white">
                              Application Closed
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap gap-2">
                          {categoryValue && (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                              {categoryValue}
                            </span>
                          )}

                          {item.featured && (
                            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                              Featured
                            </span>
                          )}
                        </div>

                        <h3 className="mt-4 text-lg font-bold leading-7 text-slate-900 group-hover:text-emerald-800">
                          {item.title}
                        </h3>

                        {item.organization && (
                          <p className="mt-2 text-sm font-medium text-slate-600">
                            {item.organization}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-slate-600">
                          <p className="flex items-start gap-2">
                            <span aria-hidden="true">📅</span>
                            <span>
                              <span className="font-semibold text-slate-800">
                                Date added:
                              </span>{" "}
                              {formatDateAdded(item.created_at)}
                            </span>
                          </p>

                          {item.country && (
                            <p>
                              <span className="font-semibold text-slate-800">
                                Location:
                              </span>{" "}
                              {item.country}
                            </p>
                          )}

                          {item.funding && (
                            <p>
                              <span className="font-semibold text-slate-800">
                                Funding:
                              </span>{" "}
                              {item.funding}
                            </p>
                          )}

                          {studyLevel && (
                            <p>
                              <span className="font-semibold text-slate-800">
                                Study level:
                              </span>{" "}
                              {studyLevel}
                            </p>
                          )}

                          <p>
                            <span className="font-semibold text-slate-800">
                              Deadline:
                            </span>{" "}
                            {formatDeadline(item.deadline)}
                          </p>

                          {expired && (
                            <p className="font-bold text-red-700">
                              Application Closed
                            </p>
                          )}
                        </div>

                        <div className="mt-auto pt-6">
                          <span className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition group-hover:bg-emerald-900">
                            View details →
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>

            <nav
              aria-label="Opportunity pages"
              className="mt-10 flex flex-wrap items-center justify-center gap-3"
            >
              <button
                onClick={() => {
                  setPage((current) => Math.max(1, current - 1));
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
                disabled={currentPage === 1}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="px-3 py-2 text-sm font-medium text-slate-600">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => {
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  );
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
                disabled={currentPage === totalPages}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          </>
        )}
      </section>

      <footer className="bg-slate-950 px-5 py-8 text-center text-sm text-slate-300">
        <Link
          href="/"
          className="font-bold text-white hover:text-emerald-300"
        >
          Opportunity Sphere
        </Link>

        <p className="mt-2">
          Explore opportunities for your academic and professional journey.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link href="/about" className="hover:text-white">
            About
          </Link>

          <Link href="/contact" className="hover:text-white">
            Contact
          </Link>

          <Link
            href="/privacy-policy"
            className="hover:text-white"
          >
            Privacy Policy
          </Link>

          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
        </div>

        <p className="mt-5 border-t border-white/10 pt-5 text-xs text-slate-400">
          © 2026 Opportunity Sphere. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

type OpportunityListingProps = {
  category?: string;
  initialOpportunities?: Opportunity[];
};

type SortOption = "newest" | "oldest" | "deadline";

const PAGE_SIZE = 12;

const CATEGORIES = [
  { label: "Scholarships", value: "scholarship", href: "/scholarships" },
  { label: "Jobs", value: "job", href: "/jobs" },
  { label: "Internships", value: "internship", href: "/internships" },
  { label: "Grants", value: "grant", href: "/grants" },
  { label: "Fellowships", value: "fellowship", href: "/fellowships" },
  { label: "Conferences", value: "conference", href: "/conferences" },
  {
    label: "Courses & Training",
    value: "course-training",
    href: "/courses-training",
  },
  { label: "PhD & Research", value: "phd-research", href: "/phd-research" },
];

function normalize(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(normalize).filter(Boolean).join(" ");
  }

  return String(value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeArrayValue(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? "").trim()).filter(Boolean);
  }

  if (typeof value !== "string" || !value.trim()) {
    return [];
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item ?? "").trim())
          .filter(Boolean);
      }
    } catch {
      // Treat invalid JSON as ordinary text.
    }
  }

  return [trimmed];
}

function getCategoryValues(value: Opportunity["category"]): string[] {
  return normalizeArrayValue(value).map(normalize).filter(Boolean);
}

function categoryMatches(
  opportunity: Opportunity,
  selectedCategory: string
): boolean {
  const selected = normalize(selectedCategory);

  if (!selected || selected === "all") {
    return true;
  }

  const categories = getCategoryValues(opportunity.category);

  const aliases: Record<string, string[]> = {
    scholarship: ["scholarship", "scholarships"],
    scholarships: ["scholarship", "scholarships"],
    job: ["job", "jobs", "employment"],
    jobs: ["job", "jobs", "employment"],
    internship: ["internship", "internships"],
    internships: ["internship", "internships"],
    grant: ["grant", "grants"],
    grants: ["grant", "grants"],
    fellowship: ["fellowship", "fellowships"],
    fellowships: ["fellowship", "fellowships"],
    conference: ["conference", "conferences"],
    conferences: ["conference", "conferences"],
    "course training": [
      "course training",
      "courses training",
      "course",
      "courses",
      "training",
    ],
    "courses training": [
      "course training",
      "courses training",
      "course",
      "courses",
      "training",
    ],
    "phd research": [
      "phd research",
      "phd",
      "research",
      "doctoral research",
    ],
  };

  const accepted = aliases[selected] ?? [selected];

  return categories.some((item) =>
    accepted.some(
      (candidate) => item === candidate || item.includes(candidate)
    )
  );
}

function getOpportunityUrl(opportunity: Opportunity): string {
  return `/opportunity/${encodeURIComponent(
    opportunity.slug || String(opportunity.id)
  )}`;
}

function getTodayInNigeria(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";

  return `${year}-${month}-${day}`;
}

function getDeadlineDate(deadline?: string | null): string | null {
  if (!deadline) {
    return null;
  }

  const value = deadline.trim();

  if (!value) {
    return null;
  }

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

function isExpired(opportunity: Opportunity, today: string): boolean {
  if (!today) {
    return false;
  }

  const deadline = getDeadlineDate(opportunity.deadline);

  return deadline !== null && deadline < today;
}

function formatDeadline(deadline?: string | null): string {
  if (!deadline) {
    return "Not specified";
  }

  const deadlineDate = getDeadlineDate(deadline);

  if (!deadlineDate) {
    return deadline;
  }

  const [year, month, day] = deadlineDate.split("-").map(Number);
  const parsed = new Date(year, month - 1, day, 12);

  if (Number.isNaN(parsed.getTime())) {
    return deadline;
  }

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ADDED: Formats the date an opportunity was created in Supabase. */
function formatAddedDate(createdAt?: string | null): string {
  if (!createdAt) {
    return "";
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function OpportunityListing({
  category = "all",
  initialOpportunities,
}: OpportunityListingProps) {
  const pathname = usePathname();

  // Used to scroll back to the listing when pagination changes.
  const listingTopRef = useRef<HTMLElement | null>(null);

  const [opportunities, setOpportunities] = useState<Opportunity[]>(
    initialOpportunities ?? []
  );

  const [loading, setLoading] = useState(
    initialOpportunities === undefined
  );

  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedFunding, setSelectedFunding] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [today, setToday] = useState("");

  // Calculate the Nigerian date after mounting.
  useEffect(() => {
    setToday(getTodayInNigeria());
  }, []);

  // Read a search term supplied through the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchTerm(params.get("search") ?? "");
  }, []);

  // Use server-provided data when available.
  useEffect(() => {
    if (initialOpportunities !== undefined) {
      setOpportunities(initialOpportunities);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    async function fetchOpportunities() {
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
        console.error("Error loading opportunities:", queryError);
        setError("We couldn't load opportunities. Please try again.");
        setOpportunities([]);
      } else {
        setOpportunities((data ?? []) as Opportunity[]);
      }

      setLoading(false);
    }

    void fetchOpportunities();

    return () => {
      cancelled = true;
    };
  }, [initialOpportunities, pathname]);

  const countries = useMemo(() => {
    const unique = new Set<string>();

    opportunities.forEach((opportunity) => {
      const country = opportunity.country?.trim();

      if (country) {
        unique.add(country);
      }
    });

    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const normalizedSearch = normalize(searchTerm);
    const searchWords = normalizedSearch.split(/\s+/).filter(Boolean);

    return opportunities.filter((opportunity) => {
      if (!categoryMatches(opportunity, category)) {
        return false;
      }

      const expired = isExpired(opportunity, today);

      // Keep expired records searchable, but hide them from normal browsing.
      if (expired && !normalizedSearch) {
        return false;
      }

      if (
        selectedCountry !== "all" &&
        opportunity.country?.trim() !== selectedCountry
      ) {
        return false;
      }

      if (
        selectedFunding !== "all" &&
        normalize(opportunity.funding) !== normalize(selectedFunding)
      ) {
        return false;
      }

      if (normalizedSearch) {
        // Descriptions are excluded because the cached listing query omits them.
        const searchableText = normalize(
          [
            opportunity.title,
            opportunity.organization,
            opportunity.country,
            opportunity.category,
            opportunity.field,
            opportunity.study_level,
            opportunity.funding,
            opportunity.deadline,
          ]
            .filter(Boolean)
            .join(" ")
        );

        if (!searchWords.every((word) => searchableText.includes(word))) {
          return false;
        }
      }

      return true;
    });
  }, [
    opportunities,
    category,
    today,
    searchTerm,
    selectedCountry,
    selectedFunding,
  ]);

  const sortedOpportunities = useMemo(() => {
    const result = [...filteredOpportunities];

    if (sortBy === "oldest") {
      result.sort((a, b) => {
        const dateA = a.created_at
          ? new Date(a.created_at).getTime()
          : 0;
        const dateB = b.created_at
          ? new Date(b.created_at).getTime()
          : 0;

        return dateA - dateB;
      });
    } else if (sortBy === "deadline") {
      result.sort((a, b) => {
        const deadlineA = getDeadlineDate(a.deadline) ?? "9999-12-31";
        const deadlineB = getDeadlineDate(b.deadline) ?? "9999-12-31";

        return deadlineA.localeCompare(deadlineB);
      });
    } else {
      result.sort((a, b) => {
        const dateA = a.created_at
          ? new Date(a.created_at).getTime()
          : 0;
        const dateB = b.created_at
          ? new Date(b.created_at).getTime()
          : 0;

        return dateB - dateA;
      });
    }

    return result;
  }, [filteredOpportunities, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedOpportunities.length / PAGE_SIZE)
  );

  const visibleOpportunities = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return sortedOpportunities.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [sortedOpportunities, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCountry, selectedFunding, sortBy, category]);

  // Prevent the current page from exceeding the available pages.
  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  // Change page and smoothly return to the top of the listing.
  function goToPage(page: number) {
    const nextPage = Math.max(1, Math.min(totalPages, page));

    if (nextPage === currentPage) {
      return;
    }

    setCurrentPage(nextPage);

    listingTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function clearFilters() {
    setSearchTerm("");
    setSelectedCountry("all");
    setSelectedFunding("all");
    setSortBy("newest");
    setCurrentPage(1);

    const url = new URL(window.location.href);
    url.searchParams.delete("search");
    window.history.replaceState({}, "", url.toString());
  }

  return (
    <main
      ref={listingTopRef}
      className="min-h-screen bg-gray-50 scroll-mt-4"
    >
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-700">
            Opportunity Sphere
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Explore Opportunities
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-7 text-gray-600">
            Discover scholarships, jobs, internships, grants, fellowships,
            conferences, training programmes, and research opportunities.
          </p>
        </div>

        <nav
          aria-label="Opportunity categories"
          className="mb-7 flex flex-wrap gap-2"
        >
          <Link
            href="/opportunities"
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              category === "all"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-700"
            }`}
          >
            All opportunities
          </Link>

          {CATEGORIES.map((item) => (
            <Link
              key={item.value}
              href={item.href}
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-400 hover:text-blue-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label
                htmlFor="opportunity-search"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Search opportunities
              </label>

              <input
                id="opportunity-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search title, organisation, field..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="country-filter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Country
              </label>

              <select
                id="country-filter"
                value={selectedCountry}
                onChange={(event) => setSelectedCountry(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All countries</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="funding-filter"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Funding
              </label>

              <select
                id="funding-filter"
                value={selectedFunding}
                onChange={(event) => setSelectedFunding(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All funding types</option>
                <option value="Fully Funded">Fully Funded</option>
                <option value="Partially Funded">Partially Funded</option>
                <option value="Paid">Paid</option>
                <option value="Unfunded">Unfunded</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-opportunities"
                className="shrink-0 text-sm text-gray-600"
              >
                Sort by
              </label>

              <select
                id="sort-opportunities"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="deadline">Closing soonest</option>
              </select>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="self-start text-sm font-semibold text-blue-700 hover:text-blue-900 sm:self-auto"
            >
              Clear filters
            </button>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600" aria-live="polite">
            {loading
              ? "Loading opportunities..."
              : `${sortedOpportunities.length} ${
                  sortedOpportunities.length === 1
                    ? "opportunity"
                    : "opportunities"
                } found`}
          </p>

          {!loading && sortedOpportunities.length > 0 && (
            <p className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
              >
                <div className="h-44 animate-pulse bg-gray-200" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-6 w-full animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                  <div className="h-10 w-full animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleOpportunities.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleOpportunities.map((opportunity) => {
              const expired = isExpired(opportunity, today);
              const categoryNames = normalizeArrayValue(opportunity.category);
              const studyLevels = normalizeArrayValue(opportunity.study_level);
              const fields = normalizeArrayValue(opportunity.field);

              return (
                <article
                  key={opportunity.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  {opportunity.image_url ? (
                    <Link
                      href={getOpportunityUrl(opportunity)}
                      className="block overflow-hidden bg-gray-100"
                      aria-label={`View ${opportunity.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={opportunity.image_url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-48 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    </Link>
                  ) : (
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                      <span className="text-4xl" aria-hidden="true">
                        🎓
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    {/* ADDED: Opportunity publication date */}
                    {opportunity.created_at && (
                      <p className="mb-3 text-xs text-gray-500">
                        Created on {formatAddedDate(opportunity.created_at)}
                      </p>
                    )}

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      {categoryNames.slice(0, 2).map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                        >
                          {name}
                        </span>
                      ))}

                      {opportunity.featured && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                          Featured
                        </span>
                      )}

                      {expired && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          Closed
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold leading-6 text-gray-900">
                      <Link
                        href={getOpportunityUrl(opportunity)}
                        className="transition hover:text-blue-700"
                      >
                        {opportunity.title}
                      </Link>
                    </h2>

                    {opportunity.organization && (
                      <p className="mt-2 text-sm font-medium text-gray-600">
                        {opportunity.organization}
                      </p>
                    )}

                    {opportunity.description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                        {opportunity.description}
                      </p>
                    )}

                    <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
                      {opportunity.country && (
                        <div className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">
                            Location:
                          </dt>
                          <dd className="font-medium text-gray-800">
                            {opportunity.country}
                          </dd>
                        </div>
                      )}

                      {opportunity.funding && (
                        <div className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">
                            Funding:
                          </dt>
                          <dd className="font-medium text-gray-800">
                            {opportunity.funding}
                          </dd>
                        </div>
                      )}

                      {opportunity.deadline && (
                        <div className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">
                            Deadline:
                          </dt>
                          <dd
                            className={`font-medium ${
                              expired ? "text-gray-500" : "text-gray-800"
                            }`}
                          >
                            {formatDeadline(opportunity.deadline)}
                          </dd>
                        </div>
                      )}

                      {studyLevels.length > 0 && (
                        <div className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">
                            Study level:
                          </dt>
                          <dd className="text-gray-800">
                            {studyLevels.join(", ")}
                          </dd>
                        </div>
                      )}

                      {fields.length > 0 && (
                        <div className="flex gap-2">
                          <dt className="shrink-0 text-gray-500">
                            Field:
                          </dt>
                          <dd className="text-gray-800">
                            {fields.slice(0, 3).join(", ")}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-auto pt-5">
                      <Link
                        href={getOpportunityUrl(opportunity)}
                        className="inline-flex w-full items-center justify-center rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                      >
                        View opportunity
                        <span className="ml-2" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-14 text-center">
            <p className="text-4xl" aria-hidden="true">
              🔎
            </p>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No opportunities found
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
              Try changing your search words or filters to find more
              opportunities.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-9 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter(
                (page) =>
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - currentPage) <= 2
              )
              .map((page, index, pages) => (
                <span key={page} className="contents">
                  {index > 0 && page - pages[index - 1] > 1 && (
                    <span className="px-1 text-gray-400" aria-hidden="true">
                      …
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => goToPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={`min-w-10 rounded-lg border px-3 py-2 text-sm font-medium ${
                      currentPage === page
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                </span>
              ))}

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}
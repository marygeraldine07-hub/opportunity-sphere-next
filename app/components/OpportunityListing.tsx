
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
  publish_at?: string | null;
  description?: string | null;
  publication_status?: string | null;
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

/**
 * The publication date is the date the opportunity is intended
 * to appear publicly, not the date the admin created the record.
 *
 * Older opportunities without publish_at use created_at as fallback.
 */
function getPublicationDate(opportunity: Opportunity): string | null {
  return opportunity.publish_at || opportunity.created_at || null;
}

/**
 * Public listings must never expose drafts, scheduled records, or
 * published records whose publication timestamp is still in the future.
 * A missing publish_at is allowed for immediately published legacy records.
 */
function isPubliclyVisible(opportunity: Opportunity): boolean {
  if (opportunity.publication_status !== "published") {
    return false;
  }

  if (!opportunity.publish_at) {
    return true;
  }

  const publishTimestamp = new Date(opportunity.publish_at).getTime();

  return Number.isFinite(publishTimestamp) && publishTimestamp <= Date.now();
}

function getPublicationTimestamp(opportunity: Opportunity): number {
  const publicationDate = getPublicationDate(opportunity);

  if (!publicationDate) {
    return 0;
  }

  const timestamp = new Date(publicationDate).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatPublicationDate(opportunity: Opportunity): string {
  const publicationDate = getPublicationDate(opportunity);

  if (!publicationDate) {
    return "";
  }

  const date = new Date(publicationDate);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

function getPageFromUrl(): number {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get("page") ?? "1");

  return Number.isInteger(page) && page > 0 ? page : 1;
}

function getSortFromUrl(): SortOption {
  const params = new URLSearchParams(window.location.search);
  const sort = params.get("sort");

  if (sort === "oldest" || sort === "deadline") {
    return sort;
  }

  return "newest";
}

function updateListingUrl(
  page: number,
  sort: SortOption,
  mode: "push" | "replace" = "replace"
) {
  const url = new URL(window.location.href);

  if (page > 1) {
    url.searchParams.set("page", String(page));
  } else {
    url.searchParams.delete("page");
  }

  if (sort !== "newest") {
    url.searchParams.set("sort", sort);
  } else {
    url.searchParams.delete("sort");
  }

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl === currentUrl) {
    return;
  }

  if (mode === "push") {
    window.history.pushState({}, "", nextUrl);
  } else {
    window.history.replaceState({}, "", nextUrl);
  }
}

export default function OpportunityListing({
  category = "all",
  initialOpportunities,
}: OpportunityListingProps) {
  const pathname = usePathname();
  const listingTopRef = useRef<HTMLElement | null>(null);

  const restoringUrlRef = useRef(false);

  const [opportunities, setOpportunities] = useState<Opportunity[]>(
    (initialOpportunities ?? []).filter(isPubliclyVisible)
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

  useEffect(() => {
    setToday(getTodayInNigeria());
  }, []);

  useEffect(() => {
    restoringUrlRef.current = true;

    const params = new URLSearchParams(window.location.search);

    setSearchTerm(params.get("search") ?? "");
    setSortBy(getSortFromUrl());
    setCurrentPage(getPageFromUrl());

    restoringUrlRef.current = false;
  }, []);

  useEffect(() => {
    function handlePopState() {
      restoringUrlRef.current = true;

      const params = new URLSearchParams(window.location.search);

      setSearchTerm(params.get("search") ?? "");
      setSortBy(getSortFromUrl());
      setCurrentPage(getPageFromUrl());

      restoringUrlRef.current = false;
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  /*
   * Load opportunities only when server data has not been supplied.
   * Include publish_at in the query so scheduled publication dates
   * are available in both loading methods.
   */
  useEffect(() => {
    if (initialOpportunities !== undefined) {
      setOpportunities(initialOpportunities.filter(isPubliclyVisible));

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
          "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, featured, slug, created_at, publish_at, description, publication_status"
        )
        .eq("publication_status", "published")
        .order("publish_at", {
          ascending: false,
          nullsFirst: false,
        })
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
        setOpportunities(
          ((data ?? []) as Opportunity[]).filter(isPubliclyVisible)
        );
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
      if (!isPubliclyVisible(opportunity)) {
        return false;
      }

      if (!categoryMatches(opportunity, category)) {
        return false;
      }

      const expired = isExpired(opportunity, today);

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

  /*
   * Newest and oldest now use publication dates rather than
   * the date the admin originally created the opportunity.
   */
  const sortedOpportunities = useMemo(() => {
    const result = [...filteredOpportunities];

    if (sortBy === "oldest") {
      result.sort(
        (a, b) => getPublicationTimestamp(a) - getPublicationTimestamp(b)
      );
    } else if (sortBy === "deadline") {
      result.sort((a, b) => {
        const deadlineA = getDeadlineDate(a.deadline) ?? "9999-12-31";
        const deadlineB = getDeadlineDate(b.deadline) ?? "9999-12-31";

        return deadlineA.localeCompare(deadlineB);
      });
    } else {
      result.sort(
        (a, b) => getPublicationTimestamp(b) - getPublicationTimestamp(a)
      );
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
    setCurrentPage((page) => {
      const correctedPage = Math.max(1, Math.min(page, totalPages));

      if (correctedPage !== page) {
        updateListingUrl(correctedPage, sortBy, "replace");
      }

      return correctedPage;
    });
  }, [totalPages, sortBy]);

  const normalizedCategory = normalize(category);

  const categoryInfo = CATEGORIES.find(
    (item) =>
      normalize(item.value) === normalizedCategory ||
      normalize(item.label) === normalizedCategory
  );

  const pageTitle =
    !normalizedCategory || normalizedCategory === "all"
      ? "Explore Opportunities"
      : categoryInfo?.label ??
        category
          .split(/[-\s]+/)
          .filter(Boolean)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");

  const pageDescription =
    !normalizedCategory || normalizedCategory === "all"
      ? "Discover scholarships, jobs, internships, grants, fellowships, conferences, training programmes, and research opportunities."
      : `Explore the latest ${pageTitle.toLowerCase()} and find eligibility details, deadlines, funding information, and application links.`;

  function goToPage(page: number) {
    const nextPage = Math.max(1, Math.min(totalPages, page));

    if (nextPage === currentPage) {
      return;
    }

    setCurrentPage(nextPage);
    updateListingUrl(nextPage, sortBy, "push");

    listingTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleSearchChange(value: string) {
    setSearchTerm(value);
    setCurrentPage(1);

    const url = new URL(window.location.href);

    if (value.trim()) {
      url.searchParams.set("search", value);
    } else {
      url.searchParams.delete("search");
    }

    url.searchParams.delete("page");

    if (sortBy === "newest") {
      url.searchParams.delete("sort");
    } else {
      url.searchParams.set("sort", sortBy);
    }

    window.history.replaceState(
      {},
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }

  function handleCountryChange(value: string) {
    setSelectedCountry(value);
    setCurrentPage(1);
    updateListingUrl(1, sortBy, "replace");
  }

  function handleFundingChange(value: string) {
    setSelectedFunding(value);
    setCurrentPage(1);
    updateListingUrl(1, sortBy, "replace");
  }

  function handleSortChange(value: SortOption) {
    setSortBy(value);
    setCurrentPage(1);
    updateListingUrl(1, value, "replace");
  }

  function clearFilters() {
    setSearchTerm("");
    setSelectedCountry("all");
    setSelectedFunding("all");
    setSortBy("newest");
    setCurrentPage(1);

    const url = new URL(window.location.href);
    url.searchParams.delete("search");
    url.searchParams.delete("page");
    url.searchParams.delete("sort");

    window.history.replaceState(
      {},
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }

  return (
    <main
      ref={listingTopRef}
      className="min-h-screen scroll-mt-4 bg-gray-50"
    >
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-700">
            Opportunity Sphere
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {pageTitle}
          </h1>

          <p className="mt-3 max-w-3xl text-base leading-7 text-gray-600">
            {pageDescription}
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
                onChange={(event) => handleSearchChange(event.target.value)}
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
                onChange={(event) => handleCountryChange(event.target.value)}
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
                onChange={(event) => handleFundingChange(event.target.value)}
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
                  handleSortChange(event.target.value as SortOption)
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="h-36 animate-pulse bg-gray-200 sm:h-40" />
                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-5 w-full animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleOpportunities.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleOpportunities.map((opportunity) => {
              const expired = isExpired(opportunity, today);
              const categoryNames = normalizeArrayValue(opportunity.category);
              const studyLevels = normalizeArrayValue(opportunity.study_level);
              const fields = normalizeArrayValue(opportunity.field);

              const publicationDate = formatPublicationDate(opportunity);
              const opportunityUrl = getOpportunityUrl(opportunity);

              return (
                <article
                  key={opportunity.id}
                  className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <Link
                    href={opportunityUrl}
                    aria-label={`View opportunity: ${opportunity.title}`}
                    className="flex h-full min-w-0 flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                  >
                    <div className="relative isolate h-36 shrink-0 overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 sm:h-40">
                      {opportunity.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={opportunity.image_url}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div
                          className="absolute inset-0 flex items-center justify-center"
                          aria-hidden="true"
                        >
                          <span className="text-5xl opacity-70">🎓</span>
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/5 to-black/80" />

                      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                        {categoryNames.length > 0 ? (
                          <span className="max-w-[72%] truncate rounded-full border border-white/30 bg-black/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                            {categoryNames[0]}
                          </span>
                        ) : (
                          <span />
                        )}

                        <div className="flex max-w-[50%] flex-wrap justify-end gap-1">
                          {opportunity.featured && (
                            <span className="rounded-full bg-amber-400 px-2 py-1 text-[10px] font-bold text-amber-950 shadow-sm">
                              Featured
                            </span>
                          )}

                          {expired && (
                            <span className="rounded-full bg-red-600 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                              Closed
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                        <div className="min-w-0">
                          {opportunity.funding && (
                            <span className="inline-block max-w-full truncate rounded-md border border-white/25 bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                              {opportunity.funding}
                            </span>
                          )}
                        </div>

                        {opportunity.deadline && (
                          <span
                            className={`max-w-[65%] shrink-0 truncate rounded-md px-2 py-1 text-[10px] font-bold ${
                              expired
                                ? "bg-red-600 text-white"
                                : "bg-white text-gray-900"
                            }`}
                          >
                            {expired ? "Closed" : "Deadline"}:{" "}
                            {formatDeadline(opportunity.deadline)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col p-4">
                      {publicationDate && (
                        <p className="mb-2 text-[11px] font-medium text-gray-400">
                          Published {publicationDate}
                        </p>
                      )}

                      <h2 className="line-clamp-2 min-h-[2.75rem] break-words text-base font-bold leading-[1.375rem] text-gray-900 transition group-hover:text-blue-700">
                        {opportunity.title}
                      </h2>

                      {opportunity.organization && (
                        <p className="mt-1.5 line-clamp-1 break-words text-xs font-medium text-gray-500">
                          {opportunity.organization}
                        </p>
                      )}

                      {opportunity.description && (
                        <p className="mt-2 line-clamp-2 break-words text-xs leading-5 text-gray-600">
                          {opportunity.description}
                        </p>
                      )}

                      <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-xs">
                        {opportunity.country && (
                          <p className="flex min-w-0 items-start gap-1.5">
                            <span
                              className="shrink-0 text-gray-400"
                              aria-hidden="true"
                            >
                              📍
                            </span>
                            <span className="min-w-0 break-words text-gray-700">
                              {opportunity.country}
                            </span>
                          </p>
                        )}

                        {studyLevels.length > 0 && (
                          <p className="flex min-w-0 items-start gap-1.5">
                            <span
                              className="shrink-0 text-gray-400"
                              aria-hidden="true"
                            >
                              🎓
                            </span>
                            <span className="min-w-0 break-words text-gray-700">
                              {studyLevels.slice(0, 2).join(", ")}
                            </span>
                          </p>
                        )}

                        {fields.length > 0 && (
                          <p className="flex min-w-0 items-start gap-1.5">
                            <span
                              className="shrink-0 text-gray-400"
                              aria-hidden="true"
                            >
                              ◈
                            </span>
                            <span className="min-w-0 break-words text-gray-600">
                              {fields.slice(0, 2).join(", ")}
                              {fields.length > 2 ? "…" : ""}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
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

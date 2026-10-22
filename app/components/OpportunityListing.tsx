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

type BannerConfig = {
  key: string;
  width: number;
  height: number;
};

declare global {
  interface Window {
    atOptions?: {
      key: string;
      format: string;
      height: number;
      width: number;
      params: Record<string, never>;
    };
  }
}

const PAGE_SIZE = 12;

const BANNERS: BannerConfig[] = [
  {
    key: "b6a28e6d5b680672ddd8e68360ce86b0",
    width: 320,
    height: 50,
  },
  {
    key: "7850832c97427c3dcbda7c91a0e37efb",
    width: 728,
    height: 90,
  },
  {
    key: "2f5dbc2e2f02843f7168aea8c7fc3612",
    width: 300,
    height: 250,
  },
];

const NATIVE_KEY = "ab811a7d5016db8ecb81fd00af4d016a";

// Queue banner loading because all three banner scripts use window.atOptions.
let adScriptQueue: Promise<void> = Promise.resolve();

function enqueueAdScript(task: () => Promise<void>) {
  adScriptQueue = adScriptQueue.then(task, task);
  return adScriptQueue;
}

function AdsterraBanner({ config }: { config: BannerConfig }) {
  const slotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    let cancelled = false;

    void enqueueAdScript(async () => {
      if (cancelled || !slot.isConnected) return;
      if (slot.dataset.adLoaded === "true") return;

      slot.dataset.adLoaded = "true";

      window.atOptions = {
        key: config.key,
        format: "iframe",
        height: config.height,
        width: config.width,
        params: {},
      };

      const script = document.createElement("script");
      script.type = "text/javascript";
      script.async = false;
      script.src = `https://bauval.org/22/${config.key}`;

      await new Promise<void>((resolve) => {
        script.onload = () => resolve();
        script.onerror = () => {
          console.error("Adsterra banner failed to load:", config.key);
          resolve();
        };

        slot.appendChild(script);
      });
    });

    return () => {
      cancelled = true;
    };
  }, [config.key, config.width, config.height]);

  return (
    <div
      className="col-span-full flex w-full min-w-0 justify-center overflow-hidden py-3"
      aria-label="Advertisement"
    >
      <div
        ref={slotRef}
        className="flex min-w-0 max-w-full items-center justify-center overflow-hidden"
        style={{
          width: `min(${config.width}px, 100%)`,
          minHeight: config.height,
        }}
      />
    </div>
  );
}

function AdsterraNativeAd() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    void enqueueAdScript(
      () =>
        new Promise<void>((resolve) => {
          if (cancelled || !container.isConnected) {
            resolve();
            return;
          }

          if (container.dataset.adLoaded === "true") {
            resolve();
            return;
          }

          container.dataset.adLoaded = "true";

          const script = document.createElement("script");
          script.async = true;
          script.setAttribute("data-cfasync", "false");
          script.src = `https://bauval.org/21/${NATIVE_KEY}`;

          script.onload = () => resolve();
          script.onerror = () => {
            console.error("Adsterra native ad failed to load.");
            resolve();
          };

          container.appendChild(script);
        })
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="mx-auto my-6 w-full max-w-3xl min-w-0"
      aria-label="Advertisement"
    >
      <div
        id={`container-${NATIVE_KEY}`}
        ref={containerRef}
        className="min-h-0 w-full min-w-0"
      />
    </div>
  );
}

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
      // Keep non-JSON values as ordinary text.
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

  if (!selected || selected === "all") return true;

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
  if (!deadline?.trim()) return null;

  const value = deadline.trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) return `${match[1]}-${match[2]}-${match[3]}`;

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return null;

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

function isExpired(opportunity: Opportunity, today: string): boolean {
  if (!today) return false;

  const deadline = getDeadlineDate(opportunity.deadline);
  return deadline !== null && deadline < today;
}

function formatDeadline(deadline?: string | null): string {
  if (!deadline) return "Not specified";

  const deadlineDate = getDeadlineDate(deadline);
  if (!deadlineDate) return deadline;

  const [year, month, day] = deadlineDate.split("-").map(Number);
  const parsed = new Date(year, month - 1, day, 12);

  if (Number.isNaN(parsed.getTime())) return deadline;

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAddedDate(createdAt?: string | null): string {
  if (!createdAt) return "";

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "";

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

  useEffect(() => {
    setToday(getTodayInNigeria());
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearchTerm(params.get("search") ?? "");
  }, []);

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

      if (cancelled) return;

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
      if (country) unique.add(country);
    });

    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const normalizedSearch = normalize(searchTerm);
    const searchWords = normalizedSearch.split(/\s+/).filter(Boolean);

    return opportunities.filter((opportunity) => {
      if (!categoryMatches(opportunity, category)) return false;

      const expired = isExpired(opportunity, today);

      // Expired records remain searchable, but are hidden from normal browsing.
      if (expired && !normalizedSearch) return false;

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

  const sortedOpportunities = useMemo(() => {
    const result = [...filteredOpportunities];

    if (sortBy === "oldest") {
      result.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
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
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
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

    return sortedOpportunities.slice(startIndex, startIndex + PAGE_SIZE);
  }, [sortedOpportunities, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCountry, selectedFunding, sortBy, category]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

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

    if (nextPage === currentPage) return;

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
          <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white"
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
          <>
            <div className="grid w-full min-w-0 grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOpportunities.map((opportunity, index) => {
                const expired = isExpired(opportunity, today);
                const categoryNames = normalizeArrayValue(opportunity.category);
                const studyLevels = normalizeArrayValue(opportunity.study_level);
                const fields = normalizeArrayValue(opportunity.field);
                const addedDate = formatAddedDate(opportunity.created_at);
                const opportunityUrl = getOpportunityUrl(opportunity);

                return (
                  <div key={opportunity.id} className="contents">
                    <article className="flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                      <Link
                        href={opportunityUrl}
                        aria-label={`View opportunity: ${opportunity.title}`}
                        className="group flex h-full min-w-0 flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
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
                          {addedDate && (
                            <p className="mb-2 text-[11px] font-medium text-gray-400">
                              Added {addedDate}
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

                    {/* Adsterra 320 x 50: after opportunity 3 */}
                    {index === 2 && visibleOpportunities.length >= 3 && (
                      <AdsterraBanner
                        config={BANNERS[0]}
                      />
                    )}

                    {/* Adsterra 728 x 90: after opportunity 6 */}
                    {index === 5 && visibleOpportunities.length >= 6 && (
                      <AdsterraBanner
                        config={BANNERS[1]}
                      />
                    )}

                    {/* Adsterra 300 x 250: after opportunity 9 */}
                    {index === 8 && visibleOpportunities.length >= 9 && (
                      <AdsterraBanner
                        config={BANNERS[2]}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Adsterra native ad: below the cards, before pagination */}
            <AdsterraNativeAd />
          </>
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
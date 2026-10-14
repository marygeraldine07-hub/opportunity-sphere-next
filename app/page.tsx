
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SubscribeForm from "@/app/components/SubscribeForm";

type Opportunity = {
  id: string | number;
  title: string | null;
  organization: string | null;
  category: string | string[] | null;
  country: string | null;
  study_level: string | string[] | null;
  field?: string | string[] | null;
  funding: string | null;
  deadline: string | null;
  application_link: string | null;
  image_url: string | null;
  featured: boolean | null;
  slug: string | null;
  created_at: string | null;
  description?: string | null;
};

const categories = [
  {
    name: "Scholarships",
    emoji: "🎓",
    href: "/scholarships",
    color: "#e8efff",
    description: "Education funding and financial support.",
  },
  {
    name: "Jobs",
    emoji: "💼",
    href: "/jobs",
    color: "#e3f7ed",
    description: "Employment and career opportunities.",
  },
  {
    name: "Grants",
    emoji: "💰",
    href: "/grants",
    color: "#fff0d8",
    description: "Funding for projects and research.",
  },
  {
    name: "Internships",
    emoji: "🌱",
    href: "/internships",
    color: "#e4f6f7",
    description: "Practical experience and career development.",
  },
  {
    name: "Fellowships",
    emoji: "🌍",
    href: "/fellowships",
    color: "#f1e8ff",
    description: "Research, leadership and professional programmes.",
  },
  {
    name: "Conferences",
    emoji: "🎤",
    href: "/conferences",
    color: "#ffe9e8",
    description: "Academic events and professional networking.",
  },
  {
    name: "Courses & Training",
    emoji: "📚",
    href: "/courses-training",
    color: "#e8f5e9",
    description: "Build skills through learning programmes.",
  },
  {
    name: "PhD & Research",
    emoji: "🔬",
    href: "/phd-research",
    color: "#fce8f3",
    description: "Doctoral study and research opportunities.",
  },
];

const goals = [
  {
    emoji: "🎓",
    title: "Fund my education",
    description:
      "Explore scholarships, tuition assistance and funding options for your next academic step.",
    href: "/scholarships",
  },
  {
    emoji: "💼",
    title: "Advance my career",
    description:
      "Discover jobs and internships that may help you develop professional experience.",
    href: "/jobs",
  },
  {
    emoji: "🚀",
    title: "Fund my project",
    description:
      "Explore grants and research funding that may support eligible projects and initiatives.",
    href: "/grants",
  },
  {
    emoji: "🔬",
    title: "Pursue research",
    description:
      "Find doctoral programmes, research opportunities and fellowships.",
    href: "/phd-research",
  },
];

const listingSections = [
  {
    title: "Latest Scholarships",
    eyebrow: "Invest in your education",
    description:
      "Explore education funding, scholarship programmes and financial support for eligible students.",
    href: "/scholarships",
    category: "scholarship",
  },
  {
    title: "Latest Fellowships",
    eyebrow: "Grow your impact",
    description:
      "Discover research, leadership and professional development programmes.",
    href: "/fellowships",
    category: "fellowship",
  },
  {
    title: "Latest Grants",
    eyebrow: "Support your ideas",
    description:
      "Explore funding opportunities for eligible projects, research and initiatives.",
    href: "/grants",
    category: "grant",
  },
  {
    title: "Latest Jobs",
    eyebrow: "Take your next step",
    description:
      "Browse employment opportunities across different sectors and locations.",
    href: "/jobs",
    category: "job",
  },
];

function asText(
  value: string | string[] | null | undefined
): string {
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

function categoryValues(
  value: string | string[] | null | undefined
): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (!value) return [];

  const trimmed = value.trim();

  if (!trimmed) return [];

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (item): item is string =>
              typeof item === "string"
          )
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // Handle invalid JSON as ordinary text.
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

function matchesCategory(
  opportunity: Opportunity,
  requested: string
): boolean {
  return categoryValues(opportunity.category).some((category) =>
    category.toLowerCase().includes(requested.toLowerCase())
  );
}

function parseDeadline(value: string | null): Date | null {
  if (!value) return null;

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T12:00:00` : value);

  if (Number.isNaN(date.getTime())) return null;

  return date;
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

function formatCreatedDate(value: string | null): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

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

function OpportunityCard({
  opportunity,
}: {
  opportunity: Opportunity;
}) {
  const category =
    categoryValues(opportunity.category)[0] || "Opportunity";

  const slug = opportunity.slug || String(opportunity.id);
  const studyLevels = categoryValues(opportunity.study_level);

  const categoryEmoji =
    categories.find((item) =>
      category.toLowerCase().includes(
        item.name.toLowerCase().replace(/s$/, "")
      )
    )?.emoji || "✨";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      <Link
        href={`/opportunity/${encodeURIComponent(slug)}`}
        className="flex h-full flex-col"
        aria-label={`View ${opportunity.title || "opportunity"}`}
      >
        {/* Thumbnail with category, featured, country and study levels */}
        <div className="relative flex h-40 items-center justify-center overflow-hidden bg-slate-100 sm:h-44">
          {opportunity.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={opportunity.image_url}
              alt={opportunity.title || "Opportunity"}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
              <span className="text-5xl" aria-hidden="true">
                {categoryEmoji}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/70" />

          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-blue-800 shadow-sm">
            {category}
          </span>

          {opportunity.featured && (
            <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 shadow-sm">
              ★ Featured
            </span>
          )}

          {/* Country and study levels sit on the bottom of the thumbnail */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end gap-1.5">
            {opportunity.country && (
              <span className="inline-flex max-w-full items-center rounded-md border border-white/20 bg-slate-950/75 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
                <span className="mr-1" aria-hidden="true">
                  📍
                </span>
                {opportunity.country}
              </span>
            )}

            {studyLevels.map((level, index) => (
              <span
                key={`${level}-${index}`}
                className="inline-flex max-w-full items-center rounded-md border border-white/20 bg-slate-950/75 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm"
              >
                {level}
              </span>
            ))}
          </div>
        </div>

        {/* Compact details below the thumbnail */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-blue-700">
            {opportunity.title || "Opportunity details"}
          </h3>

          {opportunity.organization && (
            <p className="mt-1.5 line-clamp-1 text-sm text-slate-500">
              {opportunity.organization}
            </p>
          )}

          {opportunity.funding && (
            <p className="mt-2.5 text-sm font-semibold text-emerald-700">
              {opportunity.funding}
            </p>
          )}

          {/* Date added and deadline displayed side by side */}
          <div className="mt-auto mt-3 border-t border-slate-100 pt-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Date added</p>
                <p className="mt-1 break-words text-sm font-semibold leading-5 text-slate-800">
                  {formatCreatedDate(opportunity.created_at)}
                </p>
              </div>

              <div className="min-w-0 border-l border-slate-100 pl-3">
                <p className="text-xs text-slate-500">Deadline</p>
                <p className="mt-1 break-words text-sm font-semibold leading-5 text-slate-800">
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
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
          {eyebrow}
        </p>

        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          {description}
        </p>
      </div>

      <Link
        href={href}
        className="shrink-0 text-sm font-bold text-blue-700 hover:text-blue-900"
      >
        View all →
      </Link>
    </div>
  );
}

export default function Home() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("Opportunities")
      .select(
        "id,title,organization,category,country,study_level,field,funding,deadline,application_link,image_url,featured,slug,created_at,description"
      )
      .order("created_at", { ascending: false })
      .limit(1000);

    if (fetchError) {
      console.error(
        "Could not load opportunities:",
        fetchError.message
      );

      setError(
        "We couldn't load opportunities right now. Please try again shortly."
      );

      setOpportunities([]);
      setLoading(false);
      return;
    }

    const allOpportunities = ((data || []) as Opportunity[]).filter(
      (item) => Boolean(item.title)
    );

    setOpportunities(allOpportunities);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadOpportunities();
  }, [loadOpportunities]);

  const normalizedSearch = normalizeSearchText(search);

  const searchTerms = normalizedSearch
    ? normalizedSearch.split(" ")
    : [];

  // Search includes both expired and current opportunities.
  const searchResults = useMemo(() => {
    if (searchTerms.length === 0) return [];

    return opportunities
      .filter((item) => {
        const searchable = normalizeSearchText(
          [
            item.title,
            item.organization,
            categoryText(item),
            item.country,
            asText(item.study_level),
            categoryValues(item.study_level).join(" "),
            asText(item.field),
            item.funding,
            item.description,
          ]
            .filter(Boolean)
            .join(" ")
        );

        return searchTerms.every((term) =>
          searchable.includes(term)
        );
      })
      .slice(0, 5);
  }, [opportunities, normalizedSearch]);

  // Homepage sections exclude expired opportunities.
  const currentOpportunities = useMemo(
    () => opportunities.filter((item) => !isExpired(item.deadline)),
    [opportunities]
  );

  const featured = useMemo(
    () =>
      currentOpportunities
        .filter((item) => item.featured)
        .slice(0, 6),
    [currentOpportunities]
  );

  function openSearchResults() {
    const query = search.trim();

    window.location.href = query
      ? `/opportunities?search=${encodeURIComponent(query)}`
      : "/opportunities";
  }

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Announcement bar */}
      <div className="bg-slate-950 px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
        Your next opportunity could change everything. Start exploring today.
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950">
        <div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 left-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Opportunities for your next big step
            </div>

            <h1 className="mt-7 max-w-3xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find the opportunity that moves{" "}
              <span className="text-blue-300">you forward.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              Opportunity Sphere helps students, graduates, researchers
              and professionals discover scholarships, jobs, grants,
              internships, fellowships and learning programmes. Explore
              the available details, review eligibility requirements and
              follow the official application instructions before applying.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/opportunities"
                className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
              >
                Explore opportunities →
              </Link>

              <Link
                href="/scholarships"
                className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Find scholarships
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
              <span>✓ Multiple opportunity types</span>
              <span>✓ Local and international options</span>
              <span>✓ Official application links where provided</span>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur sm:p-7">
            <div className="mb-5">
              <p className="text-sm font-semibold text-blue-200">
                YOUR NEXT STEP STARTS HERE
              </p>

              <h2 className="mt-2 text-2xl font-bold text-white">
                What are you looking for?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Search the available listings by title, organisation,
                country, study level, field, description or funding type.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                openSearchResults();
              }}
              className="flex gap-2 rounded-2xl bg-white p-2"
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
                className="min-w-0 flex-1 rounded-xl px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                Search
              </button>
            </form>

            {normalizedSearch && (
              <div className="mt-3 overflow-hidden rounded-xl bg-white text-slate-900">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => {
                    const expired = isExpired(item.deadline);

                    return (
                      <Link
                        key={item.id}
                        href={`/opportunity/${encodeURIComponent(
                          item.slug || String(item.id)
                        )}`}
                        className="block border-b border-slate-100 px-4 py-3 last:border-0 hover:bg-blue-50"
                      >
                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                          {item.title}

                          {expired && (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">
                              Deadline passed
                            </span>
                          )}
                        </span>

                        <span className="mt-1 block text-xs text-slate-500">
                          {[item.organization, item.country]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>

                        <span className="mt-1 block text-xs text-slate-500">
                          Deadline: {formatDate(item.deadline)}
                        </span>
                      </Link>
                    );
                  })
                ) : loading ? (
                  <p className="p-4 text-sm text-slate-500">
                    Loading opportunities...
                  </p>
                ) : (
                  <p className="p-4 text-sm text-slate-500">
                    No matching opportunities found in the current listings.
                    Try another keyword or view all results.
                  </p>
                )}

                <button
                  type="button"
                  onClick={openSearchResults}
                  className="block w-full bg-blue-50 px-4 py-3 text-left text-sm font-bold text-blue-800 hover:bg-blue-100"
                >
                  See all search results →
                </button>
              </div>
            )}

            <div className="mt-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Popular searches
              </p>

              <div className="flex flex-wrap gap-2">
                {["Fully funded", "PhD", "Internships", "Remote jobs"].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearch(term)}
                      className="rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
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

      {/* Website highlights */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            ["8", "Main categories"],
            ["Global", "Local and international listings"],
            ["Recent", "Listings ordered by date added"],
            ["Official links", "Application information where available"],
          ].map(([value, label]) => (
            <div key={label} className="text-center">
              <p className="text-xl font-extrabold text-blue-800 sm:text-2xl">
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Browse by category"
          title="Find opportunities that fit your goals"
          description="Choose a category to explore relevant listings, review the details and check the application requirements."
          href="/opportunities"
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                style={{ backgroundColor: category.color }}
                aria-hidden="true"
              >
                {category.emoji}
              </span>

              <h3 className="mt-4 text-sm font-bold text-slate-900 group-hover:text-blue-700 sm:text-base">
                {category.name}
              </h3>

              <p className="mt-2 text-sm leading-5 text-slate-600">
                {category.description}
              </p>

              <span className="mt-4 inline-block text-xs font-bold text-blue-700">
                Explore listings →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse by goal */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Start with your goal"
            title="Make your next move count"
            description="Not sure where to begin? Choose the goal that best describes what you want to achieve."
            href="/opportunities"
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {goals.map((goal) => (
              <Link
                key={goal.title}
                href={goal.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <span className="text-3xl" aria-hidden="true">
                  {goal.emoji}
                </span>

                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  {goal.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {goal.description}
                </p>

                <span className="mt-5 inline-block text-sm font-bold text-blue-700">
                  Get started →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured opportunities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Selected listings"
          title="Featured opportunities"
          description="Explore selected listings and open their detail pages to review eligibility, deadlines and application instructions."
          href="/opportunities"
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="text-sm text-amber-900">{error}</p>
            <button
              type="button"
              onClick={() => void loadOpportunities()}
              className="mt-3 text-sm font-bold text-blue-700"
            >
              Try again →
            </button>
          </div>
        ) : featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <OpportunityCard key={item.id} opportunity={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <p className="text-lg font-bold text-slate-800">
              No featured opportunities are available right now.
            </p>
            <p className="mt-2 text-sm text-slate-500">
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

      {/* Latest category listings */}
      {listingSections.map((section, index) => {
        const items = currentOpportunities
          .filter((item) => matchesCategory(item, section.category))
          .slice(0, 6);

        return (
          <section
            key={section.title}
            className={
              index % 2 === 0
                ? "bg-slate-50 py-16"
                : "bg-white py-16"
            }
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading
                eyebrow={section.eyebrow}
                title={section.title}
                description={section.description}
                href={section.href}
              />

              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-80 animate-pulse rounded-2xl bg-slate-200/70"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                  <p className="text-sm text-amber-900">
                    These listings could not be loaded. Please try again shortly.
                  </p>
                </div>
              ) : items.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <OpportunityCard
                      key={item.id}
                      opportunity={item}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <p className="font-semibold text-slate-800">
                    No current listings in this category.
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Check the category page for the latest available information.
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

      {/* Application guidance */}
      <section className="border-t border-slate-100 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl bg-blue-50 px-6 py-10 sm:px-10 sm:py-12">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-800">
                Before you apply
              </p>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Make an informed application
              </h2>

              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
                Read each listing carefully. Check the eligibility criteria,
                required documents, funding conditions and closing date.
                Follow the official application link when provided, and
                confirm that the opportunity is still open before submitting
                personal information or paying any application fee.
              </p>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700">
                Opportunity Sphere shares information to help you discover
                opportunities. Final eligibility decisions and application
                requirements are determined by the relevant provider.
              </p>
            </div>

            <Link
              href="/opportunities"
              className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              Browse all opportunities →
            </Link>
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-blue-700 px-6 py-12 text-center sm:px-12 sm:py-16">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-100">
            Your next chapter starts here
          </p>

          <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-black tracking-tight text-white sm:text-4xl">
            The right opportunity can open a new door.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-blue-100">
            Explore opportunities that align with your education,
            career, research and professional goals.
          </p>

          <Link
            href="/opportunities"
            className="mt-7 inline-block rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
          >
            Browse all opportunities →
          </Link>
        </div>
      </section>

      {/* Email subscription form */}
      <SubscribeForm />
    </main>
  );
}

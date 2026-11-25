
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/lib/supabase";
import SubscribeForm from "@/app/components/SubscribeForm";
import { getOpportunityPath } from "@/lib/opportunity-path";

type Opportunity = {
  id: string | number;
  title: string;
  organization: string | null;
  category: string[] | string | null;
  country: string | null;
  study_level: string[] | string | null;
  field: string[] | string | null;
  funding: string | null;
  deadline: string | null;
  application_link: string | null;
  image_url: string | null;
  description: string | null;
  slug: string | null;
  created_at: string | null;
  publication_status?: string | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

type RelatedOpportunityRecord = {
  id: string | number;
  title: string;
  organization: string | null;
  category: string[] | string | null;
  country: string | null;
  study_level: string[] | string | null;
  field: string[] | string | null;
  funding: string | null;
  deadline: string | null;
  image_url: string | null;
  slug: string | null;
};

const SITE_URL = "https://www.opportunitysphere.com";
const SITE_NAME = "Opportunity Sphere";

const OPPORTUNITY_COLUMNS =
  "id, title, organization, category, country, study_level, field, funding, deadline, application_link, image_url, description, slug, created_at, publication_status";

function normalizeArrayValue(value: unknown): string[] {
  const result: string[] = [];

  function flatten(item: unknown, depth = 0): void {
    if (item == null || depth > 15) return;

    if (Array.isArray(item)) {
      item.forEach((entry) => flatten(entry, depth + 1));
      return;
    }

    if (typeof item !== "string") return;

    const text = item.trim();
    if (!text) return;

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
      // Ordinary text rather than JSON.
    }

    result.push(text);
  }

  flatten(value);

  return Array.from(new Set(result));
}

function formatList(value: string[] | string | null): string {
  const values = normalizeArrayValue(value);
  return values.length ? values.join(", ") : "Not specified";
}

function getAboutHeading(category: string[] | string | null): string {
  const categories = normalizeArrayValue(category);

  const normalizedCategory = (categories[0] || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  const headings: Record<string, string> = {
    scholarship: "About This Scholarship",
    scholarships: "About This Scholarship",
    grant: "About This Grant",
    grants: "About This Grant",
    fellowship: "About This Fellowship",
    fellowships: "About This Fellowship",
    internship: "About This Internship",
    internships: "About This Internship",
    job: "About This Job",
    jobs: "About This Job",
    employment: "About This Job",
    conference: "About This Conference",
    conferences: "About This Conference",
    competition: "About This Competition",
    competitions: "About This Competition",
    course: "About This Course",
    courses: "About This Course",
    training: "About This Training",
    "course and training": "About This Course and Training",
    "courses and training": "About This Course and Training",
    "course training": "About This Course and Training",
    "study abroad": "About This Study Abroad Opportunity",
    "phd and research": "About This PhD and Research Opportunity",
    "phd research": "About This PhD and Research Opportunity",
    research: "About This Research Opportunity",
    phd: "About This PhD Opportunity",
    "study program": "About This Study Programme",
    "study programme": "About This Study Programme",
    "volunteer opportunity": "About This Volunteer Opportunity",
    volunteering: "About This Volunteer Opportunity",
  };

  return normalizedCategory
    ? headings[normalizedCategory] || "About This Opportunity"
    : "About This Opportunity";
}

function formatDate(value: string | null): string {
  if (!value) return "Not specified";

  const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    const date = new Date(Number(year), Number(month) - 1, Number(day));

    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

async function getTodayInNigeria(): Promise<string> {
  "use cache";
  // Only the calendar day matters, so a short cache is accurate enough.
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function isOpportunityExpired(
  deadline: string | null,
  today: string
): boolean {
  if (!deadline?.trim()) return false;

  const value = deadline.trim();
  let deadlineKey: string;

  if (/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) {
    deadlineKey = value.slice(0, 10);
  } else {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return false;

    deadlineKey = new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineKey)) return false;

  const parsed = new Date(`${deadlineKey}T00:00:00.000Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== deadlineKey
  ) {
    return false;
  }

  return deadlineKey < today;
}

function normaliseValues(value: string[] | string | null): string[] {
  return normalizeArrayValue(value)
    .flatMap((item) => item.split(","))
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function countMatches(first: string[], second: string[]): number {
  const secondValues = new Set(second);

  return new Set(first.filter((value) => secondValues.has(value)).values())
    .size;
}

function prepareDescription(description: string): string {
  return description
    .replace(/\\\*/g, "*")
    .replace(/\s{2,}\*\*([^*\n]+)\*\*\s{2,}/g, "\n\n## $1\n\n")
    .replace(/\s+-\s+(?=\S)/g, "\n- ")
    .trim();
}

function makeSocialDescription(
  description: string | null,
  title: string,
  organization: string | null
): string {
  const fallback = organization
    ? `${title}, offered by ${organization}. Explore the opportunity details, eligibility requirements and official application information on Opportunity Sphere.`
    : `${title}. Explore the opportunity details, eligibility requirements and official application information on Opportunity Sphere.`;

  const text = (description || fallback)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/#{1,6}\s*/g, "")
    .replace(/[*_`~>]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > 200
    ? `${text.slice(0, 197).trimEnd()}...`
    : text;
}

function getAbsoluteImageUrl(
  imageUrl: string | null
): string | undefined {
  if (!imageUrl) return undefined;

  try {
    const url = new URL(imageUrl);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
}

/**
 * Only published opportunities can be returned by this public lookup.
 *
 * First, look up the URL as a slug. If no matching slug exists, check
 * whether the URL contains a UUID and look up the database ID.
 *
 * This is the raw, uncached query. Use getOpportunityBySlugOrId below.
 */
async function fetchOpportunityBySlugOrId(
  id: string
): Promise<Opportunity | null> {
  const { data: bySlug, error: slugError } = await supabase
    .from("Opportunities")
    .select(OPPORTUNITY_COLUMNS)
    .eq("slug", id)
    .eq("publication_status", "published")
    .maybeSingle();

  if (slugError) {
    console.error(
      "Error loading opportunity by slug:",
      slugError.message
    );
  }

  if (bySlug) {
    return bySlug as Opportunity;
  }

  // The Opportunities.id column is UUID, not an integer.
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) return null;

  const { data: byId, error: idError } = await supabase
    .from("Opportunities")
    .select(OPPORTUNITY_COLUMNS)
    .eq("id", id)
    .eq("publication_status", "published")
    .maybeSingle();

  if (idError) {
    console.error(
      "Error loading opportunity by ID:",
      idError.message
    );
  }

  return (byId as Opportunity | null) ?? null;
}

/**
 * Cached lookup, shared by generateMetadata and the page, so the database is
 * queried once instead of twice per visit.
 *
 * Cached entries are tagged so they can be cleared immediately when an
 * opportunity is unpublished or edited (see revalidation note below):
 *   - "opportunities" clears every cached opportunity
 *   - "opportunity-<slug or id>" clears one opportunity
 *
 * Missing opportunities are cached only briefly, so a newly published
 * listing appears quickly.
 */
async function getOpportunityBySlugOrId(
  id: string
): Promise<Opportunity | null> {
  "use cache";

  cacheTag("opportunities", `opportunity-${id}`);

  const opportunity = await fetchOpportunityBySlugOrId(id);

  if (opportunity) {
    cacheTag(`opportunity-${opportunity.id}`);
    cacheLife("hours");
  } else {
    cacheLife("minutes");
  }

  return opportunity;
}

/**
 * Pre-builds the most recent opportunities at build time so they open from
 * ready-made HTML. Other opportunities are built on first visit, then cached.
 */
export async function generateStaticParams() {
  const { data, error } = await supabase
    .from("Opportunities")
    .select("slug")
    .eq("publication_status", "published")
    .not("slug", "is", null)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Error loading slugs for static params:", error.message);
  }

  const params = (data ?? [])
    .map((row) => row.slug as string | null)
    .filter((slug): slug is string => Boolean(slug))
    .map((slug) => ({ id: slug }));

  // Cache Components needs at least one static param at build time.
  return params.length > 0 ? params : [{ id: "placeholder" }];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const opportunity = await getOpportunityBySlugOrId(id);

  if (!opportunity) {
    return {
      title: `Opportunity Not Found | ${SITE_NAME}`,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = opportunity.title;
  const description = makeSocialDescription(
    opportunity.description,
    title,
    opportunity.organization
  );

  const canonicalUrl = new URL(
    getOpportunityPath(opportunity),
    SITE_URL
  ).toString();

  const imageUrl = getAbsoluteImageUrl(opportunity.image_url);

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                alt: title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                alt: title,
              },
            ],
          }
        : {}),
    },
  };
}

function getRelatedScore(
  current: Opportunity,
  candidate: RelatedOpportunityRecord
): number {
  const categoryMatches = countMatches(
    normaliseValues(current.category),
    normaliseValues(candidate.category)
  );

  const fieldMatches = countMatches(
    normaliseValues(current.field),
    normaliseValues(candidate.field)
  );

  const studyLevelMatches = countMatches(
    normaliseValues(current.study_level),
    normaliseValues(candidate.study_level)
  );

  let score =
    categoryMatches * 5 +
    fieldMatches * 3 +
    studyLevelMatches * 2;

  if (
    current.country &&
    candidate.country &&
    current.country.trim().toLowerCase() ===
      candidate.country.trim().toLowerCase()
  ) {
    score += 1;
  }

  return score;
}

/**
 * Fetch only published opportunities for the related-opportunities section.
 * Cached for a few minutes and cleared by the "opportunities" tag whenever an
 * opportunity is published, edited or unpublished.
 */
async function getRecentRelatedOpportunityRecords():
  Promise<RelatedOpportunityRecord[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("opportunities");

  const columns =
    "id, title, organization, category, country, study_level, field, funding, deadline, image_url, slug";

  const { data, error } = await supabase
    .from("Opportunities")
    .select(columns)
    .eq("publication_status", "published")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    console.error(
      "Error loading recent opportunities for recommendations:",
      error.message
    );
    return [];
  }

  return (data ?? []) as RelatedOpportunityRecord[];
}

async function getRelatedOpportunities(
  current: Opportunity,
  today: string
): Promise<RelatedOpportunityRecord[]> {
  const records = await getRecentRelatedOpportunityRecords();

  return records
    .filter(
      (item) =>
        String(item.id) !== String(current.id) &&
        !isOpportunityExpired(item.deadline, today)
    )
    .map((item) => ({
      opportunity: item,
      score: getRelatedScore(current, item),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.opportunity);
}

async function RelatedOpportunitiesSection({
  opportunitiesPromise,
}: {
  opportunitiesPromise: Promise<RelatedOpportunityRecord[]>;
}) {
  const [relatedOpportunities, today] = await Promise.all([
    opportunitiesPromise,
    getTodayInNigeria(),
  ]);

  if (relatedOpportunities.length === 0) return null;

  return (
    <section className="mt-10 w-full min-w-0 sm:mt-12">
      <div className="mb-6">
        <h2 className="break-words text-2xl font-bold text-gray-900">
          Related Opportunities
        </h2>

        <p className="mt-2 break-words text-justify text-base leading-7 text-gray-600 sm:text-[17px] sm:leading-8 lg:text-lg">
          Explore other scholarships, fellowships, grants, research
          opportunities and more that may match your interests.
        </p>
      </div>

      <div className="grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {relatedOpportunities.map((item) => {
          return (
            <article
              key={String(item.id)}
              className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <Link
                href={getOpportunityPath(item)}
                className="block h-full min-w-0"
              >
                {item.image_url && (
                  <div className="w-full min-w-0 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url}
                      alt={item.title}
                      loading="lazy"
                      className="block h-40 w-full object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 break-words p-4 sm:p-5">
                  <p className="mb-2 break-words text-xs font-semibold uppercase tracking-wide text-blue-700">
                    {formatList(item.category)}
                  </p>

                  <h3 className="break-words text-lg font-bold leading-snug text-gray-900">
                    {item.title}
                  </h3>

                  {item.organization && (
                    <p className="mt-2 break-words text-sm text-gray-600">
                      {item.organization}
                    </p>
                  )}

                  <div className="mt-4 space-y-2 break-words text-sm text-gray-600">
                    {item.country && (
                      <p>
                        <span className="font-semibold">Location:</span>{" "}
                        {item.country}
                      </p>
                    )}

                    {item.funding && (
                      <p>
                        <span className="font-semibold">Funding:</span>{" "}
                        {item.funding}
                      </p>
                    )}

                    {item.deadline && (
                      <p>
                        <span className="font-semibold">Deadline:</span>{" "}
                        {formatDate(item.deadline)}
                      </p>
                    )}
                  </div>

                  <span className="mt-5 inline-block font-semibold text-blue-700">
                    View opportunity →
                  </span>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

async function OpportunityDetailsContent({ params }: PageProps) {
  const { id } = await params;

  const [opportunity, today] = await Promise.all([
    getOpportunityBySlugOrId(id),
    getTodayInNigeria(),
  ]);

  if (!opportunity) notFound();

  const currentYear = Number(today.slice(0, 4));
  const expired = isOpportunityExpired(opportunity.deadline, today);
  const categories = formatList(opportunity.category);
  const fields = formatList(opportunity.field);
  const studyLevels = formatList(opportunity.study_level);
  const aboutHeading = getAboutHeading(opportunity.category);

  const preparedDescription = opportunity.description
    ? prepareDescription(opportunity.description)
    : "";

  const relatedOpportunitiesPromise =
    getRelatedOpportunities(opportunity, today);

  let paragraphCount = 0;

  const markdownComponents = {
    p: ({ children }: { children?: React.ReactNode }) => {
      paragraphCount += 1;

      return (
        <>
          <p>{children}</p>

          {paragraphCount === 1 && (
            <aside className="my-6 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                Sponsored Link
              </p>

              <p className="mb-3 text-sm leading-6 text-gray-700">
                Explore this sponsored link for additional online resources.
              </p>

              <a
                href="https://uplcm.com/4/12123923"
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                className="inline-flex max-w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-800"
              >
                Visit Sponsored Link
                <span aria-hidden="true">↗</span>
              </a>
            </aside>
          )}
        </>
      );
    },

    a: ({
      href,
      children,
    }: {
      href?: string;
      children?: React.ReactNode;
    }) => {
      const safeHref =
        href && /^(https?:\/\/|mailto:|\/|#)/i.test(href);

      if (!safeHref) return <>{children}</>;

      const external = /^https?:\/\//i.test(href);

      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      );
    },
  };

  return (
    <main className="min-h-screen w-full min-w-0 overflow-x-clip bg-gray-50 text-gray-800">
      <header className="w-full border-b border-gray-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <Link
            href="/"
            className="min-w-0 break-words text-lg font-bold text-blue-800 sm:text-xl"
          >
            Opportunity Sphere
          </Link>

          <Link
            href="/opportunities"
            className="shrink-0 text-sm font-medium text-blue-700 hover:underline"
          >
            Browse opportunities
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 min-w-0 break-words text-sm leading-6 text-gray-500"
        >
          <Link href="/" className="hover:text-blue-700">
            Home
          </Link>
          {" / "}
          <Link href="/opportunities" className="hover:text-blue-700">
            Opportunities
          </Link>
          {" / "}
          <span className="break-words text-gray-700">
            {opportunity.title}
          </span>
        </nav>

        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-6 sm:gap-7 lg:grid-cols-12">
          <article className="w-full min-w-0 lg:col-span-8">
            <div className="w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-7 lg:p-9">
              {expired && (
                <div
                  role="status"
                  className="mb-6 flex min-w-0 items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
                >
                  <span aria-hidden="true" className="text-xl">
                    ⛔
                  </span>

                  <div className="min-w-0">
                    <p className="font-bold">Application Closed</p>
                    <p className="mt-1 text-sm leading-6">
                      The application deadline for this opportunity has
                      passed. You can still review the details, but the
                      listing is no longer presented as open for applications.
                    </p>
                  </div>
                </div>
              )}

              <p className="mb-3 break-words text-sm font-semibold uppercase tracking-wide text-blue-700">
                {categories}
              </p>

              <h1 className="mb-4 break-words text-2xl font-bold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
                {opportunity.title}
              </h1>

              {opportunity.organization && (
                <p className="mb-6 break-words text-base text-gray-600 sm:text-lg">
                  Offered by {opportunity.organization}
                </p>
              )}

              <div className="mb-8 grid min-w-0 grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2 sm:p-5">
                <div className="min-w-0">
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="mt-1 break-words font-semibold">
                    {opportunity.country || "Not specified"}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">Funding</p>
                  <p className="mt-1 break-words font-semibold">
                    {opportunity.funding || "Not specified"}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">Study level</p>
                  <p className="mt-1 break-words font-semibold">
                    {studyLevels}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">Field of study</p>
                  <p className="mt-1 break-words font-semibold">
                    {fields}
                  </p>
                </div>

                <div className="min-w-0 sm:col-span-2">
                  <p className="text-sm text-gray-500">
                    Application deadline
                  </p>

                  <p className="mt-1 break-words font-semibold">
                    {formatDate(opportunity.deadline)}
                  </p>

                  {expired && (
                    <p className="mt-2 inline-flex max-w-full items-center rounded-full border border-red-200 bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
                      Application Closed
                    </p>
                  )}
                </div>
              </div>

              {opportunity.image_url && (
                <div className="mb-8 w-full min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={opportunity.image_url}
                    alt={opportunity.title}
                    className="block max-h-96 w-full rounded-xl object-cover"
                  />
                </div>
              )}

              <section className="mb-8 min-w-0">
                <h2 className="mb-5 break-words text-xl font-bold text-gray-900 sm:text-2xl">
                  {aboutHeading}
                </h2>

                {opportunity.description ? (
                  <div className="opportunity-description min-w-0 break-words text-justify text-base leading-7 text-gray-700 [overflow-wrap:anywhere] sm:text-[17px] sm:leading-8 lg:text-lg lg:leading-8 2xl:text-[19px]">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={markdownComponents}
                    >
                      {preparedDescription}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="break-words text-justify text-base leading-7 text-gray-600 sm:text-[17px] lg:text-lg">
                    Detailed information about this opportunity has not
                    yet been provided. Visit the official application
                    website for further information.
                  </p>
                )}
              </section>

              {opportunity.application_link &&
                /^https?:\/\//i.test(
                  opportunity.application_link.trim()
                ) && (
                  <div className="mb-8 min-w-0 border-b border-gray-200 pb-7">
                    {expired ? (
                      <div
                        aria-disabled="true"
                        className="inline-flex max-w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-5 py-3 text-center font-semibold text-red-700 sm:px-6"
                      >
                        <span aria-hidden="true">🔒</span>
                        Application Closed
                      </div>
                    ) : (
                      <a
                        href={opportunity.application_link.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-blue-800 sm:px-6"
                      >
                        Visit Official Application Website
                        <span aria-hidden="true" className="ml-2">
                          ↗
                        </span>
                      </a>
                    )}

                    <p className="mt-3 break-words text-justify text-sm leading-6 text-gray-500 sm:text-base sm:leading-7">
                      {expired
                        ? "The listed deadline has passed. Check the official website to see whether the organisation has announced an extension or a new application period."
                        : "Check the official website for the latest eligibility requirements, application instructions and deadlines."}
                    </p>
                  </div>
                )}
            </div>
          </article>

          <aside className="w-full min-w-0 space-y-5 lg:col-span-4">
            <div className="lg:sticky lg:top-6">
              <div className="w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Opportunity updates
                </p>

                <h2 className="break-words text-xl font-bold leading-snug text-gray-900">
                  Never Miss an Opportunity
                </h2>

                <p className="mt-2 text-justify text-sm leading-6 text-gray-600">
                  Get scholarships, jobs, fellowships and grants delivered
                  to your inbox.
                </p>

                <div className="mt-4 min-w-0">
                  <SubscribeForm variant="compact" />
                </div>

                <p className="mt-3 text-justify text-xs leading-5 text-gray-500">
                  Subscribe for updates about new opportunities published
                  on Opportunity Sphere.
                </p>
              </div>
            </div>

            <div className="w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="break-words font-bold text-gray-900">
                Before You Apply
              </h2>

              <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-600">
                {[
                  "Confirm that you meet the eligibility criteria.",
                  "Prepare all required documents.",
                  "Check the official application deadline.",
                  "Submit your application through the official website.",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex min-w-0 items-start gap-2"
                  >
                    <span className="shrink-0 font-bold text-green-700">
                      ✓
                    </span>

                    <span className="min-w-0 break-words text-justify">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <Suspense fallback={null}>
          <RelatedOpportunitiesSection
            opportunitiesPromise={relatedOpportunitiesPromise}
          />
        </Suspense>

        <section
          aria-labelledby="bottom-subscribe-heading"
          className="mt-10 w-full min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm sm:mt-12"
        >
          <div className="grid min-w-0 grid-cols-1 items-center gap-6 bg-gradient-to-r from-blue-50 to-white p-4 sm:p-7 lg:grid-cols-2 lg:gap-10 lg:p-9">
            <div className="min-w-0">
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-700">
                Stay in the loop
              </p>

              <h2
                id="bottom-subscribe-heading"
                className="break-words text-2xl font-bold leading-tight text-gray-900 sm:text-3xl"
              >
                Your Next Opportunity Could Be One Email Away
              </h2>

              <p className="mt-4 break-words text-justify text-base leading-7 text-gray-600 sm:text-[17px] sm:leading-8 lg:text-lg">
                Receive updates about scholarships, jobs, internships,
                fellowships and grants so you can discover opportunities
                worth exploring.
              </p>
            </div>

            <div className="w-full min-w-0 rounded-xl border border-gray-100 bg-white p-4 sm:p-6">
              <SubscribeForm />
            </div>
          </div>
        </section>

        <div className="mt-8">
          <Link
            href="/opportunities"
            className="inline-block max-w-full break-words font-medium text-blue-700 hover:underline"
          >
            ← Back to all opportunities
          </Link>
        </div>
      </div>

      <footer className="w-full border-t border-gray-200 bg-white px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col items-center justify-between gap-4 text-center text-sm text-gray-500 sm:flex-row sm:text-left">
          <p>
            © {currentYear} Opportunity Sphere. All rights reserved.
          </p>

          <nav
            aria-label="Footer navigation"
            className="flex max-w-full flex-wrap justify-center gap-x-5 gap-y-2 sm:justify-end"
          >
            <Link href="/about" className="hover:text-blue-700">
              About
            </Link>

            <Link href="/contact" className="hover:text-blue-700">
              Contact
            </Link>

            <Link href="/privacy-policy" className="hover:text-blue-700">
              Privacy Policy
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}

function OpportunityLoadingFallback() {
  return (
    <main
      aria-live="polite"
      className="min-h-screen w-full bg-gray-50 px-4 py-10"
    >
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-8 h-5 w-48 rounded bg-gray-200" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-8">
            <div className="h-4 w-32 rounded bg-gray-200" />
            <div className="h-9 w-4/5 rounded bg-gray-200" />
            <div className="h-4 w-2/5 rounded bg-gray-200" />
            <div className="h-36 rounded-xl bg-gray-100" />
            <div className="h-5 w-48 rounded bg-gray-200" />
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-3/4 rounded bg-gray-100" />
          </div>

          <div className="space-y-5 lg:col-span-4">
            <div className="h-52 rounded-2xl border border-gray-200 bg-white" />
            <div className="h-44 rounded-2xl border border-gray-200 bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default async function OpportunityDetailsPage({
  params,
}: PageProps) {
  return (
    <Suspense fallback={<OpportunityLoadingFallback />}>
      <OpportunityDetailsContent params={params} />
    </Suspense>
  );
}

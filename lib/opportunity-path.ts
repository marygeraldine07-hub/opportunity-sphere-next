
type OpportunityPathInput = {
  id: string | number;
  slug?: string | null;
  category: string[] | string | null;
};

function getCategories(
  category: OpportunityPathInput["category"]
): string[] {
  if (!category) return [];

  const values = Array.isArray(category) ? category : [category];

  return values.flatMap((value) => {
    if (typeof value !== "string") return [];

    const trimmed = value.trim();
    if (!trimmed) return [];

    try {
      const parsed: unknown = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        return getCategories(
          parsed.filter(
            (item): item is string => typeof item === "string"
          )
        );
      }

      if (typeof parsed === "string" && parsed !== trimmed) {
        return getCategories(parsed);
      }
    } catch {
      // Ordinary category text is expected here.
    }

    return [trimmed];
  });
}

function normaliseCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getCategoryRoute(
  category: OpportunityPathInput["category"]
): string {
  const normalized = normaliseCategory(getCategories(category)[0] ?? "");

  const routes: Record<string, string> = {
    scholarship: "scholarship",
    scholarships: "scholarship",

    grant: "grant",
    grants: "grant",

    job: "job",
    jobs: "job",

    internship: "internship",
    internships: "internship",

    fellowship: "fellowship",
    fellowships: "fellowship",

    conference: "conference",
    conferences: "conference",

    competition: "competition",
    competitions: "competition",

    "course training": "course-training",
    "courses training": "course-training",
    "course and training": "course-training",
    "courses and training": "course-training",

    "study abroad": "study-abroad",

    "phd research": "phd-research",
    "phd and research": "phd-research",
  };

  return routes[normalized] ?? "opportunity";
}

export function getOpportunityPath(
  opportunity: OpportunityPathInput
): string {
  const identifier = opportunity.slug?.trim() || String(opportunity.id);

  return `/${getCategoryRoute(opportunity.category)}/${encodeURIComponent(
    identifier
  )}`;
}

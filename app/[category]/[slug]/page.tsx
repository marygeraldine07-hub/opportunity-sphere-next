
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OpportunityDetailsPage, {
  generateMetadata as generateOpportunityMetadata,
} from "../../opportunity/[id]/page";

export const instant = false;

type PageProps = {
  params: Promise<{
    category: string;
    slug: string;
  }>;
};

const allowedCategories = new Set([
  "scholarship",
  "scholarships",
  "job",
  "jobs",
  "internship",
  "internships",
  "grant",
  "grants",
  "fellowship",
  "fellowships",
  "conference",
  "conferences",
  "competition",
  "competitions",
  "course-training",
  "courses-training",
  "study-abroad",
  "phd-research",
]);

function validateCategory(category: string): void {
  if (!allowedCategories.has(category.toLowerCase())) {
    notFound();
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category, slug } = await params;

  validateCategory(category);

  return generateOpportunityMetadata({
    params: Promise.resolve({ id: slug }),
  });
}

export default async function CategoryOpportunityPage({
  params,
}: PageProps) {
  const { category, slug } = await params;

  validateCategory(category);

  return OpportunityDetailsPage({
    params: Promise.resolve({ id: slug }),
  });
}

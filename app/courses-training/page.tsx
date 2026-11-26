
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";


export default async function CoursesTrainingPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="courses-training"
      initialOpportunities={opportunities}
    />
  );
}

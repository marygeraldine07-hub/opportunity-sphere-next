import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";

export default async function ScholarshipsPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="scholarships"
      initialOpportunities={opportunities}
    />
  );
}
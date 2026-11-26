import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";

export default async function PhDResearchPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="phd-research"
      initialOpportunities={opportunities}
    />
  );
}
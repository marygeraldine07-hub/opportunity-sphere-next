
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";


export default async function JobsPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="jobs"
      initialOpportunities={opportunities}
    />
  );
}

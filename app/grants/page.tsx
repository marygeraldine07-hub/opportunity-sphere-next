
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";


export default async function GrantsPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="grants"
      initialOpportunities={opportunities}
    />
  );
}

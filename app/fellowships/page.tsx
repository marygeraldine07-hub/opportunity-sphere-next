
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";


export default async function FellowshipsPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="fellowships"
      initialOpportunities={opportunities}
    />
  );
}

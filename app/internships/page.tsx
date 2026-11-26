
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";


export default async function InternshipsPage() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="internships"
      initialOpportunities={opportunities}
    />
  );
}

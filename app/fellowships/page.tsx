
import type { Metadata } from "next";
import { Suspense } from "react";
import OpportunityListing from "@/app/components/OpportunityListing";
import { getPublishedOpportunities } from "@/lib/opportunities-server";

export const metadata: Metadata = {
  title: "Fellowships | International Fellowship Opportunities",
  description:
    "Find international and local fellowship opportunities, including fully funded fellowships, research fellowships, professional development programmes, and leadership fellowships.",
  alternates: {
    canonical: "/fellowships",
  },
};

async function FellowshipsContent() {
  const opportunities = await getPublishedOpportunities();

  return (
    <OpportunityListing
      category="fellowships"
      initialOpportunities={opportunities}
    />
  );
}

export default function FellowshipsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 px-4 py-8">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="mb-4 h-10 w-3/4 rounded bg-gray-200" />
            <div className="mb-8 h-5 w-full max-w-2xl rounded bg-gray-100" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-64 rounded-xl bg-gray-200"
                />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <FellowshipsContent />
    </Suspense>
  );
}

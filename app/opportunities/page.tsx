
import type { Metadata } from "next";
import { Suspense } from "react";
import OpportunityListing from "@/app/components/OpportunityListing";

export const metadata: Metadata = {
  title: "All Opportunities | Scholarships, Jobs, Grants & More",
  description:
    "Explore scholarships, jobs, internships, grants, fellowships, conferences, courses, and research opportunities on Opportunity Sphere.",
  alternates: {
    canonical: "/opportunities",
  },
};

function OpportunitiesLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-4 h-4 w-40 rounded bg-gray-200" />
        <div className="mb-4 h-10 w-3/4 max-w-xl rounded bg-gray-200" />
        <div className="mb-8 h-5 w-full max-w-2xl rounded bg-gray-100" />

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-12 rounded-lg bg-gray-200" />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="h-40 bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 rounded bg-gray-200" />
                <div className="h-5 w-full rounded bg-gray-200" />
                <div className="h-4 w-3/4 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function OpportunitiesContent() {
  return <OpportunityListing category="all" />;
}

export default function OpportunitiesPage() {
  return (
    <Suspense fallback={<OpportunitiesLoading />}>
      <OpportunitiesContent />
    </Suspense>
  );
}

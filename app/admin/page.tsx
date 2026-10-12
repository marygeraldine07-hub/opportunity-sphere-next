"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const categories = [
  "Scholarship",
  "Job",
  "Internship",
  "Grant",
  "Conference",
  "Fellowship",
  "Competition",
  "Course & Training",
  "Study Abroad",
  "PhD & Research",
];

type Opportunity = {
  id: string | number;
  title: string;
  organization?: string | null;
  category?: string[] | string | null;
  country?: string | null;
  study_level?: string[] | string | null;
  funding?: string | null;
  deadline?: string | null;
  description?: string | null;
  application_link?: string | null;
  image_url?: string | null;
  featured?: boolean | null;
  created_at?: string | null;
  slug?: string | null;
  [key: string]: unknown;
};

type Subscriber = {
  email: string;
};

type NewsletterSettings = {
  id: number;
  last_sent_at?: string | null;
};

function getCategories(opportunity: Opportunity): string[] {
  const category = opportunity.category;

  if (!category) return [];

  if (Array.isArray(category)) {
    return category.map(String);
  }

  return [String(category)];
}

function hasCategory(
  opportunity: Opportunity,
  category: string
): boolean {
  return getCategories(opportunity).some(
    (item) => item.toLowerCase() === category.toLowerCase()
  );
}

function formatDate(date?: string | null): string {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No deadline";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getDeadlineStatus(
  date?: string | null
): "expired" | "urgent" | "soon" | "normal" {
  if (!date) return "normal";

  const deadline = new Date(date);

  if (Number.isNaN(deadline.getTime())) {
    return "normal";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  deadline.setHours(0, 0, 0, 0);

  const difference =
    deadline.getTime() - today.getTime();

  if (difference < 0) return "expired";

  const daysRemaining =
    difference / (1000 * 60 * 60 * 24);

  if (daysRemaining <= 7) return "urgent";
  if (daysRemaining <= 30) return "soon";

  return "normal";
}

function getErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}

function getCategoryClass(category: string): string {
  const normalized = category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `admin-category-${normalized}`;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sendingUpdates, setSendingUpdates] = useState(false);
  const [updatingFeaturedId, setUpdatingFeaturedId] = useState<
    string | number | null
  >(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(
    null
  );

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("Opportunities")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setOpportunities((data ?? []) as Opportunity[]);
    } catch (error: unknown) {
      console.error("Error loading admin dashboard:", error);
      setErrorMessage(
        getErrorMessage(error) || "Failed to load opportunities."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void fetchOpportunities();
  }, [fetchOpportunities]);

  // Sign out
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(`Could not sign out: ${error.message}`);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  };

  // Send opportunity updates to active newsletter subscribers
  const handleSendOpportunityUpdates = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to send opportunity updates to all active subscribers?"
    );

    if (!confirmed) return;

    setSendingUpdates(true);

    try {
      const {
        data: settings,
        error: settingsError,
      } = await supabase
        .from("NewsletterSettings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (settingsError) {
        throw settingsError;
      }

      const newsletterSettings =
        settings as NewsletterSettings | null;

      const lastSentAt =
        newsletterSettings?.last_sent_at ?? null;

      let opportunityQuery = supabase
        .from("Opportunities")
        .select("*")
        .order("created_at", { ascending: false });

      if (lastSentAt) {
        opportunityQuery = opportunityQuery.gt(
          "created_at",
          lastSentAt
        );
      }

      const {
        data: newOpportunities,
        error: opportunitiesError,
      } = await opportunityQuery;

      if (opportunitiesError) {
        throw opportunitiesError;
      }

      if (!newOpportunities || newOpportunities.length === 0) {
        alert(
          "There are no new opportunities to send since the last update."
        );
        return;
      }

      const {
        data: subscriberRows,
        error: subscribersError,
      } = await supabase
        .from("Subscribers")
        .select("email")
        .eq("active", true);

      if (subscribersError) {
        throw subscribersError;
      }

      const subscribers = ((subscriberRows ?? []) as Subscriber[])
        .map((subscriber) => subscriber.email)
        .filter((email): email is string => Boolean(email));

      if (subscribers.length === 0) {
        alert("There are no active subscribers.");
        return;
      }

      const {
        data: result,
        error: functionError,
      } = await supabase.functions.invoke(
        "send-opportunity-update",
        {
          body: {
            subscribers,
            opportunities: newOpportunities,
          },
        }
      );

      if (functionError) {
        throw functionError;
      }

      const successful = Number(result?.successful ?? 0);
      const failed = Number(result?.failed ?? 0);

      if (failed === 0) {
        const { error: updateError } = await supabase
          .from("NewsletterSettings")
          .upsert({
            id: 1,
            last_sent_at: new Date().toISOString(),
          });

        if (updateError) {
          console.error(
            "Could not update newsletter timestamp:",
            updateError
          );

          alert(
            "The newsletter was sent, but its last-sent timestamp could not be saved."
          );
          return;
        }
      }

      alert(
        `Newsletter sending complete.\n\nSuccessful: ${successful}\nFailed: ${failed}`
      );
    } catch (error: unknown) {
      console.error("Error sending opportunity updates:", error);
      alert(getErrorMessage(error));
    } finally {
      setSendingUpdates(false);
    }
  };

  // Manually delete an opportunity
  const handleDelete = async (id: string | number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this opportunity? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
      const { error } = await supabase
        .from("Opportunities")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      setOpportunities((current) =>
        current.filter((opportunity) => opportunity.id !== id)
      );
    } catch (error: unknown) {
      console.error("Error deleting opportunity:", error);
      alert(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  // Mark or unmark an opportunity as featured
  const toggleFeatured = async (opportunity: Opportunity) => {
    const newFeaturedValue = !opportunity.featured;

    setUpdatingFeaturedId(opportunity.id);

    try {
      const { error } = await supabase
        .from("Opportunities")
        .update({ featured: newFeaturedValue })
        .eq("id", opportunity.id);

      if (error) {
        throw error;
      }

      setOpportunities((current) =>
        current.map((item) =>
          item.id === opportunity.id
            ? { ...item, featured: newFeaturedValue }
            : item
        )
      );
    } catch (error: unknown) {
      console.error("Error updating featured status:", error);
      alert(getErrorMessage(error));
    } finally {
      setUpdatingFeaturedId(null);
    }
  };

  // Search and category filtering
  const filteredOpportunities = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return opportunities.filter((opportunity) => {
      const opportunityCategories = getCategories(opportunity);

      const matchesSelectedCategory =
        categoryFilter === "All" ||
        opportunityCategories.some(
          (category) =>
            category.toLowerCase() === categoryFilter.toLowerCase()
        );

      if (!matchesSelectedCategory) return false;
      if (!search) return true;

      const searchableText = [
        opportunity.title,
        opportunity.organization,
        opportunity.country,
        opportunity.study_level,
        opportunity.funding,
        ...opportunityCategories,
      ]
        .flatMap((value) =>
          Array.isArray(value) ? value : [value]
        )
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [opportunities, searchTerm, categoryFilter]);

  // Dashboard statistics
  const statistics = useMemo(() => {
    const countCategory = (category: string) =>
      opportunities.filter((opportunity) =>
        hasCategory(opportunity, category)
      ).length;

    return [
      { label: "Total Opportunities", value: opportunities.length },
      { label: "Scholarships", value: countCategory("Scholarship") },
      { label: "Jobs", value: countCategory("Job") },
      { label: "Internships", value: countCategory("Internship") },
      { label: "Grants", value: countCategory("Grant") },
      { label: "Fellowships", value: countCategory("Fellowship") },
      { label: "Competitions", value: countCategory("Competition") },
      { label: "Courses", value: countCategory("Course & Training") },
      { label: "Study Abroad", value: countCategory("Study Abroad") },
      { label: "PhD & Research", value: countCategory("PhD & Research") },
      { label: "Conferences", value: countCategory("Conference") },
      {
        label: "Featured",
        value: opportunities.filter(
          (opportunity) => opportunity.featured
        ).length,
      },
    ];
  }, [opportunities]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Dashboard header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-blue-700">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Opportunity Sphere Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Manage opportunities, newsletter updates, and website content.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/subscribers"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              Subscribers
            </Link>

            <button
              type="button"
              onClick={handleSendOpportunityUpdates}
              disabled={sendingUpdates || loading}
              className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sendingUpdates ? "Sending..." : "Send Updates"}
            </button>

            <Link
              href="/opportunities"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              View Website
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold">Overview</h2>
            <p className="mt-1 text-sm text-slate-600">
              A summary of the opportunities in your database.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {statistics.map((statistic) => (
              <div
                key={statistic.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm text-slate-600">
                  {statistic.label}
                </p>

                <p className="mt-3 text-3xl font-extrabold tracking-tight">
                  {loading ? "—" : statistic.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Opportunities panel */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:p-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold">Opportunities</h2>

              <p className="mt-1 text-sm text-slate-600">
                Showing {filteredOpportunities.length} of{" "}
                {opportunities.length} opportunities
              </p>
            </div>

            <Link
              href="/admin/add"
              className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              + Add Opportunity
            </Link>
          </div>

          {/* Search and filter */}
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:p-6">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search title, organization, country..."
              aria-label="Search opportunities"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 sm:min-w-56"
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void fetchOpportunities()}
              disabled={loading}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="p-12 text-center text-sm text-slate-600">
              Loading opportunities...
            </div>
          )}

          {/* Error */}
          {!loading && errorMessage && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              <p className="font-semibold">
                Could not load the dashboard.
              </p>

              <p className="mt-1">{errorMessage}</p>

              <button
                type="button"
                onClick={() => void fetchOpportunities()}
                className="mt-3 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty database */}
          {!loading &&
            !errorMessage &&
            opportunities.length === 0 && (
              <div className="p-12 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-2xl font-bold text-blue-700">
                  +
                </div>

                <h3 className="mt-4 font-bold">
                  No opportunities yet
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Start by adding your first opportunity.
                </p>

                <Link
                  href="/admin/add"
                  className="mt-5 inline-flex rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Add Opportunity
                </Link>
              </div>
            )}

          {/* No search results */}
          {!loading &&
            !errorMessage &&
            opportunities.length > 0 &&
            filteredOpportunities.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-lg font-bold">
                  No opportunities found
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  Try changing your search or category filter.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("All");
                  }}
                  className="mt-4 text-sm font-bold text-blue-700 underline"
                >
                  Clear filters
                </button>
              </div>
            )}

          {/* Opportunities table */}
          {!loading &&
            !errorMessage &&
            filteredOpportunities.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-5 py-4 font-bold">
                        Opportunity
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Category
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Deadline
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Featured
                      </th>

                      <th className="px-5 py-4 font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredOpportunities.map((opportunity) => {
                      const opportunityCategories =
                        getCategories(opportunity);

                      const deadlineStatus =
                        getDeadlineStatus(opportunity.deadline);

                      return (
                        <tr
                          key={opportunity.id}
                          className="align-top hover:bg-slate-50"
                        >
                          <td className="max-w-sm px-5 py-5">
                            <p className="font-bold text-slate-900">
                              {opportunity.title || "Untitled opportunity"}
                            </p>

                            {opportunity.organization && (
                              <p className="mt-1 text-slate-600">
                                {opportunity.organization}
                              </p>
                            )}

                            {opportunity.country && (
                              <p className="mt-1 text-xs text-slate-500">
                                {opportunity.country}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex max-w-xs flex-wrap gap-1.5">
                              {opportunityCategories.map(
                                (category, index) => (
                                  <span
                                    key={`${opportunity.id}-${category}-${index}`}
                                    className={`inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 ${getCategoryClass(category)}`}
                                  >
                                    {category}
                                  </span>
                                )
                              )}

                              {opportunityCategories.length === 0 && (
                                <span className="text-slate-400">
                                  Uncategorised
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                deadlineStatus === "expired"
                                  ? "bg-red-100 text-red-700"
                                  : deadlineStatus === "urgent"
                                    ? "bg-orange-100 text-orange-800"
                                    : deadlineStatus === "soon"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {formatDate(opportunity.deadline)}
                            </span>

                            <p className="mt-1 text-xs text-slate-500">
                              {deadlineStatus === "expired"
                                ? "Expired"
                                : deadlineStatus === "urgent"
                                  ? "Due within 7 days"
                                  : deadlineStatus === "soon"
                                    ? "Due within 30 days"
                                    : "Active"}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <button
                              type="button"
                              disabled={
                                updatingFeaturedId === opportunity.id
                              }
                              onClick={() =>
                                void toggleFeatured(opportunity)
                              }
                              title={
                                opportunity.featured
                                  ? "Remove from featured"
                                  : "Mark as featured"
                              }
                              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ${
                                opportunity.featured
                                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                  : "border border-slate-300 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {updatingFeaturedId === opportunity.id
                                ? "Updating..."
                                : opportunity.featured
                                  ? "★ Featured"
                                  : "☆ Feature"}
                            </button>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/admin/edit/${opportunity.id}`}
                                className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50"
                              >
                                Edit
                              </Link>

                              <button
                                type="button"
                                disabled={deletingId === opportunity.id}
                                onClick={() =>
                                  void handleDelete(opportunity.id)
                                }
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                              >
                                {deletingId === opportunity.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
        </section>

        <p className="text-center text-xs text-slate-500">
          Opportunity Sphere Administration
        </p>
      </div>
    </main>
  );
}
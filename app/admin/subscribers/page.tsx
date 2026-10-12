"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminSubscribers() {
  const router = useRouter();

  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSubscriberCount() {
      setLoading(true);
      setErrorMessage("");

      try {
        // Check whether a user is signed in.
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

        // Count active subscribers without retrieving their details.
        const { count, error } = await supabase
          .from("Subscribers")
          .select("id", {
            count: "exact",
            head: true,
          })
          .eq("active", true);

        if (error) {
          throw error;
        }

        if (!cancelled) {
          setSubscriberCount(count ?? 0);
        }
      } catch (error: unknown) {
        console.error("Error loading subscriber count:", error);

        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load subscriber count. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSubscriberCount();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Page header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                Administration
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Subscribers
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Monitor the people subscribed to Opportunity Sphere updates.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <span className="mr-2" aria-hidden="true">←</span>
              Dashboard
            </Link>

            <Link
              href="/opportunities"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              View website
              <span className="ml-2" aria-hidden="true">↗</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Subscriber overview
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Current total of active newsletter subscribers.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Active subscriptions
            </span>
          </div>

          <div className="p-6 sm:p-8">
            {loading && (
              <div
                className="flex min-h-56 flex-col items-center justify-center text-center"
                role="status"
                aria-live="polite"
              >
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-700" />

                <p className="mt-5 font-semibold text-slate-800">
                  Loading subscriber count...
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Please wait while we retrieve the latest total.
                </p>
              </div>
            )}

            {!loading && errorMessage && (
              <div
                className="rounded-xl border border-red-200 bg-red-50 p-6"
                role="alert"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-700">
                    !
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-red-900">
                      Unable to load subscriber count
                    </h3>

                    <p className="mt-2 break-words text-sm leading-6 text-red-800">
                      {errorMessage}
                    </p>

                    <button
                      type="button"
                      onClick={() => router.refresh()}
                      className="mt-4 rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
                    >
                      Refresh page
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!loading && !errorMessage && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-600">
                        Active subscribers
                      </p>

                      <p className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                        {subscriberCount.toLocaleString()}
                      </p>

                      <p className="mt-3 text-sm leading-6 text-slate-500">
                        People currently marked as active in your subscriber database.
                      </p>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-2xl text-white shadow-md shadow-emerald-900/10">
                      ✉
                    </div>
                  </div>

                  <div className="mt-6 border-t border-emerald-100 pt-4">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Active subscriber total
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl shadow-sm ring-1 ring-slate-200">
                    ↗
                  </div>

                  <h3 className="mt-4 font-bold text-slate-900">
                    Grow your audience
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Keep publishing useful opportunities and encourage visitors to subscribe for future updates.
                  </p>

                  <Link
                    href="/opportunities"
                    className="mt-5 inline-flex w-fit items-center text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
                  >
                    View opportunities
                    <span className="ml-2" aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:px-8">
            <p className="text-xs leading-5 text-slate-500">
              Privacy: this page requests only the count of active subscribers, not their individual records or email addresses.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
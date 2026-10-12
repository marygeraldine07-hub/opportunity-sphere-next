"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function SubscriptionConfirmed() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");

  let title = "Subscription confirmed!";
  let message =
    "Your email address has been successfully confirmed for Opportunity Sphere.";
  let description =
    "You are now subscribed and will receive updates about new scholarships, jobs, grants, internships, fellowships, conferences and other opportunities.";

  if (status === "already-confirmed") {
    title = "Subscription already confirmed";
    message =
      "Your email address has already been confirmed for Opportunity Sphere.";
    description =
      "You are already subscribed and will receive future opportunity updates.";
  } else if (status === "invalid") {
    title = "Invalid confirmation link";
    message =
      "This subscription confirmation link is invalid or has already been used.";
    description =
      "If you have already confirmed your subscription, you do not need to do anything else.";
  } else if (status === "error") {
    title = "Something went wrong";
    message =
      "We could not process your subscription confirmation right now.";
    description =
      "Please try again later. If the problem continues, contact Opportunity Sphere.";
  }

  const hasError = status === "error" || status === "invalid";

  return (
    <main className="flex min-h-[70vh] w-full items-center justify-center bg-slate-50 px-4 py-12">
      <section
        aria-labelledby="subscription-title"
        className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10 lg:p-14"
      >
        <div
          aria-hidden="true"
          className={`mx-auto mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-full text-4xl font-bold ${
            hasError
              ? "bg-red-50 text-red-600"
              : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {hasError ? "!" : "✓"}
        </div>

        <h1
          id="subscription-title"
          className="mb-6 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl"
        >
          {title}
        </h1>

        <p className="mb-5 text-justify text-base leading-8 text-slate-700 sm:text-lg">
          {message}
        </p>

        <p className="text-justify text-base leading-8 text-slate-600 sm:text-lg">
          {description}
        </p>

        {status === "confirmed" && (
          <p className="mt-6 text-justify text-base leading-8 text-slate-700 sm:text-lg">
            A welcome email has also been sent to you.
          </p>
        )}

        <div className="mt-9">
          <Link
            href="/"
            className="inline-block max-w-full rounded-lg bg-blue-700 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Visit Opportunity Sphere
          </Link>
        </div>

        <div className="mt-6">
          <Link
            href="/opportunities"
            className="inline-block font-medium text-blue-700 hover:text-blue-800 hover:underline"
          >
            Browse opportunities →
          </Link>
        </div>
      </section>
    </main>
  );
}
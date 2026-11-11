
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type UnsubscribeStatus =
  | "confirm"
  | "loading"
  | "success"
  | "error"
  | "kept"
  | "missing";

export default function UnsubscribeClient() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email")?.trim();

  const [status, setStatus] = useState<UnsubscribeStatus>(
    email ? "confirm" : "missing"
  );
  const [message, setMessage] = useState("");

  async function handleUnsubscribe() {
    if (!email) {
      setStatus("missing");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "unsubscribe",
        {
          body: { email },
        }
      );

      if (error) {
        console.error("Unsubscribe error:", error);
        setStatus("error");
        setMessage(
          error.message || "Unable to unsubscribe. Please try again."
        );
        return;
      }

      if (!data?.success) {
        setStatus("error");
        setMessage(
          data?.error || "Unable to unsubscribe. Please try again."
        );
        return;
      }

      setStatus("success");
      setMessage(
        "You have been successfully unsubscribed from Opportunity Sphere updates."
      );
    } catch (error) {
      console.error("Unexpected unsubscribe error:", error);
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  const isSuccess = status === "success";
  const isError = status === "error";
  const isLoading = status === "loading";

  const heading = {
    confirm: "Are you sure?",
    loading: "Processing your request...",
    success: "You're unsubscribed",
    error: "Unable to unsubscribe",
    kept: "You're still subscribed!",
    missing: "Email address missing",
  }[status];

  const description = {
    confirm:
      "We're sorry to see you go. Are you sure you want to stop receiving opportunity updates from Opportunity Sphere?",
    loading:
      "Please wait while we process your unsubscribe request.",
    success: message,
    error: message,
    kept:
      "No changes have been made. You will continue receiving Opportunity Sphere email updates.",
    missing:
      "We couldn't find an email address in your unsubscribe link. Please check the link in your email.",
  }[status];

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-12">
      <section
        aria-live="polite"
        aria-labelledby="unsubscribe-title"
        className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-10 lg:p-14"
      >
        <div
          aria-hidden="true"
          className={`mx-auto mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-full text-4xl font-bold ${
            isError || status === "missing"
              ? "bg-red-50 text-red-600"
              : isSuccess
                ? "bg-emerald-50 text-emerald-600"
                : status === "kept"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-blue-50 text-blue-700"
          }`}
        >
          {isLoading
            ? "⏳"
            : isSuccess || status === "kept"
              ? "✓"
              : isError || status === "missing"
                ? "!"
                : "?"}
        </div>

        <h1
          id="unsubscribe-title"
          className="mb-6 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl"
        >
          {heading}
        </h1>

        <p className="text-center text-base leading-8 text-slate-600 sm:text-lg">
          {description}
        </p>

        {status === "confirm" && (
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleUnsubscribe}
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-red-700"
            >
              Yes, Unsubscribe Me
            </button>

            <button
              type="button"
              onClick={() => setStatus("kept")}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              No, Keep Me Subscribed
            </button>
          </div>
        )}

        {isLoading && (
          <p className="mt-6 text-sm text-slate-500">
            Please don't close this page.
          </p>
        )}

        {isError && (
          <button
            type="button"
            onClick={handleUnsubscribe}
            className="mt-9 inline-block rounded-lg bg-blue-700 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Try Again
          </button>
        )}

        {(isSuccess ||
          status === "kept" ||
          status === "missing") && (
          <div className="mt-9">
            <Link
              href="/"
              className="inline-block rounded-lg bg-blue-700 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-blue-800"
            >
              Return to Opportunity Sphere
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type UnsubscribeStatus = "loading" | "success" | "error";

export default function UnsubscribeClient() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  const [status, setStatus] = useState<UnsubscribeStatus>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function unsubscribe() {
      if (!email) {
        setStatus("error");
        setMessage("No email address was provided.");
        return;
      }

      setStatus("loading");
      setMessage("");

      try {
        const { data, error } = await supabase.functions.invoke(
          "unsubscribe",
          { body: { email } }
        );

        if (cancelled) return;

        if (error) {
          console.error("Unsubscribe error:", error);
          setStatus("error");
          setMessage(error.message || "Unable to unsubscribe.");
          return;
        }

        if (!data?.success) {
          setStatus("error");
          setMessage(data?.error || "Unable to unsubscribe.");
          return;
        }

        setStatus("success");
        setMessage(
          "You have been successfully unsubscribed from Opportunity Sphere updates."
        );
      } catch (error) {
        if (cancelled) return;

        console.error("Unexpected unsubscribe error:", error);
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      }
    }

    unsubscribe();

    return () => {
      cancelled = true;
    };
  }, [email]);

  const isSuccess = status === "success";
  const isError = status === "error";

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
            isError
              ? "bg-red-50 text-red-600"
              : isSuccess
                ? "bg-emerald-50 text-emerald-600"
                : "bg-blue-50 text-blue-700"
          }`}
        >
          {status === "loading" ? "⏳" : isSuccess ? "✓" : "!"}
        </div>

        <h1
          id="unsubscribe-title"
          className="mb-6 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl"
        >
          {status === "loading"
            ? "Unsubscribing..."
            : isSuccess
              ? "You're unsubscribed"
              : "Unable to unsubscribe"}
        </h1>

        <p className="text-justify text-base leading-8 text-slate-600 sm:text-lg">
          {status === "loading"
            ? "Please wait while we process your request."
            : message}
        </p>

        {status !== "loading" && (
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
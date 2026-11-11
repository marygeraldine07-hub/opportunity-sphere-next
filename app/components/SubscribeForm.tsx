
"use client";

import { useId, useState, type FormEvent } from "react";

import {
  FunctionsFetchError,
  FunctionsHttpError,
  FunctionsRelayError,
} from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

const SUBSCRIBED_KEY = "opportunitySphereSubscribed";
const SUBSCRIBED_EVENT = "opportunitySphereSubscribed";

type MessageType = "success" | "error" | "info";

type SubscribeFormProps = {
  variant?: "default" | "compact";
};

function isValidEmail(email: string): boolean {
  const value = email.trim();

  if (!value || value.length > 254 || value.includes("..")) {
    return false;
  }

  const parts = value.split("@");

  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domain] = parts;

  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".")
  ) {
    return false;
  }

  const emailPattern =
    /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

  if (!emailPattern.test(value)) {
    return false;
  }

  const domainLabels = domain.split(".");

  if (
    domainLabels.some(
      (label) =>
        !label ||
        label.startsWith("-") ||
        label.endsWith("-")
    )
  ) {
    return false;
  }

  const topLevelDomain = domainLabels[domainLabels.length - 1];

  return /^[a-zA-Z]{2,}$/.test(topLevelDomain);
}

function markAsSubscribed(closePopup: boolean) {
  window.localStorage.setItem(SUBSCRIBED_KEY, "true");

  // Keep the popup open so the confirmation message is visible.
  // Other subscription forms can still close an open popup.
  if (closePopup) {
    window.dispatchEvent(new Event(SUBSCRIBED_EVENT));
  }
}

export default function SubscribeForm({
  variant = "default",
}: SubscribeFormProps) {
  const compact = variant === "compact";
  const formId = useId();

  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState<MessageType>("info");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (honeypot.trim()) {
      setEmail("");
      setHoneypot("");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { data: functionData, error: functionError } =
        await supabase.functions.invoke("subscribe", {
          body: {
            email: cleanEmail,
            website: honeypot,
          },
        });

      if (functionError) {
        if (functionError instanceof FunctionsHttpError) {
          let serverMessage = "";

          try {
            const responseBody = await functionError.context.json();

            if (typeof responseBody?.message === "string") {
              serverMessage = responseBody.message;
            } else if (typeof responseBody?.error === "string") {
              serverMessage = responseBody.error;
            }
          } catch {
            // The server may not return a readable JSON response.
          }

          throw new Error(
            serverMessage ||
              "The subscription request could not be completed. Please try again."
          );
        }

        if (functionError instanceof FunctionsRelayError) {
          throw new Error(
            "The subscription service could not process your request. Please try again shortly."
          );
        }

        if (functionError instanceof FunctionsFetchError) {
          throw new Error(
            "Unable to connect to the subscription service. Check your internet connection and try again."
          );
        }

        throw new Error(
          "Something went wrong while subscribing. Please try again."
        );
      }

      if (functionData?.success === false) {
        throw new Error(
          typeof functionData.message === "string"
            ? functionData.message
            : "Your subscription could not be completed. Please try again."
        );
      }

      if (functionData?.alreadySubscribed === true) {
        setMessage(
          "This email is already registered. If you haven't confirmed your subscription yet, please check your inbox and spam folder for the confirmation email."
        );

        setMessageType("info");
        setEmail("");
        markAsSubscribed(!compact);
        return;
      }

      setMessage(
        "Almost there! Please check your email inbox and click the confirmation link to complete your subscription. If you don't see the email, check your spam or junk folder."
      );

      setMessageType("success");
      setEmail("");

      markAsSubscribed(!compact);
    } catch (error: unknown) {
      setMessage(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
      setHoneypot("");
    }
  }

  const messageStyles: Record<MessageType, string> = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    error: "border-red-200 bg-red-50 text-red-700",
    info: "border-blue-200 bg-blue-50 text-blue-800",
  };

  return (
    <section
      aria-labelledby={`${formId}-heading`}
      className={compact ? "w-full" : "w-full px-4 py-6 sm:px-6"}
    >
      <div
        className={
          compact
            ? "w-full rounded-xl border border-gray-200 bg-white p-0"
            : "mx-auto max-w-5xl overflow-hidden rounded-2xl bg-slate-950 px-6 py-10 shadow-xl sm:px-10 sm:py-12"
        }
      >
        <div className={compact ? "w-full" : "mx-auto max-w-3xl text-center"}>
          <p
            className={
              compact
                ? "mb-2 text-xs font-bold uppercase tracking-wider text-blue-700"
                : "mb-3 text-sm font-bold uppercase tracking-[0.2em] text-emerald-400"
            }
          >
            {compact ? "Stay updated" : "Stay Updated"}
          </p>

          <h2
            id={`${formId}-heading`}
            className={
              compact
                ? "text-lg font-bold leading-snug text-gray-900"
                : "text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            }
          >
            {compact
              ? "Get new opportunities"
              : "Never miss an opportunity."}
          </h2>

          <p
            className={
              compact
                ? "mt-2 text-sm leading-6 text-gray-600"
                : "mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg"
            }
          >
            {compact
              ? "Scholarships, jobs, grants and fellowships delivered to your inbox."
              : "Get updates on scholarships, jobs, internships, grants, fellowships, conferences, and other opportunities delivered straight to your inbox."}
          </p>

          <form
            onSubmit={handleSubmit}
            className={compact ? "mt-5 w-full" : "mx-auto mt-8 max-w-2xl"}
          >
            {/* Hidden spam-prevention field */}
            <div
              aria-hidden="true"
              className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
            >
              <label htmlFor={`${formId}-website`}>
                Leave this field empty
              </label>

              <input
                id={`${formId}-website`}
                type="text"
                name="website"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <label
              htmlFor={`${formId}-email`}
              className="sr-only"
            >
              Your email address
            </label>

            <div
              className={
                compact
                  ? "flex flex-col gap-3"
                  : "flex flex-col gap-3 sm:flex-row"
              }
            >
              <input
                id={`${formId}-email`}
                type="email"
                name="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);

                  if (message) {
                    setMessage("");
                  }
                }}
                placeholder="Enter your email address"
                autoComplete="email"
                maxLength={254}
                required
                disabled={loading}
                className={
                  compact
                    ? "min-w-0 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    : "min-w-0 flex-1 rounded-xl border border-slate-600 bg-white px-5 py-4 text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                }
              />

              <button
                type="submit"
                disabled={loading}
                className={
                  compact
                    ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    : "inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 py-4 font-bold text-white transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                }
              >
                {loading ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                    Subscribing...
                  </>
                ) : (
                  "Subscribe"
                )}
              </button>
            </div>

            {message && (
              <p
                role="status"
                aria-live="polite"
                className={`mt-3 rounded-lg border px-3 ${
                  compact
                    ? "py-2 text-xs leading-5"
                    : "py-3 text-sm leading-6"
                } ${messageStyles[messageType]}`}
              >
                {message}
              </p>
            )}

            <p
              className={
                compact
                  ? "mt-3 text-xs leading-5 text-gray-500"
                  : "mt-5 text-sm text-slate-400"
              }
            >
              No spam. Just useful opportunities. You can unsubscribe
              at any time.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

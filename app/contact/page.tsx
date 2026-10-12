"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type FormData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const initialFormData: FormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [honeypot, setHoneypot] = useState("");

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sending) return;

    setErrorMessage("");

    // Silently reject submissions that fill in the hidden spam-trap field.
    if (honeypot.trim() !== "") {
      setSubmitted(true);
      setFormData(initialFormData);
      setHoneypot("");
      return;
    }

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim().toLowerCase();
    const cleanSubject = formData.subject.trim();
    const cleanMessage = formData.message.trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      setErrorMessage("Please complete all fields before sending your message.");
      return;
    }

    if (cleanName.length > 120) {
      setErrorMessage("Please keep your name within 120 characters.");
      return;
    }

    if (cleanEmail.length > 254) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (cleanSubject.length > 200) {
      setErrorMessage("Please keep your subject within 200 characters.");
      return;
    }

    if (cleanMessage.length > 10000) {
      setErrorMessage("Your message is too long. Please keep it under 10,000 characters.");
      return;
    }

    setSending(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "send-contact-message",
        {
          body: {
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage,
            website: honeypot,
          },
        }
      );

      if (error) {
        let actualError = error.message || "Unable to send your message.";

        try {
          if (
            error.context &&
            typeof error.context.json === "function"
          ) {
            const errorBody = await error.context.json();

            actualError =
              errorBody?.error ||
              errorBody?.message ||
              actualError;
          }
        } catch {
          // Retain the original error if its response is not readable.
        }

        throw new Error(actualError);
      }

      if (!data || data.success !== true) {
        throw new Error(
          data?.error ||
            data?.message ||
            "We could not confirm that your message was sent. Please try again."
        );
      }

      setSubmitted(true);
      setFormData(initialFormData);
      setHoneypot("");
    } catch (error: unknown) {
      console.error("Contact form submission failed.");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Sorry, we couldn't send your message. Please try again later."
      );
    } finally {
      setSending(false);
    }
  }

  function resetForm() {
    setSubmitted(false);
    setErrorMessage("");
    setFormData(initialFormData);
    setHoneypot("");
  }

  return (
    <main className="flex-1 bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-blue-200">
            GET IN TOUCH
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            We&apos;d love to{" "}
            <span className="text-blue-300">hear from you.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Have a question, suggestion, or feedback about Opportunity
            Sphere? Contact us using the form below.
          </p>
        </div>
      </section>

      {/* Contact content */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* Contact information */}
          <aside>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
              Contact Opportunity Sphere
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
              How can we help?
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Whether you have a question about the website, want to suggest
              an improvement, or have noticed an issue with a published
              opportunity, your feedback can help us improve the platform.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl"
                >
                  ✉️
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-950">
                    Email us
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    For general questions and enquiries.
                  </p>

                  <a
                    href="mailto:contact@opportunitysphere.com"
                    className="mt-2 inline-block break-all font-medium text-blue-700 hover:text-blue-900"
                  >
                    contact@opportunitysphere.com
                  </a>
                </div>
              </div>

              <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl"
                >
                  💡
                </div>

                <div>
                  <h3 className="font-semibold text-slate-950">
                    Suggestions and feedback
                  </h3>

                  <p className="mt-1 text-sm leading-7 text-slate-600">
                    Tell us about features, improvements, or information
                    that could make the website more useful.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl"
                >
                  🔎
                </div>

                <div>
                  <h3 className="font-semibold text-slate-950">
                    Report an opportunity issue
                  </h3>

                  <p className="mt-1 text-sm leading-7 text-slate-600">
                    If a listing appears outdated or contains incorrect
                    information, tell us which opportunity needs review.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-5">
              <h3 className="font-semibold text-slate-950">
                Questions about an application?
              </h3>

              <p className="mt-2 text-sm leading-7 text-slate-700">
                Opportunity providers make their own application decisions.
                For official eligibility rules, application status, or
                programme-specific questions, contact the organisation
                offering the opportunity.
              </p>
            </div>

            {/* Social links */}
            <div className="mt-9">
              <h3 className="font-semibold text-slate-950">
                Connect with us
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Follow Opportunity Sphere on our social channels.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href="https://www.linkedin.com/company/opportunity-sphere01/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Opportunity Sphere on LinkedIn"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  LinkedIn ↗
                </a>

                <a
                  href="https://www.facebook.com/OpportunitySphere001"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Opportunity Sphere on Facebook"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  Facebook ↗
                </a>

                <a
                  href="https://x.com/opportunisphere?s=11"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Opportunity Sphere on X"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                >
                  X ↗
                </a>
              </div>
            </div>
          </aside>

          {/* Contact form */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="py-8 text-center sm:py-12"
              >
                <div
                  aria-hidden="true"
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl font-bold text-emerald-700"
                >
                  ✓
                </div>

                <h2 className="mt-6 text-2xl font-bold text-slate-950">
                  Thank you for contacting us
                </h2>

                <p className="mx-auto mt-4 max-w-md leading-7 text-slate-600">
                  Your message has been submitted successfully. Thank you
                  for helping us improve Opportunity Sphere.
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-7 inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <h2 className="text-2xl font-bold text-slate-950">
                    Send us a message
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Complete the form below. Fields marked with an
                    asterisk (*) are required.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                  {/* Honeypot: hidden from normal visitors and assistive technology */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                  >
                    <label htmlFor="contact-website">
                      Leave this field empty
                    </label>

                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      value={honeypot}
                      onChange={(event) => setHoneypot(event.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-2 block text-sm font-semibold text-slate-800"
                      >
                        Full name <span className="text-red-600">*</span>
                      </label>

                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        autoComplete="name"
                        maxLength={120}
                        required
                        disabled={sending}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-2 block text-sm font-semibold text-slate-800"
                      >
                        Email address <span className="text-red-600">*</span>
                      </label>

                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        autoComplete="email"
                        maxLength={254}
                        required
                        disabled={sending}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-2 block text-sm font-semibold text-slate-800"
                      >
                        Subject <span className="text-red-600">*</span>
                      </label>

                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="What would you like to discuss?"
                        maxLength={200}
                        required
                        disabled={sending}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-2 block text-sm font-semibold text-slate-800"
                      >
                        Your message <span className="text-red-600">*</span>
                      </label>

                      <textarea
                        id="contact-message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us how we can help..."
                        rows={6}
                        maxLength={10000}
                        required
                        disabled={sending}
                        className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />

                      <p className="mt-2 text-right text-xs text-slate-500">
                        {formData.message.length.toLocaleString()} / 10,000 characters
                      </p>
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
                    >
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-700 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                        />
                        Sending message...
                      </>
                    ) : (
                      <>
                        Send Message
                        <span aria-hidden="true" className="ml-2">
                          →
                        </span>
                      </>
                    )}
                  </button>

                  <p className="mt-4 text-xs leading-6 text-slate-500">
                    Please do not include passwords, financial account
                    details, or other sensitive information in your message.
                    See our{" "}
                    <Link
                      href="/privacy-policy"
                      className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                    >
                      Privacy Policy
                    </Link>{" "}
                    to learn how contact information is handled.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
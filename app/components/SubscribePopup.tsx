
"use client";

import { useEffect, useState } from "react";
import SubscribeForm from "@/app/components/SubscribeForm";

const SUBSCRIBED_KEY = "opportunitySphereSubscribed";
const DISMISSED_KEY = "opportunitySpherePopupDismissedUntil";
const SUBSCRIBED_EVENT = "opportunitySphereSubscribed";

const POPUP_DELAY = 10 * 1000;
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000;

export default function SubscribePopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(SUBSCRIBED_KEY) === "true") return;

    const dismissedUntil = Number(
      localStorage.getItem(DISMISSED_KEY) || "0"
    );

    if (dismissedUntil > Date.now()) return;

    const timer = window.setTimeout(() => {
      if (localStorage.getItem(SUBSCRIBED_KEY) === "true") return;

      const dismissed = Number(
        localStorage.getItem(DISMISSED_KEY) || "0"
      );

      if (dismissed > Date.now()) return;

      setIsOpen(true);
    }, POPUP_DELAY);

    return () => window.clearTimeout(timer);
  }, []);

  // Close the popup immediately after successful subscription.
  useEffect(() => {
    function handleSubscribed() {
      setIsOpen(false);
    }

    window.addEventListener(SUBSCRIBED_EVENT, handleSubscribed);

    return () => {
      window.removeEventListener(
        SUBSCRIBED_EVENT,
        handleSubscribed
      );
    };
  }, []);

  function closePopup() {
    localStorage.setItem(
      DISMISSED_KEY,
      String(Date.now() + DISMISS_DURATION)
    );

    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePopup();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscribe-popup-title"
        className="relative my-auto w-full max-w-xl rounded-3xl border border-slate-700 bg-white p-6 shadow-2xl sm:p-9"
      >
        <button
          type="button"
          onClick={closePopup}
          aria-label="Close popup"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-700 hover:bg-slate-200"
        >
          &times;
        </button>

        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-3xl">
            ✉️
          </div>

          <p className="mt-4 text-sm font-bold uppercase tracking-widest text-emerald-700">
            Stay informed
          </p>

          <h2
            id="subscribe-popup-title"
            className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl"
          >
            Never miss an opportunity!
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            Get updates on scholarships, jobs, grants, internships,
            fellowships and other opportunities delivered to your inbox.
          </p>
        </div>

        <div className="mt-6">
          <SubscribeForm />
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          You can unsubscribe at any time.
        </p>

        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={closePopup}
            className="text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}

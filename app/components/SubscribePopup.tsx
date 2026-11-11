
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

  // Close immediately after successful subscription.
  useEffect(() => {
    function handleSubscribed() {
      setIsOpen(false);
    }

    window.addEventListener(SUBSCRIBED_EVENT, handleSubscribed);

    return () => {
      window.removeEventListener(SUBSCRIBED_EVENT, handleSubscribed);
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
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-slate-950/75 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePopup();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscribe-popup-title"
        className="relative w-full max-w-md max-h-[calc(100dvh-1.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-2xl sm:px-6 sm:py-6"
      >
        <button
          type="button"
          onClick={closePopup}
          aria-label="Close popup"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-700 transition hover:bg-slate-200"
        >
          &times;
        </button>

        <div className="pt-2">
          <SubscribeForm variant="compact" />
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={closePopup}
            className="text-sm font-medium text-slate-500 underline underline-offset-4 transition hover:text-slate-900"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}

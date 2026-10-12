"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function SubscriptionConfirmedContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");

  let title = "Subscription confirmed!";
  let message = "Thank you for subscribing to Opportunity Sphere. You will receive updates about new opportunities.";

  if (status === "already_subscribed") {
    title = "You're already subscribed!";
    message = "This email address is already on our mailing list. You don't need to subscribe again.";
  } else if (status === "unsubscribed") {
    title = "Subscription cancelled";
    message = "You have been unsubscribed from Opportunity Sphere email updates.";
  } else if (status === "error") {
    title = "Something went wrong";
    message = "We could not confirm your subscription. Please try again or contact us for assistance.";
  }

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="mb-4 text-3xl font-bold">{title}</h1>
      <p className="mb-8 text-base leading-7">{message}</p>
      <a
        href="/"
        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
      >
        Return to homepage
      </a>
    </main>
  );
}

export default function SubscriptionConfirmed() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-6 py-16">
          <p>Loading subscription status...</p>
        </main>
      }
    >
      <SubscriptionConfirmedContent />
    </Suspense>
  );
}
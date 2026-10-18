
"use client";

import Script from "next/script";

declare global {
  interface Window {
    AdProvider?: Array<{
      serve: Record<string, never>;
    }>;
  }
}

export default function ExoClickBanner() {
  return (
    <section
      aria-label="Advertisement"
      className="my-8 w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-3 sm:p-5"
    >
      <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
        Advertisement
      </p>

      <div className="flex min-h-[100px] w-full min-w-0 items-center justify-center overflow-hidden">
        <ins
          className="eas6a97888e2"
          data-zoneid="6058938"
        />
      </div>

      <Script
        src="https://a.magsrv.com/ad-provider.js"
        strategy="afterInteractive"
        onReady={() => {
          window.AdProvider = window.AdProvider || [];
          window.AdProvider.push({ serve: {} });
        }}
      />
    </section>
  );
}

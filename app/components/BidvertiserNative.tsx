
"use client";

import { useEffect, useRef } from "react";

const WIDGET_ID = "ntv_2107353";
const PUBLISHER_ID = 2107353;
const SCRIPT_URL =
  "https://cdn.hyperpromote.com/bidvertiser/tags/active/bdvws.js";

export default function BidvertiserNative() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    // Give this widget instance a unique ID for Bidvertiser.
    const callback = Date.now();
    const uniqueId = `${WIDGET_ID}${callback}`;

    container.id = uniqueId;

    const params: Record<string, string | number> = {
      bvwidgetid: uniqueId,
      bvlinksownid: PUBLISHER_ID,
      rows: 1,
      cols: 1,
      textpos: "below",
      imagewidth: 150,
      mobilecols: 1,
      cb: callback,
    };

    const query = Object.entries(params)
      .map(
        ([key, value]) =>
          `${key}=${encodeURIComponent(String(value))}`
      )
      .join("&");

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = `${SCRIPT_URL}?${query}`;

    container.appendChild(script);

    return () => {
      script.remove();
      container.replaceChildren();
    };
  }, []);

  return (
    <section
      aria-label="Sponsored content"
      className="my-6 w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-4 sm:my-8 sm:p-5"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Sponsored
      </p>

      <div
        ref={containerRef}
        id={WIDGET_ID}
        className="min-h-[100px] w-full min-w-0"
      />
    </section>
  );
}

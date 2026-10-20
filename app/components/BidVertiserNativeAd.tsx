"use client";

import { useEffect, useRef } from "react";

export default function BidVertiserNativeAd() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || container.dataset.loaded === "true") {
      return;
    }

    const params = {
      bvwidgetid: "ntv_2107353",
      bvlinksownid: 2107353,
      rows: 1,
      cols: 1,
      textpos: "below",
      imagewidth: 350,
      mobilecols: 1,
      cb: new Date().getTime(),
    };

    params.bvwidgetid = "ntv_2107353" + params.cb;

    container.id = params.bvwidgetid;
    container.dataset.loaded = "true";

    const qs = Object.keys(params)
      .map(
        (key) =>
          `${key}=${encodeURIComponent(
            String(params[key as keyof typeof params])
          )}`
      )
      .join("&");

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;

    const protocol =
      document.location.protocol === "https:" ? "https" : "http";

    script.src =
      protocol +
      "://cdn.hyperpromote.com/bidvertiser/tags/active/bdvws.js?" +
      qs;

    container.appendChild(script);

    return () => {
      script.remove();
      container.replaceChildren();
      container.id = "ntv_2107353";
      delete container.dataset.loaded;
    };
  }, []);

  return (
    <section
      className="my-2 w-full overflow-hidden"
      aria-label="Advertisement"
    >
      <p className="mb-1 text-center text-[10px] text-slate-400">
        Advertisement
      </p>

      <div
        ref={containerRef}
        id="ntv_2107353"
        className="mx-auto w-full overflow-hidden text-center"
      />
    </section>
  );
}
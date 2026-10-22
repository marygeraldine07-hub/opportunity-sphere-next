
"use client";

import { useEffect, useRef } from "react";

type AdsterraBannerProps = {
  adKey: string;
  width: number;
  height: number;
};

function AdsterraBanner({
  adKey,
  width,
  height,
}: AdsterraBannerProps) {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;

    if (!slot) return;

    // Clear any previous instance before initializing this placement.
    slot.replaceChildren();

    // Adsterra's banner script reads this global configuration.
    window.atOptions = {
      key: adKey,
      format: "iframe",
      height,
      width,
      params: {},
    };

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://bauval.org/22/${adKey}`;

    slot.appendChild(script);

    return () => {
      script.remove();
      slot.replaceChildren();
    };
  }, [adKey, height, width]);

  return (
    <div className="my-5 flex w-full justify-center overflow-hidden">
      <div
        ref={slotRef}
        className="flex max-w-full justify-center overflow-hidden"
        style={{
          width: `min(${width}px, 100%)`,
          minHeight: height,
        }}
      />
    </div>
  );
}

export function AdsterraBanner320x50() {
  return (
    <AdsterraBanner
      adKey="b6a28e6d5b680672ddd8e68360ce86b0"
      width={320}
      height={50}
    />
  );
}

export function AdsterraBanner728x90() {
  return (
    <AdsterraBanner
      adKey="7850832c97427c3dcbda7c91a0e37efb"
      width={728}
      height={90}
    />
  );
}

export function AdsterraBanner300x250() {
  return (
    <AdsterraBanner
      adKey="2f5dbc2e2f02843f7168aea8c7fc3612"
      width={300}
      height={250}
    />
  );
}

export function AdsterraNativeAd() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;

    if (!slot || slot.dataset.loaded === "true") return;

    slot.dataset.loaded = "true";

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src =
      "https://bauval.org/21/ab811a7d5016db8ecb81fd00af4d016a";

    slot.appendChild(script);

    return () => {
      script.remove();
      slot.replaceChildren();
      delete slot.dataset.loaded;
    };
  }, []);

  return (
    <div className="mx-auto my-6 w-full max-w-3xl px-3 sm:px-6">
      <div ref={slotRef} className="w-full" />
    </div>
  );
}

declare global {
  interface Window {
    atOptions?: {
      key: string;
      format: string;
      height: number;
      width: number;
      params: Record<string, never>;
    };
  }
}

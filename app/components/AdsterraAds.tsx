
"use client";

import { useEffect, useRef } from "react";

type BannerConfig = {
  key: string;
  width: number;
  height: number;
};

const BANNERS = {
  banner320x50: {
    key: "b6a28e6d5b680672ddd8e68360ce86b0",
    width: 320,
    height: 50,
  },
  banner728x90: {
    key: "7850832c97427c3dcbda7c91a0e37efb",
    width: 728,
    height: 90,
  },
  banner300x250: {
    key: "2f5dbc2e2f02843f7168aea8c7fc3612",
    width: 300,
    height: 250,
  },
} satisfies Record<string, BannerConfig>;

const NATIVE_KEY = "ab811a7d5016db8ecb81fd00af4d016a";

// The banner scripts share window.atOptions, so load placements in sequence.
let adScriptQueue: Promise<void> = Promise.resolve();

function enqueueAdScript(task: () => Promise<void>) {
  adScriptQueue = adScriptQueue.then(task, task);
  return adScriptQueue;
}

function AdsterraBanner({ config }: { config: BannerConfig }) {
  const slotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    let cancelled = false;
    let script: HTMLScriptElement | null = null;

    void enqueueAdScript(
      () =>
        new Promise<void>((resolve) => {
          if (cancelled || !slot.isConnected) {
            resolve();
            return;
          }

          if (slot.dataset.adLoaded === "true") {
            resolve();
            return;
          }

          slot.dataset.adLoaded = "true";

          window.atOptions = {
            key: config.key,
            format: "iframe",
            height: config.height,
            width: config.width,
            params: {},
          };

          script = document.createElement("script");
          script.type = "text/javascript";
          script.async = false;
          script.src = `https://bauval.org/22/${config.key}`;

          let finished = false;

          const finish = () => {
            if (finished) return;
            finished = true;
            resolve();
          };

          script.onload = finish;

          script.onerror = () => {
            console.error(
              "Adsterra banner failed to load:",
              config.key
            );
            finish();
          };

          slot.appendChild(script);
        })
    );

    return () => {
      cancelled = true;

      if (script) {
        script.onload = null;
        script.onerror = null;
        script.remove();
      }

      slot.replaceChildren();
      delete slot.dataset.adLoaded;
    };
  }, [config.key, config.width, config.height]);

  return (
    <div
      className="my-5 flex w-full min-w-0 justify-center overflow-hidden"
      aria-label="Advertisement"
    >
      <div
        ref={slotRef}
        className="flex min-w-0 max-w-full items-center justify-center overflow-hidden"
        style={{
          width: `min(${config.width}px, 100%)`,
          minHeight: config.height,
        }}
      />
    </div>
  );
}

export function AdsterraBanner320x50() {
  return <AdsterraBanner config={BANNERS.banner320x50} />;
}

export function AdsterraBanner728x90() {
  return <AdsterraBanner config={BANNERS.banner728x90} />;
}

export function AdsterraBanner300x250() {
  return <AdsterraBanner config={BANNERS.banner300x250} />;
}

export function AdsterraNativeAd() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let script: HTMLScriptElement | null = null;

    void enqueueAdScript(
      () =>
        new Promise<void>((resolve) => {
          if (cancelled || !container.isConnected) {
            resolve();
            return;
          }

          if (container.dataset.adLoaded === "true") {
            resolve();
            return;
          }

          container.dataset.adLoaded = "true";

          script = document.createElement("script");
          script.async = true;
          script.setAttribute("data-cfasync", "false");
          script.src = `https://bauval.org/21/${NATIVE_KEY}`;

          let finished = false;

          const finish = () => {
            if (finished) return;
            finished = true;
            resolve();
          };

          script.onload = finish;

          script.onerror = () => {
            console.error("Adsterra native ad failed to load.");
            finish();
          };

          container.appendChild(script);
        })
    );

    return () => {
      cancelled = true;

      if (script) {
        script.onload = null;
        script.onerror = null;
        script.remove();
      }

      container.replaceChildren();
      delete container.dataset.adLoaded;
    };
  }, []);

  return (
    <div
      className="mx-auto my-6 w-full min-w-0 max-w-3xl overflow-hidden"
      aria-label="Advertisement"
    >
      <div
        id={`container-${NATIVE_KEY}`}
        ref={containerRef}
        className="min-h-0 w-full min-w-0"
      />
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

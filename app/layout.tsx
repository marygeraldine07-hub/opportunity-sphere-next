import type { Metadata } from "next";
import { Suspense } from "react";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.opportunitysphere.com"),

  title: "Opportunity Sphere | Scholarships, Jobs, Grants & More",

  description:
    "Discover scholarships, jobs, internships, grants, fellowships, conferences, and research opportunities. Explore local and international opportunities for your academic and professional growth.",

  alternates: {
    canonical: "/",
  },

  verification: {
    other: {
      "6a97888e-site-verification":
        "0852cdf14c61823e92f3fc189b519bd0",
    },
  },

  openGraph: {
    title: "Opportunity Sphere | Scholarships, Jobs, Grants & More",
    description:
      "Explore scholarships, jobs, grants, fellowships, internships, and research opportunities on Opportunity Sphere.",
    url: "https://www.opportunitysphere.com/",
    siteName: "Opportunity Sphere",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* EZMob Site Validation Code */}
        <script
          id="ezmob-validation"
          dangerouslySetInnerHTML={{
            __html:
              "/* EZMob Site Validation Code: EZM8FHRCFLJIGGYW1H9 */",
          }}
        />

        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9164644428450345"
          crossOrigin="anonymous"
        />
      </head>

      <body className="flex min-h-screen flex-col">
        {/* Load the standard Adcash library once */}
        <Script
          id="adcash-library"
          src="https://acscdn.com/script/aclib.js"
          strategy="beforeInteractive"
        />

        {/* Initialize Adcash formats when the library is ready */}
        <Script
          id="adcash-ad-formats"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                var initialized = false;
                var attempts = 0;
                var maxAttempts = 40;

                function initializeAds() {
                  if (initialized) return;

                  if (!window.aclib) {
                    attempts++;

                    if (attempts < maxAttempts) {
                      setTimeout(initializeAds, 500);
                    }

                    return;
                  }

                  var hasBanner =
                    typeof window.aclib.runBanner === "function";

                  var hasVideoSlider =
                    typeof window.aclib.runVideoSlider === "function";

                  var hasInPagePush =
                    typeof window.aclib.runInPagePush === "function";

                  if (
                    !hasBanner ||
                    !hasVideoSlider ||
                    !hasInPagePush
                  ) {
                    attempts++;

                    if (attempts < maxAttempts) {
                      setTimeout(initializeAds, 500);
                    } else {
                      console.error(
                        "Adcash: one or more ad format functions are unavailable.",
                        {
                          banner: hasBanner,
                          videoSlider: hasVideoSlider,
                          inPagePush: hasInPagePush
                        }
                      );
                    }

                    return;
                  }

                  initialized = true;

                  try {
                    window.aclib.runBanner({
                      zoneId: "12354378"
                    });
                  } catch (error) {
                    console.error(
                      "Adcash Display Banner failed to initialize:",
                      error
                    );
                  }

                  try {
                    window.aclib.runVideoSlider({
                      zoneId: "12354374"
                    });
                  } catch (error) {
                    console.error(
                      "Adcash Video Slider failed to initialize:",
                      error
                    );
                  }

                  try {
                    window.aclib.runInPagePush({
                      zoneId: "12354406",
                      maxAds: 2
                    });
                  } catch (error) {
                    console.error(
                      "Adcash In-Page Push failed to initialize:",
                      error
                    );
                  }
                }

                initializeAds();
              })();
            `,
          }}
        />

        <Suspense
          fallback={<div className="min-h-16" aria-hidden="true" />}
        >
          <SiteHeader />
        </Suspense>

        {/* EZMob Banner - Placement #422095 */}
        <div className="flex w-full justify-center overflow-hidden py-3">
          <div
            id="ezmob-banner-422095"
            className="flex h-[250px] w-[300px] max-w-full items-center justify-center overflow-hidden"
          >
            <Script
              id="ezmob-banner-script"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  (function () {
                    var container = document.getElementById("ezmob-banner-422095");
                    if (!container || container.dataset.ezmobLoaded === "true") return;
                    container.dataset.ezmobLoaded = "true";

                    function __jscp() {
                      var b = 0;
                      var a = window;
                      while (a != a.parent) {
                        ++b;
                        a = a.parent;
                      }

                      var pu = window.parent == window
                        ? document.URL
                        : document.referrer;

                      if (pu) {
                        var c = pu.indexOf("://");
                        if (c >= 0) pu = pu.substring(c + 3);
                        c = pu.indexOf("/");
                        if (c >= 0) pu = pu.substring(0, c);
                      }

                      var data = {
                        pu: pu,
                        "if": b,
                        rn: Math.floor(99999999 * Math.random()) + 1
                      };

                      var parts = [];
                      for (var key in data) {
                        parts.push(key + "=" + encodeURIComponent(data[key]));
                      }

                      return encodeURIComponent(parts.join("&"));
                    }

                    var frame = document.createElement("iframe");
                    frame.title = "Advertisement";
                    frame.width = "300";
                    frame.height = "250";
                    frame.style.border = "0";
                    frame.style.display = "block";
                    frame.setAttribute("scrolling", "no");
                    frame.setAttribute("loading", "lazy");
                    frame.referrerPolicy = "strict-origin-when-cross-origin";

                    container.appendChild(frame);

                    var frameDoc = frame.contentDocument;
                    if (!frameDoc) return;

                    frameDoc.open();
                    frameDoc.write(
                      '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;">' +
                      '<scr' + 'ipt type="text/javascript" src="//cpm.ezmob.com/tag?zone_id=422095&size=300x250&subid=&j=' +
                      __jscp() + '"><\\/scr' + 'ipt>' +
                      '</body></html>'
                    );
                    frameDoc.close();
                  })();
                `,
              }}
            />
          </div>
        </div>

        <div className="flex-1">{children}</div>

        <SiteFooter />

        {/* Google Analytics */}
        <GoogleAnalytics gaId="G-FMEF97H7VQ" />

        {/* Vercel Web Analytics */}
        <Analytics />
      </body>
    </html>
  );
}

declare global {
  interface Window {
    aclib?: {
      runVideoSlider?: (options: { zoneId: string }) => void;
      runBanner?: (options: { zoneId: string }) => void;
      runInPagePush?: (options: {
        zoneId: string;
        maxAds?: number;
      }) => void;
    };
  }
}
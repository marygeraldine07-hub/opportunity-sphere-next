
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
      "purpleads-verification": "cbbe6da1bce2ffa43f35a7a2",
      "admaven-placement": "BpjaEqdkG",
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
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9164644428450345"
          crossOrigin="anonymous"
        />

        {/* Adcash Autotag library */}
        <Script
          id="aclib"
          src="https://acscdn.com/script/aclib.js"
          strategy="beforeInteractive"
        />

        {/* Adcash Autotag zone */}
        <Script
          id="adcash-autotag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                function initAdcash() {
                  if (
                    window.aclib &&
                    typeof window.aclib.runAutoTag === "function"
                  ) {
                    window.aclib.runAutoTag({
                      zoneId: "dkjixpzrai"
                    });
                  }
                }

                if (window.aclib && window.aclib.runAutoTag) {
                  initAdcash();
                } else {
                  var script = document.getElementById("aclib");
                  if (script) {
                    script.addEventListener("load", initAdcash, {
                      once: true
                    });
                  }
                }
              })();
            `,
          }}
        />
      </head>

      <body className="flex min-h-screen flex-col">
        <Suspense
          fallback={<div className="min-h-16" aria-hidden="true" />}
        >
          <SiteHeader />
        </Suspense>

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

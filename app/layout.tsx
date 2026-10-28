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
      "393e2c9432dd5e127382af300a7a02ede711038c":
        "393e2c9432dd5e127382af300a7a02ede711038c",
    },
  },

  other: {
    monetag: "9eda057b59a67dff61559a38eedf1cae",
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
        {/* Monetag Push Notifications - Zone 12127594 */}
        <Script
          id="monetag-push-12127594"
          src="https://5gvci.com/act/files/tag.min.js?z=12127594"
          data-cfasync="false"
          strategy="afterInteractive"
        />

        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9164644428450345"
          crossOrigin="anonymous"
        />
      </head>

      <body className="flex min-h-screen flex-col">
        {/* Prizefamily Advertising Script 1 */}
        <Script
          id="prizefamily-advertising-1"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(wci){
var d = document,
    s = d.createElement('script'),
    l = d.currentScript || d.scripts[d.scripts.length - 1];
s.settings = wci || {};
s.src = "//prizefamily.com/buX.V/s/dbG/lc0/YmWtci/heem_9HuHZdUJlhkkPvTbcc1CNvjaAZ0pNJjHkotANmzwUh2QMlDLQv3cMSwx";
s.async = true;
s.referrerPolicy = "no-referrer-when-downgrade";
l.parentNode.insertBefore(s, l);
})({});`,
          }}
        />

        {/* Prizefamily Advertising Script 2 */}
        <Script
          id="prizefamily-advertising-2"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(iqbjy){
var d = document,
    s = d.createElement('script'),
    l = d.currentScript || d.scripts[d.scripts.length - 1];
s.settings = iqbjy || {};
s.src = "//prizefamily.com/bHX.VmsIdeG/l_0kYjW/cc/KeimL9tugZ/Uil/k/PJTNcG1XNsjYAV0zO/THc/tDNdz_Ul2-MkDqUkwDMcQB";
s.async = true;
s.referrerPolicy = "no-referrer-when-downgrade";
l.parentNode.insertBefore(s, l);
})({});`,
          }}
        />

        {/* Monetag Vignette Banner - Zone 12123267 */}
        <Script
          id="monetag-vignette-12123267"
          src="https://n6wxm.com/vignette.min.js"
          data-zone="12123267"
          strategy="afterInteractive"
        />

        {/* Monetag Additional Vignette Banner - Zone 12132570 */}
        <Script
          id="monetag-vignette-12132570"
          src="https://n6wxm.com/vignette.min.js"
          data-zone="12132570"
          strategy="afterInteractive"
        />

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
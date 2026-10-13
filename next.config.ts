
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },

  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async rewrites() {
    return [
      // Category listing pages
      {
        source: "/scholarship",
        destination: "/opportunities?category=Scholarship",
      },
      {
        source: "/grant",
        destination: "/opportunities?category=Grant",
      },
      {
        source: "/job",
        destination: "/opportunities?category=Job",
      },
      {
        source: "/internship",
        destination: "/opportunities?category=Internship",
      },
      {
        source: "/fellowship",
        destination: "/opportunities?category=Fellowship",
      },
      {
        source: "/conference",
        destination: "/opportunities?category=Conference",
      },
      {
        source: "/competition",
        destination: "/opportunities?category=Competition",
      },
      {
        source: "/course-training",
        destination:
          "/opportunities?category=Course%20%26%20Training",
      },
      {
        source: "/study-abroad",
        destination: "/opportunities?category=Study%20Abroad",
      },
      {
        source: "/phd-research",
        destination:
          "/opportunities?category=PhD%20%26%20Research",
      },

      // Category-specific opportunity detail pages
      {
        source: "/scholarship/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/grant/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/job/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/internship/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/fellowship/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/conference/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/competition/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/course-training/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/study-abroad/:id",
        destination: "/opportunity/:id",
      },
      {
        source: "/phd-research/:id",
        destination: "/opportunity/:id",
      },
    ];
  },
};

export default nextConfig;

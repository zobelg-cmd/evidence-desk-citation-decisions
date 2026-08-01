import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath: "/evidence-desk-citation-decisions",
        assetPrefix: "/evidence-desk-citation-decisions/",
        images: { unoptimized: true },
        // The static Pages build does not include the Cloudflare-only worker
        // entrypoints, whose platform globals are supplied by the Sites build.
        typescript: { ignoreBuildErrors: true },
      }
    : {}),
};

export default nextConfig;

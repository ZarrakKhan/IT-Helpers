import type { NextConfig } from "next";
import withBundleAnalyzerInit from "@next/bundle-analyzer";

// Baseline security headers. No Content-Security-Policy on purpose: it would
// need maintaining for Google Analytics and the /website-templates iframes.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// Run `ANALYZE=true npm run build` to inspect client/server bundle
// composition (opens an interactive treemap) when chasing unused-JS or
// bundle-size regressions.
const withBundleAnalyzer = withBundleAnalyzerInit({
  enabled: process.env.ANALYZE === "true",
});

export default withBundleAnalyzer(nextConfig);

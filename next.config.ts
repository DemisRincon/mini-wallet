import type { NextConfig } from "next";

/**
 * Security headers applied to every response. A Content-Security-Policy is not set
 * here yet: a strict CSP needs per-request nonces, which force dynamic rendering and
 * would defeat the static shell of Cache Components. It is revisited in Phase 10.
 */
const securityHeaders = [
  // Never render this app inside a frame (clickjacking on money actions).
  { key: "X-Frame-Options", value: "DENY" },
  // Do not let the browser guess content types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the origin to other sites, never full URLs.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The wallet does not need these device capabilities.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  // HTTPS only, for two years, including subdomains.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Compile-time checked hrefs for <Link> and router.push().
  typedRoutes: true,
  // Do not advertise the framework in every response.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

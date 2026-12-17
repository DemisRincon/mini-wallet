import type { NextConfig } from "next";

/**
 * Security headers applied to every response. The Content-Security-Policy is not here:
 * it carries a new nonce per request, so `proxy.ts` sets it (ADR-029, G1).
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

/**
 * Balance, movements and receipts are personal: no shared cache and no copy on disk.
 * Next already sends no-store on these dynamic pages; saying it here keeps it true if
 * a page ever becomes cacheable (ADR-037). E2E checks the header (home.spec.ts).
 */
const privatePage = [{ key: "Cache-Control", value: "private, no-store" }];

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
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/home", headers: privatePage },
      { source: "/transfer/:path*", headers: privatePage },
    ];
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

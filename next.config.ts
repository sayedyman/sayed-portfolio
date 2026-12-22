import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

// Security headers (audit 2026-12-03: site scored D on securityheaders.com,
// missing CSP / X-Frame-Options / Permissions-Policy, X-Powered-By exposed).
// CSP allow-list matches what the site actually loads:
// - Vercel Analytics + Speed Insights scripts and beacons (va.vercel-scripts.com, vitals.vercel-insights.com)
// - Supabase client calls from the contact form and admin inbox (*.supabase.co)
// - Sanity API for live-preview/client fetches (*.sanity.io); images come via next/image (self)
// 'unsafe-eval' is dev-only: `next dev` needs eval for webpack/React Refresh, and Next 16.5 reverts any devtool override.
// Production never evals, so its CSP drops it.
const isDev = process.env.NODE_ENV === 'development'
const scriptSrc = isDev
  ? "'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://bestportfolio.in"
  : "'self' 'unsafe-inline' https://va.vercel-scripts.com https://bestportfolio.in"
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.supabase.co https://*.sanity.io https://va.vercel-scripts.com https://vitals.vercel-insights.com https://bestportfolio.in; frame-ancestors 'none';`,
  },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
  // Reuse dynamic-route prefetches for 30s (default 0): the language
  // switch prefetches the other locale on hover, and the prefetched RSC
  // payload must still be fresh when he clicks, or the switch re-renders
  // from scratch (~1.4s). 30s of staleness is negligible for a portfolio.
  experimental: {
    staleTimes: {
      dynamic: 30,
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);

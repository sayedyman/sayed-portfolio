import type { NextConfig } from "next";

// Security headers (audit 2026-12-03: site scored D on securityheaders.com,
// missing CSP / X-Frame-Options / Permissions-Policy, X-Powered-By exposed).
// CSP allow-list matches what the site actually loads:
// - Vercel Analytics + Speed Insights scripts and beacons (va.vercel-scripts.com, vitals.vercel-insights.com)
// - Supabase client calls from the contact form and admin inbox (*.supabase.co)
// - Sanity API for live-preview/client fetches (*.sanity.io); images come via next/image (self)
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://*.supabase.co https://*.sanity.io https://va.vercel-scripts.com https://vitals.vercel-insights.com; frame-ancestors 'none';",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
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
};

export default nextConfig;

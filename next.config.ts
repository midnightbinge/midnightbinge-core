import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
  async redirects() {
    return [
      {
        source: '/range/fiesty-korean-crispo',
        destination: '/range/feisty-korean-crispo',
        permanent: true,
      },
      // Old flavour names, before the pack names were final.
      { source: '/range/thai-sweet-chilli', destination: '/range/thai-sweet-heat', permanent: true },
      { source: '/range/cheddar-cheese-comfort', destination: '/range/cheddar-cheezy-comfort', permanent: true },
      { source: '/range/tandoor-barbeque', destination: '/range/tandoori-barbeque', permanent: true },
      { source: '/range/truffle', destination: '/range', permanent: false },
      // Design drafts for the founders. Static files live in public/designs.
      {
        source: '/designs',
        destination: '/designs/index.html',
        permanent: false,
      },
      {
        source: '/design-:n(\\d+)',
        destination: '/designs/design-:n/index.html',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/designs/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' va.vercel-scripts.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' *.vercel-analytics.com;",
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

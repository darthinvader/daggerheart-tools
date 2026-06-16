import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';
const enableProductionSourceMaps =
  process.env.ANALYZE === 'true' || process.env.VERCEL_ENV === 'preview';

const nextConfig: NextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,

  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-tabs',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-popover',
      '@radix-ui/react-select',
      '@radix-ui/react-collapsible',
      'radix-ui',
      'vaul',
      'sonner',
    ],
  },

  distDir: '.next',

  // Enable gzip/brotli compression for all responses
  compress: true,

  // Image optimization (unoptimized since SPA routes are client-only)
  images: {
    unoptimized: true,
  },

  // Transpile ESM packages
  transpilePackages: [
    '@3d-dice/dice-box-threejs',
    'lucide-react',
    '@radix-ui/react-dialog',
    '@radix-ui/react-dropdown-menu',
    '@radix-ui/react-tabs',
    '@radix-ui/react-tooltip',
    '@radix-ui/react-popover',
    '@radix-ui/react-select',
    '@radix-ui/react-collapsible',
    'vaul',
    'sonner',
  ],

  // Environment variables exposed to client
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_DEV_AUTH_EMAIL: process.env.VITE_DEV_AUTH_EMAIL,
    NEXT_PUBLIC_DEV_AUTH_PASSWORD: process.env.VITE_DEV_AUTH_PASSWORD,
    NEXT_PUBLIC_DICE_BOX_ASSET_PATH:
      process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  trailingSlash: false,

  // Source maps for preview / bundle analysis only (smaller production payloads)
  productionBrowserSourceMaps: enableProductionSourceMaps,

  // In development, disable ALL caching so HMR and hot-reload work instantly.
  // In production, cache static assets for 1 year (they are fingerprinted).
  async headers() {
    if (isDev) {
      return [
        {
          source: '/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
            },
            {
              key: 'Pragma',
              value: 'no-cache',
            },
            {
              key: 'Expires',
              value: '0',
            },
          ],
        },
      ];
    }

    return [
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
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
        ],
      },
    ];
  },
};

export default nextConfig;

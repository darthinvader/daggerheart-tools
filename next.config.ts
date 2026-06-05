import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,

  output: 'standalone',
  distDir: '.next',

  // Enable gzip/brotli compression for all responses
  compress: true,

  // Image optimization (unoptimized since SPA is client-only, but needed for config)
  images: {
    unoptimized: true,
  },

  // Transpile ESM packages
  transpilePackages: [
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
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  trailingSlash: false,

  // Turbopack configuration
  turbopack: {},

  // Source maps for production (helps Lighthouse + debugging)
  productionBrowserSourceMaps: true,

  // Cache static assets for 1 year (fingerprinted by Next.js)
  async headers() {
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

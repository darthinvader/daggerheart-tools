import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '../src/index.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#171717',
};

export const metadata: Metadata = {
  title: {
    default: 'Daggerheart Tools',
    template: '%s | Daggerheart Tools',
  },
  description:
    'Fan-made companion app for the Daggerheart TTRPG by Darrington Press. Character builder, campaign management, GM battle tracker, and SRD references.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Daggerheart Tools',
    title: 'Daggerheart Tools',
    description:
      'Fan-made companion app for the Daggerheart TTRPG. Character builder, campaign management, GM tools.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: 'games',
};

const SUPABASE_DOMAIN = 'jgyulmanbyzltuuetoge.supabase.co';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <link rel="preconnect" href={`https://${SUPABASE_DOMAIN}`} />
        <link rel="dns-prefetch" href={`https://${SUPABASE_DOMAIN}`} />
      </head>
      <body
        className="bg-background min-h-svh font-sans antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

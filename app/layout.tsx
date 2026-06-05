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
    icon: '/vite.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Daggerheart Tools',
    title: 'Daggerheart Tools',
    description:
      'Fan-made companion app for the Daggerheart TTRPG. Character builder, campaign management, GM tools.',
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

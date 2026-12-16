import type { Metadata } from 'next';
import { Inter, Anton, Source_Serif_4, Playfair_Display } from 'next/font/google';
import './globals.css';
import { getSiteSettings } from '@/lib/site-config';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import NavigationProgress from '@/components/NavigationProgress';
import { Suspense } from 'react';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-anton',
  display: 'swap',
});

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display-serif',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  return {
    title: {
      default: `${settings.publicationName} — ${settings.tagline}`,
      template: `%s | ${settings.publicationName}`,
    },
    description: settings.tagline,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: './',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: settings.publicationName,
      title: `${settings.publicationName} — ${settings.tagline}`,
      description: settings.tagline,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${settings.publicationName} — ${settings.tagline}`,
      description: settings.tagline,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsMediaOrganization',
        '@id': `${baseUrl}/#organization`,
        name: settings.publicationName,
        url: baseUrl,
        description: settings.tagline,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: settings.publicationName,
        publisher: { '@id': `${baseUrl}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${anton.variable} ${sourceSerif.variable} ${playfairDisplay.variable}`}
    >
      <body
        suppressHydrationWarning
        className="antialiased min-h-screen font-sans bg-white text-neutral-900"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
        <PWAInstallPrompt />
      </body>
    </html>
  );
}

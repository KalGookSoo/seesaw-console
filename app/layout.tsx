import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { getAuthSession } from '@/actions/auth';
import { getSavedSite } from '@/actions/site';
import { Providers } from '@/providers';
import { GoogleTagManager } from '@next/third-parties/google';

import { Settings } from '@/types/settings';
import { Footer } from '@/components/navigation/footer';
import { Navbar } from '@/components/navigation/navbar';
import { ServiceWorkerRegistration } from '@/components/pwa/service-worker-registration';

import '@/styles/globals.css';

import type { TokenPayload } from '@/types/auth';
import { decodeJwtPayload } from '@/lib/auth';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin']
});

const baseUrl = Settings.metadataBase;

export const metadata: Metadata = {
  title: Settings.title,
  metadataBase: new URL(baseUrl),
  description: Settings.description,
  keywords: Settings.keywords,
  openGraph: {
    type: Settings.openGraph.type,
    url: baseUrl,
    title: Settings.openGraph.title,
    description: Settings.openGraph.description,
    siteName: Settings.openGraph.siteName,
    images: Settings.openGraph.images.map((image) => ({
      ...image,
      url: `${baseUrl}${image.url}`
    }))
  },
  twitter: {
    card: Settings.twitter.card,
    title: Settings.twitter.title,
    description: Settings.twitter.description,
    site: Settings.twitter.site,
    images: Settings.twitter.images.map((image) => ({
      ...image,
      url: `${baseUrl}${image.url}`
    }))
  },
  publisher: Settings.name,
  alternates: {
    canonical: baseUrl
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: Settings.title
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#000000'
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialAuth = await getAuthSession();
  const { currentSite: initialSite } = await getSavedSite();

  let userInfo: TokenPayload | null = null;
  if (initialAuth.accessToken) {
    try {
      userInfo = decodeJwtPayload(initialAuth.accessToken);
    } catch (e) {
      console.error('Failed to decode initial token', e);
    }
  }

  return (
    <html lang="ko" suppressHydrationWarning>
      {Settings.gtmconnected && <GoogleTagManager gtmId={Settings.gtm} />}
      <body className={`${inter.variable} font-regular`}>
        <Providers>
          <Navbar isAuthenticated={initialAuth.isAuthenticated} userInfo={userInfo} site={initialSite} />
          <main className="h-auto px-5 sm:px-8">{children}</main>
          <Footer />
          <ServiceWorkerRegistration />
        </Providers>
      </body>
    </html>
  );
}

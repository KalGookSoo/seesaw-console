import {
  branding,
  companylink,
  companyname,
  description,
  gtm,
  gtmconnected,
  imagealt,
  keywords,
  siteicon,
  sitename,
  totopscroll,
  twitterhandle,
  url,
  urlimage
} from '@/settings/main';

import { OpenGraph, TwitterCard } from '@/types/opengraph';

interface AppSettings {
  name: string;
  link: string;
  branding: boolean;
  gtm: string;
  gtmconnected: boolean;
  totop: boolean;
  title: string;
  metadataBase: string;
  description: string;
  siteicon: string;
  keywords: string[];
  openGraph: OpenGraph;
  twitter: TwitterCard;
  canonical: string;
}

export const Settings: AppSettings = {
  name: companyname,
  link: companylink,
  branding,
  gtm,
  gtmconnected,
  totop: totopscroll,

  title: sitename,
  metadataBase: url,
  description,
  siteicon,
  keywords,
  openGraph: {
    type: 'website',
    title: sitename,
    description,
    siteName: sitename,
    images: [
      {
        url: urlimage,
        width: 1200,
        height: 630,
        alt: imagealt
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: sitename,
    description,
    site: twitterhandle,
    images: [
      {
        url: urlimage,
        alt: imagealt
      }
    ]
  },
  canonical: url
};

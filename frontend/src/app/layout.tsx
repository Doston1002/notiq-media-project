import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Comfortaa, Plus_Jakarta_Sans } from 'next/font/google';
import {
  DEFAULT_LANG,
  getSiteUrl,
  getVerificationMeta,
  isSupportedLang,
  SEO_CONTENT,
} from '../lib/seo';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'cyrillic-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const comfortaa = Comfortaa({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  variable: '--font-comfortaa',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#f59e0b',
  width: 'device-width',
  initialScale: 1,
};

const verificationMeta = getVerificationMeta();

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: 'Notiq-Kids',
  title: {
    default: SEO_CONTENT.uz.homeTitle,
    template: '%s',
  },
  description: SEO_CONTENT.uz.homeDescription,
  keywords: SEO_CONTENT.uz.keywords,
  authors: [{ name: 'Notiq-Kids' }],
  creator: 'Notiq-Kids',
  publisher: 'Notiq-Kids',
  ...(verificationMeta ? { verification: verificationMeta } : {}),
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'Notiq-Kids',
    title: SEO_CONTENT.uz.homeTitle,
    description: SEO_CONTENT.uz.homeDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_CONTENT.uz.homeTitle,
    description: SEO_CONTENT.uz.homeDescription,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const rawLang = hdrs.get('x-notiq-lang');
  const lang = isSupportedLang(rawLang) ? rawLang : DEFAULT_LANG;
  const htmlLang = SEO_CONTENT[lang].htmlLang;

  return (
    <html
      lang={htmlLang}
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${comfortaa.variable}`}
    >
      <body className="bg-amber-50/40 text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  buildLocalizedMetadata,
  buildOrganizationAndAppJsonLd,
  getSectionSpecBySlug,
  isSupportedLang,
  serializeJsonLd,
  SUPPORTED_LANGS,
} from '../../lib/seo';
import { NotiqKidsClientApp } from '../../components/NotiqKidsClientApp';

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isSupportedLang(lang)) {
    return {};
  }
  return buildLocalizedMetadata(lang);
}

export default async function LocalizedLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!isSupportedLang(lang)) {
    notFound();
  }

  const hdrs = await headers();
  const section = hdrs.get('x-notiq-section') || '';
  if (section && section !== 'opengraph-image' && !getSectionSpecBySlug(section)) {
    notFound();
  }

  const orgJsonLd = serializeJsonLd(buildOrganizationAndAppJsonLd(lang));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: orgJsonLd }}
      />
      <NotiqKidsClientApp initialLang={lang} />
      {children}
    </>
  );
}

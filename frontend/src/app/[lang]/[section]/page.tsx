import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  buildLocalizedMetadata,
  buildSectionJsonLd,
  getSectionSpecBySlug,
  isSupportedLang,
  PUBLIC_SECTION_ROUTES,
  SEO_CONTENT,
  serializeJsonLd,
  SUPPORTED_LANGS,
} from '../../../lib/seo';

export function generateStaticParams() {
  return SUPPORTED_LANGS.flatMap((lang) =>
    PUBLIC_SECTION_ROUTES.map((route) => ({
      lang,
      section: route.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; section: string }>;
}): Promise<Metadata> {
  const { lang, section } = await params;
  if (!isSupportedLang(lang) || !getSectionSpecBySlug(section)) {
    return {};
  }
  return buildLocalizedMetadata(lang, section);
}

export default async function LocalizedSectionPage({
  params,
}: {
  params: Promise<{ lang: string; section: string }>;
}) {
  const { lang, section } = await params;
  const spec = getSectionSpecBySlug(section);
  if (!isSupportedLang(lang) || !spec) {
    notFound();
  }

  const copy = SEO_CONTENT[lang];
  const sec = copy.sections[section];
  const sectionJsonLd = serializeJsonLd(buildSectionJsonLd(lang, section));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: sectionJsonLd }}
      />
      <section aria-label={sec?.heading || section} className="sr-only">
        <h2>{sec?.heading || section}</h2>
        <p>{sec?.description || copy.homeDescription}</p>
        <nav aria-label={copy.homeBreadcrumb}>
          <Link href={`/${lang}`}>{copy.homeBreadcrumb}</Link>
          {SUPPORTED_LANGS.map((altLang) => (
            <Link
              key={altLang}
              href={`/${altLang}/${section}`}
              hrefLang={altLang}
            >
              {SEO_CONTENT[altLang].sections[section]?.title || section}
            </Link>
          ))}
        </nav>
      </section>
    </>
  );
}

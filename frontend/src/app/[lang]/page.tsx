import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  buildFaqAndHomeJsonLd,
  buildLocalizedMetadata,
  isSupportedLang,
  PUBLIC_SECTION_ROUTES,
  SEO_CONTENT,
  serializeJsonLd,
  SUPPORTED_LANGS,
} from '../../lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isSupportedLang(lang)) return {};
  return buildLocalizedMetadata(lang);
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isSupportedLang(lang)) {
    notFound();
  }

  const copy = SEO_CONTENT[lang];
  const homeJsonLd = serializeJsonLd(buildFaqAndHomeJsonLd(lang));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: homeJsonLd }}
      />
      <section aria-label={copy.homeTitle} className="sr-only">
        <h2>{copy.homeTitle}</h2>
        <p>{copy.homeDescription}</p>
        <nav aria-label={copy.brandTagline}>
          <ul>
            {PUBLIC_SECTION_ROUTES.map((route) => {
              const sec = copy.sections[route.slug];
              return (
                <li key={route.slug}>
                  <Link href={`/${lang}/${route.slug}`}>
                    {sec?.heading || route.slug}
                  </Link>
                  {sec?.description ? ` — ${sec.description}` : null}
                </li>
              );
            })}
          </ul>
          <ul>
            {SUPPORTED_LANGS.map((altLang) => (
              <li key={altLang}>
                <Link href={`/${altLang}`} hrefLang={altLang}>
                  {SEO_CONTENT[altLang].homeTitle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3>{copy.faqHeading}</h3>
          {copy.faqs.map((faq) => (
            <article key={faq.question}>
              <h4>{faq.question}</h4>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

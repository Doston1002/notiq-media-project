import type { MetadataRoute } from 'next';
import {
  buildLanguageAlternates,
  getSiteUrl,
  PUBLIC_SECTION_ROUTES,
  SUPPORTED_LANGS,
} from '../lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of SUPPORTED_LANGS) {
    entries.push({
      url: `${siteUrl}/${lang}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
      alternates: {
        languages: buildLanguageAlternates(),
      },
    });

    for (const section of PUBLIC_SECTION_ROUTES) {
      entries.push({
        url: `${siteUrl}/${lang}/${section.slug}`,
        lastModified: now,
        changeFrequency: section.changeFrequency,
        priority: section.priority,
        alternates: {
          languages: buildLanguageAlternates(section.slug),
        },
      });
    }
  }

  return entries;
}

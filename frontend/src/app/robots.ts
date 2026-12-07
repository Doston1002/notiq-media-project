import type { MetadataRoute } from 'next';
import { getSiteUrl } from '../lib/seo';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/uz', '/ru', '/en', '/kaa'],
        disallow: [
          '/api/',
          '/ws/',
          '/*/superadmin',
          '/*/parent',
          '/*/logoped',
          '/*/chat',
          '/*/natijalar',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

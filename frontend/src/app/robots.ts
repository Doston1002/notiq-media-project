import type { MetadataRoute } from 'next';
import { getSiteUrl } from '../lib/seo';

const PUBLIC_ALLOW = ['/', '/uz', '/ru', '/en', '/kaa'];
const PRIVATE_DISALLOW = [
  '/api/',
  '/ws/',
  '/*/superadmin',
  '/*/parent',
  '/*/logoped',
  '/*/chat',
  '/*/natijalar',
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: 'Yandex',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

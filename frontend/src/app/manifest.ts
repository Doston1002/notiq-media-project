import type { MetadataRoute } from 'next';
import { SEO_CONTENT } from '../lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Notiq-Kids',
    short_name: 'Notiq-Kids',
    description: SEO_CONTENT.uz.homeDescription,
    start_url: '/uz',
    display: 'standalone',
    background_color: '#fffdf7',
    theme_color: '#f59e0b',
    lang: 'uz',
    categories: ['education', 'kids', 'health'],
  };
}

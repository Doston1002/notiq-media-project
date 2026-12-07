import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEFAULT_LANG } from '../lib/seo';

function detectPreferredLang(acceptLanguage: string | null): string {
  if (!acceptLanguage) return DEFAULT_LANG;
  const lower = acceptLanguage.toLowerCase();
  const segments = lower.split(',').map((part) => part.split(';')[0].trim());
  for (const seg of segments) {
    if (seg.startsWith('uz')) return 'uz';
    if (seg.startsWith('kaa')) return 'kaa';
    if (seg.startsWith('ru')) return 'ru';
    if (seg.startsWith('en')) return 'en';
  }
  return DEFAULT_LANG;
}

export default async function RootPage() {
  const hdrs = await headers();
  const preferred = detectPreferredLang(hdrs.get('accept-language'));
  redirect(`/${preferred}`);
}

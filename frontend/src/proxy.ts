import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LANG, isSupportedLang } from './lib/seo';

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  const lang = isSupportedLang(firstSegment) ? firstSegment : DEFAULT_LANG;
  const secondSegment = isSupportedLang(firstSegment) ? segments[1] || '' : '';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-notiq-lang', lang);
  requestHeaders.set('x-notiq-section', secondSegment);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|assets).*)',
  ],
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BadRequestException, Injectable } from '@nestjs/common';

export type SeoCheckStatus = 'pass' | 'warn' | 'fail';
export type SeoLangCode = 'uz' | 'ru' | 'en' | 'kaa';

export interface SeoCheckItem {
  id: string;
  label: string;
  status: SeoCheckStatus;
  detail: string;
}

export interface RobotsAuditResult {
  url: string;
  httpStatus: number;
  status: SeoCheckStatus;
  hasGooglebot: boolean;
  hasYandex: boolean;
  hasSitemapDirective: boolean;
  disallowsPrivateRoutes: boolean;
  latencyMs: number;
  issues: string[];
  rawContent: string;
}

export interface SitemapUrlAuditEntry {
  url: string;
  path: string;
  lang: SeoLangCode | 'unknown';
  section: string;
  lastmod: string | null;
  priority: string | null;
  changefreq: string | null;
  httpStatus: number;
  status: SeoCheckStatus;
  title: string;
  titleLength: number;
  titleStatus: SeoCheckStatus;
  description: string;
  descriptionLength: number;
  descriptionStatus: SeoCheckStatus;
  canonicalUrl: string | null;
  hasCanonical: boolean;
  hasHreflangSelf: boolean;
  hreflangCount: number;
  hreflangsFound: string[];
  isIndexable: boolean;
  robotsMeta: string;
  htmlLangMatch: boolean;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  ogLocale: string | null;
  twitterCard: string | null;
  jsonLdTypes: string[];
  metaChecklist: SeoCheckItem[];
  verifiedAt: string;
  latencyMs: number;
  issues: string[];
}

export interface SitemapAuditResult {
  url: string;
  httpStatus: number;
  status: SeoCheckStatus;
  totalUrls: number;
  passedUrls: number;
  warnUrls: number;
  failedUrls: number;
  coveredLangs: SeoLangCode[];
  missingLangs: SeoLangCode[];
  hasHreflangLinks: boolean;
  latencyMs: number;
  issues: string[];
  rawContent: string;
  entries: SitemapUrlAuditEntry[];
}

export interface OgImageAuditResult {
  url: string;
  httpStatus: number;
  status: SeoCheckStatus;
  contentType: string;
  bytes: number;
  latencyMs: number;
}

export interface SectionAuditResult {
  slug: string;
  path: string;
  httpStatus: number;
  status: SeoCheckStatus;
  title: string;
  titleLength: number;
  titleStatus: SeoCheckStatus;
  description: string;
  descriptionLength: number;
  descriptionStatus: SeoCheckStatus;
  hasCanonical: boolean;
  isIndexable: boolean;
  jsonLdTypes: string[];
  hasCourseSchema: boolean;
  hasLearningResourceSchema: boolean;
  latencyMs: number;
  issues: string[];
}

export interface LocaleSeoAuditResult {
  lang: SeoLangCode;
  path: string;
  httpStatus: number;
  status: SeoCheckStatus;
  score: number;
  latencyMs: number;
  htmlLangMatch: boolean;
  isIndexable: boolean;
  title: string;
  titleLength: number;
  titleStatus: SeoCheckStatus;
  description: string;
  descriptionLength: number;
  descriptionStatus: SeoCheckStatus;
  canonicalUrl: string | null;
  hasCanonical: boolean;
  hreflangsFound: string[];
  missingHreflangs: string[];
  ogLocale: string | null;
  ogImage: string | null;
  twitterCard: string | null;
  geoRegion: string | null;
  contentLanguage: string | null;
  hasVisibleFaq: boolean;
  jsonLdTypes: string[];
  missingJsonLdTypes: string[];
  jsonLdParseErrors: number;
  ogImageCheck: OgImageAuditResult;
  coreSections: SectionAuditResult[];
  checks: SeoCheckItem[];
  issues: string[];
}

export interface FullSeoAuditReport {
  checkedAt: string;
  durationMs: number;
  overallStatus: SeoCheckStatus;
  overallScore: number;
  summary: {
    totalChecks: number;
    passed: number;
    warnings: number;
    failed: number;
    indexedLocales: number;
    totalLocales: number;
    sitemapUrlsPassed: number;
    sitemapUrlsTotal: number;
  };
  robots: RobotsAuditResult;
  sitemap: SitemapAuditResult;
  locales: LocaleSeoAuditResult[];
}

interface InternalFetchResponse {
  httpStatus: number;
  contentType: string;
  text: string;
  bytes: number;
  latencyMs: number;
}

interface ParsedSitemapNode {
  url: string;
  lastmod: string | null;
  priority: string | null;
  changefreq: string | null;
}

const FIXED_LANGS: readonly SeoLangCode[] = ['uz', 'ru', 'en', 'kaa'] as const;
const FIXED_CORE_SECTIONS: readonly string[] = [
  'talaffuz',
  'diagnostika',
  'hikoyachalar',
  'kutubxona',
] as const;
const REQUIRED_HREFLANGS = ['uz', 'ru', 'en', 'kaa', 'x-default'] as const;
const REQUIRED_HOME_JSONLD = [
  'Organization',
  'WebSite',
  'WebApplication',
  'BreadcrumbList',
  'ItemList',
  'FAQPage',
] as const;
const REQUEST_TIMEOUT_MS = 6500;
const SITEMAP_BATCH_CONCURRENCY = 8;
const MAX_VERIFY_BATCH_PATHS = 10;
const MAX_RAW_ROBOTS_CHARS = 12000;
const MAX_RAW_SITEMAP_CHARS = 150000;
const SAFE_LOCALE_PATH_REGEX = /^\/(uz|ru|en|kaa)(?:\/([a-z0-9-]+))?$/;

@Injectable()
export class SeoAuditService {
  /**
   * Fixed trusted internal Next.js origin only — never derived from user input.
   */
  private getInternalFrontendOrigin(): string {
    const portRaw = Number(process.env.FRONTEND_INTERNAL_PORT || 3000);
    const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 3000;
    return `http://127.0.0.1:${port}`;
  }

  private decodeEntities(str: string): string {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
  }

  private extractTitle(html: string): string {
    const m = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    return m ? this.decodeEntities(m[1].trim()) : '';
  }

  private extractMeta(html: string, attrName: string, attrValue: string): string | null {
    const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(
      `<meta[^>]*${attrName}=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${escaped}["'][^>]*>`,
      'i'
    );
    const m = html.match(regex);
    return m ? this.decodeEntities((m[1] ?? m[2] ?? '').trim()) : null;
  }

  private extractCanonical(html: string): string | null {
    const m = html.match(
      /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["'][^>]*>|<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["'][^>]*>/i
    );
    return m ? this.decodeEntities((m[1] ?? m[2] ?? '').trim()) : null;
  }

  private extractHreflangs(html: string): string[] {
    const found = new Set<string>();
    const matches = html.matchAll(
      /<link[^>]*rel=["']alternate["'][^>]*hrefLang=["']([^"']+)["'][^>]*>|<link[^>]*hrefLang=["']([^"']+)["'][^>]*rel=["']alternate["'][^>]*>/gi
    );
    for (const m of matches) {
      const code = (m[1] ?? m[2] ?? '').trim();
      if (code) found.add(code);
    }
    return [...found];
  }

  private extractJsonLd(html: string): { types: string[]; parseErrors: number } {
    const matches = [
      ...html.matchAll(
        /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      ),
    ];
    const types = new Set<string>();
    let parseErrors = 0;
    for (const m of matches) {
      try {
        const parsed = JSON.parse(m[1]);
        if (typeof parsed?.['@type'] === 'string') types.add(parsed['@type']);
        if (Array.isArray(parsed?.['@graph'])) {
          for (const node of parsed['@graph']) {
            if (typeof node?.['@type'] === 'string') types.add(node['@type']);
          }
        }
      } catch {
        parseErrors += 1;
      }
    }
    return { types: [...types], parseErrors };
  }

  private evaluateTitleLength(len: number): SeoCheckStatus {
    if (len >= 30 && len <= 60) return 'pass';
    if (len >= 22 && len <= 68) return 'warn';
    return 'fail';
  }

  private evaluateDescriptionLength(len: number): SeoCheckStatus {
    if (len >= 120 && len <= 160) return 'pass';
    if (len >= 95 && len <= 175) return 'warn';
    return 'fail';
  }

  private async fetchInternal(
    path: string,
    cache?: Map<string, Promise<InternalFetchResponse>>
  ): Promise<InternalFetchResponse> {
    if (cache) {
      const existing = cache.get(path);
      if (existing) return existing;
    }

    const reqPromise = (async (): Promise<InternalFetchResponse> => {
      const origin = this.getInternalFrontendOrigin();
      const url = `${origin}${path}`;
      const start = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const res = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'User-Agent': 'NotiqKids-Admin-SEO-Monitor/1.0',
            Accept: '*/*',
          },
        });
        const contentType = res.headers.get('content-type') || '';
        const arrayBuf = await res.arrayBuffer();
        const buf = Buffer.from(arrayBuf);
        const isBinary = contentType.startsWith('image/');
        return {
          httpStatus: res.status,
          contentType,
          text: isBinary ? '' : buf.toString('utf8'),
          bytes: buf.length,
          latencyMs: Date.now() - start,
        };
      } catch {
        return {
          httpStatus: 0,
          contentType: '',
          text: '',
          bytes: 0,
          latencyMs: Date.now() - start,
        };
      } finally {
        clearTimeout(timer);
      }
    })();

    if (cache) {
      cache.set(path, reqPromise);
    }
    return reqPromise;
  }

  private parseSitemapNodes(xml: string): ParsedSitemapNode[] {
    const blocks = [...xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)];
    const nodes: ParsedSitemapNode[] = [];
    for (const block of blocks) {
      const body = block[1] || '';
      const locMatch = body.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i);
      if (!locMatch) continue;
      const lastmodMatch = body.match(/<lastmod>\s*([^<]+)\s*<\/lastmod>/i);
      const priorityMatch = body.match(/<priority>\s*([^<]+)\s*<\/priority>/i);
      const changefreqMatch = body.match(/<changefreq>\s*([^<]+)\s*<\/changefreq>/i);
      nodes.push({
        url: this.decodeEntities(locMatch[1].trim()),
        lastmod: lastmodMatch ? lastmodMatch[1].trim() : null,
        priority: priorityMatch ? priorityMatch[1].trim() : null,
        changefreq: changefreqMatch ? changefreqMatch[1].trim() : null,
      });
    }
    return nodes;
  }

  private async auditSitemapEntry(
    node: ParsedSitemapNode,
    cache: Map<string, Promise<InternalFetchResponse>>
  ): Promise<SitemapUrlAuditEntry> {
    let pathname = '';
    try {
      const parsed = new URL(node.url);
      pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    } catch {
      pathname = '';
    }

    const safeMatch = pathname.match(SAFE_LOCALE_PATH_REGEX);
    const verifiedAt = new Date().toISOString();
    if (!safeMatch) {
      return {
        url: node.url,
        path: pathname || node.url,
        lang: 'unknown',
        section: 'unknown',
        lastmod: node.lastmod,
        priority: node.priority,
        changefreq: node.changefreq,
        httpStatus: 0,
        status: 'fail',
        title: '',
        titleLength: 0,
        titleStatus: 'fail',
        description: '',
        descriptionLength: 0,
        descriptionStatus: 'fail',
        canonicalUrl: null,
        hasCanonical: false,
        hasHreflangSelf: false,
        hreflangCount: 0,
        hreflangsFound: [],
        isIndexable: false,
        robotsMeta: 'unknown',
        htmlLangMatch: false,
        ogTitle: null,
        ogDescription: null,
        ogImage: null,
        ogLocale: null,
        twitterCard: null,
        jsonLdTypes: [],
        metaChecklist: [
          {
            id: 'path',
            label: 'Path Allowlist',
            status: 'fail',
            detail: 'Disallowed or malformed localized path',
          },
        ],
        verifiedAt,
        latencyMs: 0,
        issues: ['Disallowed or malformed localized path in sitemap.xml'],
      };
    }

    const lang = safeMatch[1] as SeoLangCode;
    const section = safeMatch[2] || 'home';
    const res = await this.fetchInternal(pathname, cache);
    const html = res.text;
    const htmlLangMatch = new RegExp(`<html[^>]*lang=["']${lang}["']`, 'i').test(html);
    const title = this.extractTitle(html);
    const description = this.extractMeta(html, 'name', 'description') || '';
    const canonicalUrl = this.extractCanonical(html);
    const hasCanonical = Boolean(canonicalUrl && canonicalUrl.replace(/\/+$/, '').endsWith(pathname));
    const robotsMeta = (this.extractMeta(html, 'name', 'robots') || 'index, follow').toLowerCase();
    const isIndexable = res.httpStatus === 200 && !robotsMeta.includes('noindex');
    const hreflangsFound = this.extractHreflangs(html);
    const hasHreflangSelf = hreflangsFound.some((h) => h.toLowerCase() === lang);
    const ogTitle = this.extractMeta(html, 'property', 'og:title');
    const ogDescription = this.extractMeta(html, 'property', 'og:description');
    const ogImage = this.extractMeta(html, 'property', 'og:image');
    const ogLocale = this.extractMeta(html, 'property', 'og:locale');
    const twitterCard = this.extractMeta(html, 'name', 'twitter:card');
    const jsonLd = this.extractJsonLd(html);

    const titleStatus = this.evaluateTitleLength(title.length);
    const descriptionStatus = this.evaluateDescriptionLength(description.length);
    const ogComplete = Boolean(
      ogTitle && ogDescription && ogImage && ogLocale && twitterCard === 'summary_large_image'
    );
    const ogStatus: SeoCheckStatus = ogComplete
      ? 'pass'
      : ogTitle || ogImage
        ? 'warn'
        : 'fail';
    const schemaOk =
      jsonLd.parseErrors === 0 &&
      (section === 'home'
        ? REQUIRED_HOME_JSONLD.every((t) => jsonLd.types.includes(t))
        : jsonLd.types.includes('Course') && jsonLd.types.includes('LearningResource'));

    const metaChecklist: SeoCheckItem[] = [
      {
        id: 'http',
        label: 'HTTP 200 OK',
        status: res.httpStatus === 200 ? 'pass' : 'fail',
        detail: res.httpStatus === 200 ? `200 OK (${res.latencyMs}ms)` : `HTTP ${res.httpStatus || 'ERR'}`,
      },
      {
        id: 'robots',
        label: 'Robots & Indexability',
        status: isIndexable ? 'pass' : 'fail',
        detail: robotsMeta,
      },
      {
        id: 'html-lang',
        label: 'HTML lang',
        status: htmlLangMatch ? 'pass' : 'fail',
        detail: htmlLangMatch ? `lang="${lang}"` : `Expected lang="${lang}"`,
      },
      {
        id: 'title',
        label: 'Meta Title (30–60c)',
        status: titleStatus,
        detail: `${title.length} chars`,
      },
      {
        id: 'description',
        label: 'Meta Description (120–160c)',
        status: descriptionStatus,
        detail: `${description.length} chars`,
      },
      {
        id: 'canonical',
        label: 'Canonical URL',
        status: hasCanonical ? 'pass' : 'fail',
        detail: canonicalUrl || 'Missing',
      },
      {
        id: 'hreflang',
        label: 'Hreflang Alternates',
        status: hasHreflangSelf && hreflangsFound.length >= 5 ? 'pass' : 'fail',
        detail: `${hreflangsFound.length} codes (${hreflangsFound.slice(0, 5).join(', ')})`,
      },
      {
        id: 'og-twitter',
        label: 'OpenGraph & Twitter',
        status: ogStatus,
        detail: `${ogLocale || 'no locale'} · ${twitterCard || 'no card'}`,
      },
      {
        id: 'json-ld',
        label: 'Schema.org JSON-LD',
        status: schemaOk ? 'pass' : 'fail',
        detail:
          jsonLd.parseErrors > 0
            ? `${jsonLd.parseErrors} syntax error(s)`
            : jsonLd.types.join(', ') || 'None',
      },
    ];

    const issues: string[] = [];
    if (res.httpStatus !== 200) issues.push(`HTTP ${res.httpStatus || 'ERR'}`);
    if (!isIndexable) issues.push('Page marked noindex');
    if (!htmlLangMatch) issues.push(`HTML lang mismatch (expected ${lang})`);
    if (titleStatus !== 'pass') issues.push(`Title ${title.length}c (target 30–60)`);
    if (descriptionStatus !== 'pass') issues.push(`Description ${description.length}c (target 120–160)`);
    if (!hasCanonical) issues.push('Missing or mismatched canonical');
    if (!hasHreflangSelf) issues.push(`Missing hreflang="${lang}"`);
    if (ogStatus !== 'pass') issues.push('Incomplete OpenGraph / Twitter meta');
    if (jsonLd.parseErrors > 0) issues.push(`${jsonLd.parseErrors} JSON-LD syntax error(s)`);
    if (!schemaOk && jsonLd.parseErrors === 0) {
      issues.push(
        section === 'home'
          ? 'Incomplete home JSON-LD schemas'
          : 'Incomplete Course/LearningResource JSON-LD'
      );
    }

    const hasFail =
      res.httpStatus !== 200 ||
      !isIndexable ||
      !htmlLangMatch ||
      !hasCanonical ||
      !hasHreflangSelf ||
      titleStatus === 'fail' ||
      descriptionStatus === 'fail' ||
      ogStatus === 'fail' ||
      !schemaOk;
    const status: SeoCheckStatus = hasFail ? 'fail' : issues.length > 0 ? 'warn' : 'pass';

    return {
      url: node.url,
      path: pathname,
      lang,
      section,
      lastmod: node.lastmod,
      priority: node.priority,
      changefreq: node.changefreq,
      httpStatus: res.httpStatus,
      status,
      title,
      titleLength: title.length,
      titleStatus,
      description,
      descriptionLength: description.length,
      descriptionStatus,
      canonicalUrl,
      hasCanonical,
      hasHreflangSelf,
      hreflangCount: hreflangsFound.length,
      hreflangsFound,
      isIndexable,
      robotsMeta,
      htmlLangMatch,
      ogTitle,
      ogDescription,
      ogImage,
      ogLocale,
      twitterCard,
      jsonLdTypes: jsonLd.types,
      metaChecklist,
      verifiedAt,
      latencyMs: res.latencyMs,
      issues,
    };
  }

  /**
   * Live-verifies a bounded batch of localized sitemap paths (1–10 per call)
   * strictly against the internal localhost Next.js server.
   */
  async verifySitemapBatch(rawPaths: unknown): Promise<{
    entries: SitemapUrlAuditEntry[];
    durationMs: number;
    verifiedAt: string;
  }> {
    if (!Array.isArray(rawPaths) || rawPaths.length === 0) {
      throw new BadRequestException('paths must be a non-empty array of localized routes');
    }
    if (rawPaths.length > MAX_VERIFY_BATCH_PATHS) {
      throw new BadRequestException(`Maximum ${MAX_VERIFY_BATCH_PATHS} paths allowed per batch`);
    }

    const validatedPaths: string[] = [];
    for (const item of rawPaths) {
      if (typeof item !== 'string') {
        throw new BadRequestException('Every path must be a string');
      }
      const normalized = item.trim().replace(/\/+$/, '');
      if (!SAFE_LOCALE_PATH_REGEX.test(normalized)) {
        throw new BadRequestException(`Disallowed or invalid localized path: ${normalized}`);
      }
      if (!validatedPaths.includes(normalized)) {
        validatedPaths.push(normalized);
      }
    }

    const start = Date.now();
    const cache = new Map<string, Promise<InternalFetchResponse>>();
    const siteOrigin = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.APP_URL ||
      'http://localhost:3000'
    ).replace(/\/+$/, '');

    const entries = await Promise.all(
      validatedPaths.map((pathname) =>
        this.auditSitemapEntry(
          {
            url: `${siteOrigin}${pathname}`,
            lastmod: null,
            priority: pathname.split('/').length === 2 ? '1.0' : '0.85',
            changefreq: pathname.split('/').length === 2 ? 'daily' : 'weekly',
          },
          cache
        )
      )
    );

    return {
      entries,
      durationMs: Date.now() - start,
      verifiedAt: new Date().toISOString(),
    };
  }

  private async auditRobots(
    cache: Map<string, Promise<InternalFetchResponse>>
  ): Promise<RobotsAuditResult> {
    const res = await this.fetchInternal('/robots.txt', cache);
    const txt = res.text;
    const hasGooglebot = /User-Agent:\s*Googlebot/i.test(txt);
    const hasYandex = /User-Agent:\s*Yandex/i.test(txt);
    const hasSitemapDirective = /Sitemap:\s*https?:\/\//i.test(txt);
    const disallowsPrivateRoutes =
      /Disallow:\s*\/api\//i.test(txt) &&
      /Disallow:\s*\/\*\/superadmin/i.test(txt) &&
      /Disallow:\s*\/\*\/parent/i.test(txt);

    const issues: string[] = [];
    if (res.httpStatus !== 200) issues.push(`HTTP ${res.httpStatus || 'UNREACHABLE'}`);
    if (!hasGooglebot) issues.push('Missing Googlebot rule');
    if (!hasYandex) issues.push('Missing Yandex rule');
    if (!hasSitemapDirective) issues.push('Missing Sitemap directive');
    if (!disallowsPrivateRoutes) issues.push('Private dashboard disallow rules incomplete');

    const status: SeoCheckStatus =
      res.httpStatus !== 200 || !hasSitemapDirective
        ? 'fail'
        : issues.length > 0
          ? 'warn'
          : 'pass';

    return {
      url: '/robots.txt',
      httpStatus: res.httpStatus,
      status,
      hasGooglebot,
      hasYandex,
      hasSitemapDirective,
      disallowsPrivateRoutes,
      latencyMs: res.latencyMs,
      issues,
      rawContent: txt.slice(0, MAX_RAW_ROBOTS_CHARS),
    };
  }

  private async auditSitemap(
    cache: Map<string, Promise<InternalFetchResponse>>
  ): Promise<SitemapAuditResult> {
    const res = await this.fetchInternal('/sitemap.xml', cache);
    const xml = res.text;
    const nodes = this.parseSitemapNodes(xml);
    const coveredLangs = FIXED_LANGS.filter(
      (l) => xml.includes(`/${l}</loc>`) || xml.includes(`/${l}/talaffuz</loc>`)
    );
    const missingLangs = FIXED_LANGS.filter((l) => !coveredLangs.includes(l));
    const hasHreflangLinks = /xhtml:link[^>]*hreflang=/i.test(xml);

    // Probe every URL listed in sitemap.xml in bounded batches against localhost only
    const entries: SitemapUrlAuditEntry[] = [];
    for (let i = 0; i < nodes.length; i += SITEMAP_BATCH_CONCURRENCY) {
      const batch = nodes.slice(i, i + SITEMAP_BATCH_CONCURRENCY);
      const batchResults = await Promise.all(
        batch.map((node) => this.auditSitemapEntry(node, cache))
      );
      entries.push(...batchResults);
    }

    const passedUrls = entries.filter((e) => e.status === 'pass').length;
    const warnUrls = entries.filter((e) => e.status === 'warn').length;
    const failedUrls = entries.filter((e) => e.status === 'fail').length;

    const issues: string[] = [];
    if (res.httpStatus !== 200) issues.push(`HTTP ${res.httpStatus || 'UNREACHABLE'}`);
    if (nodes.length === 0) issues.push('No <loc> URLs found in sitemap.xml');
    if (missingLangs.length > 0) issues.push(`Missing locales: ${missingLangs.join(', ')}`);
    if (!hasHreflangLinks) issues.push('Missing xhtml:link hreflang alternates');
    if (failedUrls > 0) issues.push(`${failedUrls} sitemap URL(s) failed validation`);
    if (warnUrls > 0) issues.push(`${warnUrls} sitemap URL(s) have meta warnings`);

    const status: SeoCheckStatus =
      res.httpStatus !== 200 || nodes.length === 0 || missingLangs.length > 0 || failedUrls > 0
        ? 'fail'
        : issues.length > 0 || warnUrls > 0
          ? 'warn'
          : 'pass';

    return {
      url: '/sitemap.xml',
      httpStatus: res.httpStatus,
      status,
      totalUrls: nodes.length,
      passedUrls,
      warnUrls,
      failedUrls,
      coveredLangs,
      missingLangs,
      hasHreflangLinks,
      latencyMs: res.latencyMs,
      issues,
      rawContent: xml.slice(0, MAX_RAW_SITEMAP_CHARS),
      entries,
    };
  }

  private async auditSection(
    lang: SeoLangCode,
    slug: string,
    cache: Map<string, Promise<InternalFetchResponse>>
  ): Promise<SectionAuditResult> {
    const path = `/${lang}/${slug}`;
    const res = await this.fetchInternal(path, cache);
    const html = res.text;
    const title = this.extractTitle(html);
    const description = this.extractMeta(html, 'name', 'description') || '';
    const canonical = this.extractCanonical(html);
    const robotsMeta = (this.extractMeta(html, 'name', 'robots') || 'index, follow').toLowerCase();
    const isIndexable = !robotsMeta.includes('noindex');
    const hasCanonical = Boolean(canonical && canonical.endsWith(path));
    const jsonLd = this.extractJsonLd(html);
    const hasCourseSchema = jsonLd.types.includes('Course');
    const hasLearningResourceSchema = jsonLd.types.includes('LearningResource');

    const titleStatus = this.evaluateTitleLength(title.length);
    const descriptionStatus = this.evaluateDescriptionLength(description.length);

    const issues: string[] = [];
    if (res.httpStatus !== 200) issues.push(`HTTP ${res.httpStatus || 'ERR'}`);
    if (titleStatus !== 'pass') issues.push(`Title length ${title.length}c (target 30–60)`);
    if (descriptionStatus !== 'pass') issues.push(`Description length ${description.length}c (target 120–160)`);
    if (!hasCanonical) issues.push('Missing or mismatched canonical URL');
    if (!isIndexable) issues.push('Page marked noindex');
    if (!hasCourseSchema || !hasLearningResourceSchema) issues.push('Incomplete Course/LearningResource JSON-LD');
    if (jsonLd.parseErrors > 0) issues.push(`${jsonLd.parseErrors} JSON-LD syntax error(s)`);

    const hasFail =
      res.httpStatus !== 200 ||
      !isIndexable ||
      !hasCanonical ||
      titleStatus === 'fail' ||
      descriptionStatus === 'fail' ||
      jsonLd.parseErrors > 0;
    const status: SeoCheckStatus = hasFail ? 'fail' : issues.length > 0 ? 'warn' : 'pass';

    return {
      slug,
      path,
      httpStatus: res.httpStatus,
      status,
      title,
      titleLength: title.length,
      titleStatus,
      description,
      descriptionLength: description.length,
      descriptionStatus,
      hasCanonical,
      isIndexable,
      jsonLdTypes: jsonLd.types,
      hasCourseSchema,
      hasLearningResourceSchema,
      latencyMs: res.latencyMs,
      issues,
    };
  }

  private async auditLocale(
    lang: SeoLangCode,
    cache: Map<string, Promise<InternalFetchResponse>>
  ): Promise<LocaleSeoAuditResult> {
    const path = `/${lang}`;
    const ogPath = `/${lang}/opengraph-image`;

    const [homeRes, ogRes, coreSections] = await Promise.all([
      this.fetchInternal(path, cache),
      this.fetchInternal(ogPath, cache),
      Promise.all(FIXED_CORE_SECTIONS.map((slug) => this.auditSection(lang, slug, cache))),
    ]);

    const html = homeRes.text;
    const htmlLangMatch = new RegExp(`<html[^>]*lang=["']${lang}["']`, 'i').test(html);
    const robotsMeta = (this.extractMeta(html, 'name', 'robots') || 'index, follow').toLowerCase();
    const isIndexable = homeRes.httpStatus === 200 && !robotsMeta.includes('noindex');
    const title = this.extractTitle(html);
    const description = this.extractMeta(html, 'name', 'description') || '';
    const titleStatus = this.evaluateTitleLength(title.length);
    const descriptionStatus = this.evaluateDescriptionLength(description.length);
    const canonicalUrl = this.extractCanonical(html);
    const hasCanonical = Boolean(canonicalUrl && canonicalUrl.endsWith(path));
    const hreflangsFound = this.extractHreflangs(html);
    const missingHreflangs = REQUIRED_HREFLANGS.filter(
      (code) => !hreflangsFound.some((h) => h.toLowerCase() === code.toLowerCase())
    );
    const ogLocale = this.extractMeta(html, 'property', 'og:locale');
    const ogImage = this.extractMeta(html, 'property', 'og:image');
    const twitterCard = this.extractMeta(html, 'name', 'twitter:card');
    const geoRegion = this.extractMeta(html, 'name', 'geo.region');
    const contentLanguage = this.extractMeta(html, 'name', 'content-language');
    const hasVisibleFaq = html.includes('id="localized-seo-faq"');
    const jsonLd = this.extractJsonLd(html);
    const missingJsonLdTypes = REQUIRED_HOME_JSONLD.filter((t) => !jsonLd.types.includes(t));

    const ogOk =
      ogRes.httpStatus === 200 &&
      ogRes.contentType.toLowerCase().includes('image/png') &&
      ogRes.bytes > 1000;
    const ogImageCheck: OgImageAuditResult = {
      url: ogPath,
      httpStatus: ogRes.httpStatus,
      status: ogOk ? 'pass' : 'fail',
      contentType: ogRes.contentType || 'unknown',
      bytes: ogRes.bytes,
      latencyMs: ogRes.latencyMs,
    };

    const checks: SeoCheckItem[] = [
      {
        id: 'http',
        label: 'HTTP & Indexability',
        status: isIndexable ? 'pass' : 'fail',
        detail: `HTTP ${homeRes.httpStatus || 'ERR'} · ${isIndexable ? 'index, follow' : 'blocked'}`,
      },
      {
        id: 'html-lang',
        label: 'HTML lang attribute',
        status: htmlLangMatch ? 'pass' : 'fail',
        detail: htmlLangMatch ? `lang="${lang}"` : `Expected lang="${lang}"`,
      },
      {
        id: 'title',
        label: 'Meta Title (30–60c)',
        status: titleStatus,
        detail: `${title.length} chars`,
      },
      {
        id: 'description',
        label: 'Meta Description (120–160c)',
        status: descriptionStatus,
        detail: `${description.length} chars`,
      },
      {
        id: 'canonical',
        label: 'Canonical URL',
        status: hasCanonical ? 'pass' : 'fail',
        detail: canonicalUrl || 'Missing',
      },
      {
        id: 'hreflang',
        label: 'Hreflang Alternates',
        status: missingHreflangs.length === 0 ? 'pass' : 'fail',
        detail:
          missingHreflangs.length === 0
            ? `${hreflangsFound.length} locales + x-default`
            : `Missing: ${missingHreflangs.join(', ')}`,
      },
      {
        id: 'og-twitter',
        label: 'OpenGraph & Twitter Card',
        status: ogLocale && ogImage && twitterCard === 'summary_large_image' ? 'pass' : 'warn',
        detail: `${ogLocale || 'no locale'} · ${twitterCard || 'no card'}`,
      },
      {
        id: 'geo',
        label: 'Geo & Content-Language',
        status: geoRegion && contentLanguage ? 'pass' : 'warn',
        detail: `${geoRegion || '—'} · ${contentLanguage || '—'}`,
      },
      {
        id: 'json-ld',
        label: 'Schema.org JSON-LD',
        status:
          jsonLd.parseErrors > 0 || missingJsonLdTypes.length > 0 ? 'fail' : 'pass',
        detail:
          missingJsonLdTypes.length === 0
            ? `${jsonLd.types.length} schemas valid`
            : `Missing: ${missingJsonLdTypes.join(', ')}`,
      },
      {
        id: 'faq',
        label: 'Visible FAQ Section',
        status: hasVisibleFaq ? 'pass' : 'warn',
        detail: hasVisibleFaq ? 'Synced with FAQPage JSON-LD' : 'FAQ container not found',
      },
      {
        id: 'og-image',
        label: 'Dynamic OG PNG Card',
        status: ogImageCheck.status,
        detail: ogOk ? `${Math.round(ogRes.bytes / 1024)} KB PNG` : `HTTP ${ogRes.httpStatus || 'ERR'}`,
      },
    ];

    const issues: string[] = [];
    for (const c of checks) {
      if (c.status !== 'pass') {
        issues.push(`${c.label}: ${c.detail}`);
      }
    }
    for (const sec of coreSections) {
      if (sec.status !== 'pass') {
        issues.push(`${sec.path}: ${sec.issues.join('; ')}`);
      }
    }

    const allWeights: SeoCheckStatus[] = [
      ...checks.map((c) => c.status),
      ...coreSections.map((s) => s.status),
    ];
    const points = allWeights.reduce(
      (sum, st) => sum + (st === 'pass' ? 1 : st === 'warn' ? 0.5 : 0),
      0
    );
    const score = Math.round((points / Math.max(1, allWeights.length)) * 100);
    const status: SeoCheckStatus = allWeights.includes('fail')
      ? 'fail'
      : allWeights.includes('warn')
        ? 'warn'
        : 'pass';

    return {
      lang,
      path,
      httpStatus: homeRes.httpStatus,
      status,
      score,
      latencyMs: homeRes.latencyMs,
      htmlLangMatch,
      isIndexable,
      title,
      titleLength: title.length,
      titleStatus,
      description,
      descriptionLength: description.length,
      descriptionStatus,
      canonicalUrl,
      hasCanonical,
      hreflangsFound,
      missingHreflangs: [...missingHreflangs],
      ogLocale,
      ogImage,
      twitterCard,
      geoRegion,
      contentLanguage,
      hasVisibleFaq,
      jsonLdTypes: jsonLd.types,
      missingJsonLdTypes: [...missingJsonLdTypes],
      jsonLdParseErrors: jsonLd.parseErrors,
      ogImageCheck,
      coreSections,
      checks,
      issues,
    };
  }

  async runLiveAudit(): Promise<FullSeoAuditReport> {
    const start = Date.now();
    const fetchCache = new Map<string, Promise<InternalFetchResponse>>();

    const [robots, sitemap, locales] = await Promise.all([
      this.auditRobots(fetchCache),
      this.auditSitemap(fetchCache),
      Promise.all(FIXED_LANGS.map((l) => this.auditLocale(l, fetchCache))),
    ]);

    const extraSitemapStatuses = sitemap.entries
      .filter((e) => e.section !== 'home' && !FIXED_CORE_SECTIONS.includes(e.section))
      .map((e) => e.status);

    const allStatuses: SeoCheckStatus[] = [
      robots.status,
      sitemap.status,
      ...locales.flatMap((loc) => [
        ...loc.checks.map((c) => c.status),
        ...loc.coreSections.map((s) => s.status),
      ]),
      ...extraSitemapStatuses,
    ];

    const passed = allStatuses.filter((s) => s === 'pass').length;
    const warnings = allStatuses.filter((s) => s === 'warn').length;
    const failed = allStatuses.filter((s) => s === 'fail').length;
    const totalChecks = allStatuses.length;
    const overallScore = Math.round(
      ((passed + warnings * 0.5) / Math.max(1, totalChecks)) * 100
    );
    const overallStatus: SeoCheckStatus =
      failed > 0 ? 'fail' : warnings > 0 ? 'warn' : 'pass';

    return {
      checkedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
      overallStatus,
      overallScore,
      summary: {
        totalChecks,
        passed,
        warnings,
        failed,
        indexedLocales: locales.filter((l) => l.isIndexable).length,
        totalLocales: FIXED_LANGS.length,
        sitemapUrlsPassed: sitemap.passedUrls,
        sitemapUrlsTotal: sitemap.totalUrls,
      },
      robots,
      sitemap,
      locales,
    };
  }
}

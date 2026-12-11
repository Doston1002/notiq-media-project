/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { resolveApiUrl } from '../utils/apiBase';
import { getInMemoryAccessToken } from './authApi';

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
  rawContent?: string;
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
  hreflangsFound?: string[];
  isIndexable: boolean;
  robotsMeta?: string;
  htmlLangMatch?: boolean;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  ogLocale?: string | null;
  twitterCard?: string | null;
  jsonLdTypes: string[];
  metaChecklist?: SeoCheckItem[];
  verifiedAt?: string;
  latencyMs: number;
  issues: string[];
}

export interface SitemapAuditResult {
  url: string;
  httpStatus: number;
  status: SeoCheckStatus;
  totalUrls: number;
  passedUrls?: number;
  warnUrls?: number;
  failedUrls?: number;
  coveredLangs: SeoLangCode[];
  missingLangs: SeoLangCode[];
  hasHreflangLinks: boolean;
  latencyMs: number;
  issues: string[];
  rawContent?: string;
  entries?: SitemapUrlAuditEntry[];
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
    sitemapUrlsPassed?: number;
    sitemapUrlsTotal?: number;
  };
  robots: RobotsAuditResult;
  sitemap: SitemapAuditResult;
  locales: LocaleSeoAuditResult[];
}

export async function fetchLiveSeoAuditApi(): Promise<FullSeoAuditReport> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  const token = getInMemoryAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveApiUrl('/api/seo/audit'), {
    method: 'GET',
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || data?.error || 'SEO audit request failed';
    throw new Error(String(rawMsg));
  }

  return data as FullSeoAuditReport;
}

export interface VerifySitemapBatchResponse {
  entries: SitemapUrlAuditEntry[];
  durationMs: number;
  verifiedAt: string;
}

export async function verifySeoBatchApi(
  paths: string[],
  signal?: AbortSignal
): Promise<VerifySitemapBatchResponse> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  const token = getInMemoryAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(resolveApiUrl('/api/seo/verify-batch'), {
    method: 'POST',
    headers,
    credentials: 'include',
    cache: 'no-store',
    body: JSON.stringify({ paths }),
    signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || data?.error || 'Sitemap batch verification failed';
    throw new Error(String(rawMsg));
  }

  return data as VerifySitemapBatchResponse;
}

'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  Globe2,
  Image as ImageIcon,
  Loader2,
  Play,
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import {
  verifySeoBatchApi,
  type FullSeoAuditReport,
  type LocaleSeoAuditResult,
  type SeoCheckStatus,
  type SeoLangCode,
  type SitemapUrlAuditEntry,
} from '../../services/seoAuditApi';

const LOCALE_META: Record<SeoLangCode, { code: string; nativeName: string; region: string }> = {
  uz: { code: 'UZ', nativeName: 'O‘zbekcha', region: 'Uzbekistan' },
  ru: { code: 'RU', nativeName: 'Русский', region: 'Russia / CIS' },
  en: { code: 'EN', nativeName: 'English', region: 'Global' },
  kaa: { code: 'KAA', nativeName: 'Қарақалпақша', region: 'Karakalpakstan' },
};

const SEO_WIDGET_COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    summaryTitle: string;
    summarySubtitle: string;
    openMonitor: string;
    runCheck: string;
    checking: string;
    autoRefreshOn: string;
    autoRefreshOff: string;
    lastChecked: string;
    overallHealth: string;
    indexedLocales: string;
    passedChecks: string;
    warningsCount: string;
    failedCount: string;
    globalIndexing: string;
    robotsLabel: string;
    sitemapLabel: string;
    urlsCount: string;
    privateProtected: string;
    localeMatrixHeading: string;
    indexable: string;
    blocked: string;
    badgeSuccess: string;
    badgeWarning: string;
    badgeMissing: string;
    badgeOptimal: string;
    metaTitle: string;
    metaDesc: string;
    missingMetaTitle: string;
    warningsMetaTitle: string;
    allMetaVerified: string;
    coreSections: string;
    hideSections: string;
    previewOg: string;
    hideOg: string;
    schemasLabel: string;
    schemaComplete: string;
    schemaMissing: string;
    colRoute: string;
    colStatus: string;
    colTitle: string;
    colDesc: string;
    colSchema: string;
    errorFallback: string;
    viewRaw: string;
    hideRaw: string;
    copyRaw: string;
    copiedRaw: string;
    rawSourceTitle: string;
    serpTitle: string;
    serpSubtitle: string;
    serpRouteLabel: string;
    serpHomeLabel: string;
    serpRichSchemas: string;
    sitemapTableTitle: string;
    sitemapTableSubtitle: string;
    filterAll: string;
    searchPlaceholder: string;
    colCanonicalHreflang: string;
    colLatency: string;
    colPreview: string;
    previewBtn: string;
    emptyFilterText: string;
    resetFilters: string;
    sitemapSummaryPassed: string;
    verifyAllUrls: string;
    stopVerify: string;
    verifyingProgress: string;
    verifyComplete: string;
    exportJson: string;
    exportCsv: string;
    recheckRow: string;
    kpiHttpOk: string;
    kpiMetaVerified: string;
    kpiIssues: string;
    kpiAvgLatency: string;
    metaChecklistHeading: string;
    verifiedAtLabel: string;
    colActions: string;
  }
> = {
  uz: {
    title: 'Real-vaqt SEO va Indekslash Monitori',
    subtitle: 'O‘zbek, rus, ingliz va qoraqalpoq tillari uchun jonli meta teg, JSON-LD, robots.txt va sitemap tekshiruvi.',
    summaryTitle: '4 Tilli SEO va Indekslash Holati',
    summarySubtitle: 'Google va Yandex uchun barcha tillardagi jonli meta teglar va indekslash nazorati.',
    openMonitor: 'SEO Monitorni ochish',
    runCheck: 'Tekshirish',
    checking: 'Tekshirilmoqda...',
    autoRefreshOn: 'Avto-yangilash (30s): Yoqilgan',
    autoRefreshOff: 'Avto-yangilash (30s): O‘chiq',
    lastChecked: 'Oxirgi tekshiruv',
    overallHealth: 'Umumiy SEO bahosi',
    indexedLocales: 'Indekslanadigan tillar',
    passedChecks: 'O‘tgan tekshiruvlar',
    warningsCount: 'Ogohlantirish',
    failedCount: 'Xatolar',
    globalIndexing: 'Global Indekslash Fayllari',
    robotsLabel: 'robots.txt qoidalari',
    sitemapLabel: 'sitemap.xml xaritasi',
    urlsCount: 'ta URL',
    privateProtected: 'Yopiq kabinetlar himoyalangan',
    localeMatrixHeading: '4 Til Bo‘yicha Meta Teg va Indekslash Tekshiruvi',
    indexable: 'Indekslanadi',
    blocked: 'Cheklangan',
    badgeSuccess: 'Indeksga tayyor',
    badgeWarning: 'Ogohlantirish',
    badgeMissing: 'Meta yetishmaydi',
    badgeOptimal: 'Me’yorda',
    metaTitle: 'Meta Title (30–60)',
    metaDesc: 'Meta Description (120–160)',
    missingMetaTitle: 'Yetishmayotgan meta teglar',
    warningsMetaTitle: 'Meta ogohlantirishlar',
    allMetaVerified: 'Barcha zarur meta teglar va JSON-LD tasdiqlangan',
    coreSections: 'Asosiy bo‘limlar tekshiruvi',
    hideSections: 'Bo‘limlarni yashirish',
    previewOg: 'OG rasmni ko‘rish',
    hideOg: 'OG rasmni yashirish',
    schemasLabel: 'JSON-LD sxemalar',
    schemaComplete: 'Course + Resource',
    schemaMissing: 'Sxema yetishmaydi',
    colRoute: 'Yo‘nalish',
    colStatus: 'Holat',
    colTitle: 'Title',
    colDesc: 'Description',
    colSchema: 'JSON-LD',
    errorFallback: 'SEO tekshiruvini yuklab bo‘lmadi.',
    viewRaw: 'Manbani ko‘rish',
    hideRaw: 'Yopish',
    copyRaw: 'Nusxalash',
    copiedRaw: 'Nusxalandi',
    rawSourceTitle: 'Jonli fayl manbasi',
    serpTitle: 'Google va Yandex Qidiruv Ko‘rinishi (SERP Preview)',
    serpSubtitle: 'Jonli HTML dan olingan haqiqiy title, description va canonical asosida qidiruv natijasi sinovi.',
    serpRouteLabel: 'Sahifa',
    serpHomeLabel: 'Bosh sahifa',
    serpRichSchemas: 'Aniqlangan JSON-LD',
    sitemapTableTitle: 'Sitemap Barcha URLlar Jonli Sinovi',
    sitemapTableSubtitle: 'sitemap.xml ichidagi barcha 4 til bo‘yicha har bir URL uchun jonli HTTP, meta, canonical va hreflang tekshiruvi.',
    filterAll: 'Barchasi',
    searchPlaceholder: 'URL yoki sarlavha bo‘yicha qidirish...',
    colCanonicalHreflang: 'Canonical / Hreflang',
    colLatency: 'Tezlik',
    colPreview: 'SERP',
    previewBtn: 'Ko‘rish',
    emptyFilterText: 'Tanlangan filtr bo‘yicha mos URL topilmadi.',
    resetFilters: 'Filtrni tozalash',
    sitemapSummaryPassed: 'URL me’yorda',
    verifyAllUrls: 'Barcha URLlarni tasdiqlash',
    stopVerify: 'To‘xtatish',
    verifyingProgress: 'Jonli tasdiqlanmoqda',
    verifyComplete: 'Barcha URLlar jonli tasdiqlandi',
    exportJson: 'JSON',
    exportCsv: 'CSV',
    recheckRow: 'Tekshirish',
    kpiHttpOk: '200 OK holat',
    kpiMetaVerified: 'Meta tasdiqlangan',
    kpiIssues: 'Ogohlantirish / Xato',
    kpiAvgLatency: 'O‘rtacha tezlik',
    metaChecklistHeading: 'Avtomatik tasdiqlangan meta teglar (9 band)',
    verifiedAtLabel: 'Tasdiqlangan',
    colActions: 'Amallar',
  },
  ru: {
    title: 'Монитор SEO и индексации в реальном времени',
    subtitle: 'Живая проверка мета-тегов, JSON-LD, robots.txt и sitemap для uz, ru, en и kaa.',
    summaryTitle: 'Статус SEO и индексации (4 языка)',
    summarySubtitle: 'Мониторинг мета-тегов и индексации в Google и Yandex по всем языкам.',
    openMonitor: 'Открыть SEO Монитор',
    runCheck: 'Проверить',
    checking: 'Проверка...',
    autoRefreshOn: 'Авто-обновление (30с): Вкл',
    autoRefreshOff: 'Авто-обновление (30с): Выкл',
    lastChecked: 'Последняя проверка',
    overallHealth: 'Общая оценка SEO',
    indexedLocales: 'Индексируемые языки',
    passedChecks: 'Пройдено проверок',
    warningsCount: 'Предупреждения',
    failedCount: 'Ошибки',
    globalIndexing: 'Глобальные файлы индексации',
    robotsLabel: 'Правила robots.txt',
    sitemapLabel: 'Карта sitemap.xml',
    urlsCount: 'URL',
    privateProtected: 'Приватные кабинеты скрыты',
    localeMatrixHeading: 'Проверка мета-тегов и индексации по 4 языкам',
    indexable: 'Индексируется',
    blocked: 'Заблокировано',
    badgeSuccess: 'Индексируется',
    badgeWarning: 'Предупреждение',
    badgeMissing: 'Нет мета-тега',
    badgeOptimal: 'В норме',
    metaTitle: 'Meta Title (30–60)',
    metaDesc: 'Meta Description (120–160)',
    missingMetaTitle: 'Отсутствующие мета-теги',
    warningsMetaTitle: 'Предупреждения мета-тегов',
    allMetaVerified: 'Все обязательные мета-теги и JSON-LD подтверждены',
    coreSections: 'Проверка основных разделов',
    hideSections: 'Скрыть разделы',
    previewOg: 'Показать OG-карту',
    hideOg: 'Скрыть OG-карту',
    schemasLabel: 'Схемы JSON-LD',
    schemaComplete: 'Course + Resource',
    schemaMissing: 'Нет схемы',
    colRoute: 'Маршрут',
    colStatus: 'Статус',
    colTitle: 'Title',
    colDesc: 'Description',
    colSchema: 'JSON-LD',
    errorFallback: 'Не удалось выполнить SEO-аудит.',
    viewRaw: 'Открыть исходник',
    hideRaw: 'Скрыть',
    copyRaw: 'Копировать',
    copiedRaw: 'Скопировано',
    rawSourceTitle: 'Живой исходник файла',
    serpTitle: 'Предпросмотр выдачи Google и Yandex (SERP)',
    serpSubtitle: 'Отображение сниппета на основе реальных title, description и canonical из живого HTML.',
    serpRouteLabel: 'Страница',
    serpHomeLabel: 'Главная',
    serpRichSchemas: 'Найдены JSON-LD',
    sitemapTableTitle: 'Живой тест всех URL из Sitemap',
    sitemapTableSubtitle: 'Проверка HTTP-статуса, мета-тегов, canonical и hreflang для каждого URL из sitemap.xml по 4 языкам.',
    filterAll: 'Все',
    searchPlaceholder: 'Поиск по URL или заголовку...',
    colCanonicalHreflang: 'Canonical / Hreflang',
    colLatency: 'Время',
    colPreview: 'SERP',
    previewBtn: 'Сниппет',
    emptyFilterText: 'По выбранным фильтрам URL не найдены.',
    resetFilters: 'Сбросить фильтры',
    sitemapSummaryPassed: 'URL в норме',
    verifyAllUrls: 'Подтвердить все URL',
    stopVerify: 'Остановить',
    verifyingProgress: 'Идёт авто-проверка',
    verifyComplete: 'Все URL подтверждены в реальном времени',
    exportJson: 'JSON',
    exportCsv: 'CSV',
    recheckRow: 'Проверить',
    kpiHttpOk: 'Статус 200 OK',
    kpiMetaVerified: 'Мета подтверждены',
    kpiIssues: 'Предупр. / Ошибки',
    kpiAvgLatency: 'Средняя скорость',
    metaChecklistHeading: 'Авто-проверка мета-тегов (9 пунктов)',
    verifiedAtLabel: 'Проверено',
    colActions: 'Действия',
  },
  en: {
    title: 'Real-Time SEO & Indexing Monitor',
    subtitle: 'Live meta tag, JSON-LD, robots.txt, sitemap, and OpenGraph validation across uz, ru, en, and kaa.',
    summaryTitle: '4-Language SEO & Indexing Health',
    summarySubtitle: 'Live Google & Yandex crawlability and meta tag validation across all 4 locales.',
    openMonitor: 'Open SEO Monitor',
    runCheck: 'Run Check',
    checking: 'Scanning...',
    autoRefreshOn: 'Auto-Refresh (30s): ON',
    autoRefreshOff: 'Auto-Refresh (30s): OFF',
    lastChecked: 'Last checked',
    overallHealth: 'Overall SEO Score',
    indexedLocales: 'Indexable Locales',
    passedChecks: 'Checks Passed',
    warningsCount: 'Warnings',
    failedCount: 'Failures',
    globalIndexing: 'Global Indexing Files',
    robotsLabel: 'robots.txt directives',
    sitemapLabel: 'sitemap.xml coverage',
    urlsCount: 'URLs',
    privateProtected: 'Private dashboards disallowed',
    localeMatrixHeading: 'Per-Language Meta Tag & Indexing Validation',
    indexable: 'Indexable',
    blocked: 'Blocked',
    badgeSuccess: 'Indexed',
    badgeWarning: 'Warning',
    badgeMissing: 'Missing Meta',
    badgeOptimal: 'Optimal',
    metaTitle: 'Meta Title (30–60c)',
    metaDesc: 'Meta Description (120–160c)',
    missingMetaTitle: 'Missing Meta Tags',
    warningsMetaTitle: 'Meta Tag Warnings',
    allMetaVerified: 'All required meta tags & JSON-LD verified',
    coreSections: 'Core Sections Audit',
    hideSections: 'Hide Core Sections',
    previewOg: 'Preview OG Card',
    hideOg: 'Hide OG Card',
    schemasLabel: 'JSON-LD Schemas',
    schemaComplete: 'Course + Resource',
    schemaMissing: 'Missing Schema',
    colRoute: 'Route',
    colStatus: 'Status',
    colTitle: 'Title',
    colDesc: 'Description',
    colSchema: 'JSON-LD',
    errorFallback: 'Unable to load live SEO audit.',
    viewRaw: 'View Raw',
    hideRaw: 'Hide',
    copyRaw: 'Copy',
    copiedRaw: 'Copied',
    rawSourceTitle: 'Live File Source',
    serpTitle: 'Google & Yandex SERP Snippet Preview',
    serpSubtitle: 'Simulated search result rendered from live SSR title, meta description, and canonical tags.',
    serpRouteLabel: 'Page',
    serpHomeLabel: 'Home',
    serpRichSchemas: 'Detected JSON-LD',
    sitemapTableTitle: 'Live Sitemap URL Validator',
    sitemapTableSubtitle: 'Every URL in sitemap.xml verified live for HTTP 200, title/description length, canonical, and hreflang.',
    filterAll: 'All',
    searchPlaceholder: 'Filter by route or title...',
    colCanonicalHreflang: 'Canonical / Hreflang',
    colLatency: 'Latency',
    colPreview: 'SERP',
    previewBtn: 'Preview',
    emptyFilterText: 'No sitemap URLs match the current filters.',
    resetFilters: 'Reset filters',
    sitemapSummaryPassed: 'URLs optimal',
    verifyAllUrls: 'Auto-Verify All URLs',
    stopVerify: 'Stop',
    verifyingProgress: 'Verifying live',
    verifyComplete: 'All URLs live-verified',
    exportJson: 'JSON',
    exportCsv: 'CSV',
    recheckRow: 'Re-verify',
    kpiHttpOk: '200 OK Status',
    kpiMetaVerified: 'Meta Verified',
    kpiIssues: 'Warnings / Fails',
    kpiAvgLatency: 'Avg Latency',
    metaChecklistHeading: 'Auto-Verified Meta Tag Checklist (9 checks)',
    verifiedAtLabel: 'Verified',
    colActions: 'Actions',
  },
  kaa: {
    title: 'Реал ўақыттағы SEO ҳәм Индекслеў Мониторы',
    subtitle: 'uz, ru, en ҳәм kaa тиллери ушын жанлы мета-тег, JSON-LD, robots.txt ҳәм sitemap тексериўи.',
    summaryTitle: '4 Тилли SEO ҳәм Индекслеў Ҳалаты',
    summarySubtitle: 'Google ҳәм Yandex ушын барлық тиллердеги мета-теглер қадағалаўы.',
    openMonitor: 'SEO Мониторды ашыў',
    runCheck: 'Тексериў',
    checking: 'Тексерилмекте...',
    autoRefreshOn: 'Авто-жаңалаў (30с): Қосыўлы',
    autoRefreshOff: 'Авто-жаңалаў (30с): Өширилген',
    lastChecked: 'Соңғы тексериў',
    overallHealth: 'Улыўма SEO баҳасы',
    indexedLocales: 'Индексленетуғын тиллер',
    passedChecks: 'Өткен тексериўлер',
    warningsCount: 'Ескертиў',
    failedCount: 'Қәтелер',
    globalIndexing: 'Глобал Индекслеў Файллары',
    robotsLabel: 'robots.txt қағыйдалары',
    sitemapLabel: 'sitemap.xml картасы',
    urlsCount: 'URL',
    privateProtected: 'Жеке кабинетлер қорғалған',
    localeMatrixHeading: '4 Тил Бойынша Мета-тег ҳәм Индекслеў Тексериўи',
    indexable: 'Индексленеди',
    blocked: 'Шекленген',
    badgeSuccess: 'Индекске таяр',
    badgeWarning: 'Ескертиў',
    badgeMissing: 'Мета-тег жоқ',
    badgeOptimal: 'Нормада',
    metaTitle: 'Meta Title (30–60)',
    metaDesc: 'Meta Description (120–160)',
    missingMetaTitle: 'Жетиспейтуғын мета-теглер',
    warningsMetaTitle: 'Мета ескертиўлер',
    allMetaVerified: 'Барлық зәрүр мета-теглер ҳәм JSON-LD тастыйықланған',
    coreSections: 'Тийкарғы бөлимлер тексериўи',
    hideSections: 'Бөлимлерди жасырыў',
    previewOg: 'OG сүўретти көриў',
    hideOg: 'OG сүўретти жасырыў',
    schemasLabel: 'JSON-LD схемалар',
    schemaComplete: 'Course + Resource',
    schemaMissing: 'Схема жоқ',
    colRoute: 'Бағдар',
    colStatus: 'Ҳалат',
    colTitle: 'Title',
    colDesc: 'Description',
    colSchema: 'JSON-LD',
    errorFallback: 'SEO тексериўин жүклеп болмады.',
    viewRaw: 'Деректи көриў',
    hideRaw: 'Жабыў',
    copyRaw: 'Көшириў',
    copiedRaw: 'Көширилди',
    rawSourceTitle: 'Жанлы файл дереги',
    serpTitle: 'Google ҳәм Yandex Излеў Көриниси (SERP Preview)',
    serpSubtitle: 'Жанлы HTML дағы ҳақыйқый title, description ҳәм canonical тийкарындағы излеў нәтийжеси.',
    serpRouteLabel: 'Бет',
    serpHomeLabel: 'Бас бет',
    serpRichSchemas: 'Анықланған JSON-LD',
    sitemapTableTitle: 'Sitemap Барлық URLлар Жанлы Сынаўы',
    sitemapTableSubtitle: 'sitemap.xml ишиндеги 4 тил бойынша ҳәр бир URL ушын HTTP, мета, canonical ҳәм hreflang тексериўи.',
    filterAll: 'Барлығы',
    searchPlaceholder: 'URL яки атама бойынша излеў...',
    colCanonicalHreflang: 'Canonical / Hreflang',
    colLatency: 'Ўақыт',
    colPreview: 'SERP',
    previewBtn: 'Көриў',
    emptyFilterText: 'Танланған фильтр бойынша URL табылмады.',
    resetFilters: 'Фильтрди тазалаў',
    sitemapSummaryPassed: 'URL нормада',
    verifyAllUrls: 'Барлық URLларды тастыйықлаў',
    stopVerify: 'Тоқтатыў',
    verifyingProgress: 'Жанлы тастыйықланбақта',
    verifyComplete: 'Барлық URLлар жанлы тастыйықланды',
    exportJson: 'JSON',
    exportCsv: 'CSV',
    recheckRow: 'Тексериў',
    kpiHttpOk: '200 OK ҳалат',
    kpiMetaVerified: 'Мета тастыйықланған',
    kpiIssues: 'Ескертиў / Қәте',
    kpiAvgLatency: 'Орташа тезлик',
    metaChecklistHeading: 'Авто-тастыйықланған мета-теглер (9 бәнт)',
    verifiedAtLabel: 'Тастыйықланған',
    colActions: 'Әмеллер',
  },
};

export function LivePulseDot({
  status,
  size = 'sm',
}: {
  status: SeoCheckStatus;
  size?: 'xs' | 'sm';
}) {
  const halo =
    status === 'pass'
      ? 'bg-emerald-400'
      : status === 'warn'
        ? 'bg-amber-400'
        : 'bg-rose-400';
  const core =
    status === 'pass'
      ? 'bg-emerald-500'
      : status === 'warn'
        ? 'bg-amber-500'
        : 'bg-rose-600';
  const dim = size === 'xs' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span className={`relative inline-flex ${dim} shrink-0`} aria-hidden="true">
      <span
        className={`motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full ${halo} opacity-60`}
      />
      <span className={`relative inline-flex rounded-full ${dim} ${core}`} />
    </span>
  );
}

function StatusIcon({
  status,
  className = 'w-4 h-4',
}: {
  status: SeoCheckStatus;
  className?: string;
}) {
  if (status === 'pass') return <CheckCircle2 className={`${className} text-emerald-600 shrink-0`} />;
  if (status === 'warn') return <AlertTriangle className={`${className} text-amber-500 shrink-0`} />;
  return <AlertCircle className={`${className} text-rose-600 shrink-0`} />;
}

function statusBadgeClasses(status: SeoCheckStatus): string {
  if (status === 'pass') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (status === 'warn') return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-rose-50 text-rose-800 border-rose-200';
}

function StatusBadge({
  status,
  label,
  pulse = false,
}: {
  status: SeoCheckStatus;
  label: string;
  pulse?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold whitespace-nowrap ${statusBadgeClasses(status)}`}
    >
      {pulse ? (
        <LivePulseDot status={status} size="xs" />
      ) : (
        <StatusIcon status={status} className="w-3 h-3" />
      )}
      <span>{label}</span>
    </span>
  );
}

function getLocaleMetaDiagnostics(loc: LocaleSeoAuditResult): {
  missingTags: string[];
  warningTags: string[];
} {
  const missingTags: string[] = [];
  const warningTags: string[] = [];

  if (!loc.isIndexable) missingTags.push('robots: noindex');
  if (!loc.htmlLangMatch) missingTags.push(`<html lang="${loc.lang}">`);
  if (!loc.title) missingTags.push('<title>');
  else if (loc.titleStatus === 'fail') missingTags.push(`title (${loc.titleLength}c)`);
  else if (loc.titleStatus === 'warn') warningTags.push(`title (${loc.titleLength}c)`);

  if (!loc.description) missingTags.push('meta:description');
  else if (loc.descriptionStatus === 'fail') missingTags.push(`description (${loc.descriptionLength}c)`);
  else if (loc.descriptionStatus === 'warn') warningTags.push(`description (${loc.descriptionLength}c)`);

  if (!loc.hasCanonical) missingTags.push('rel="canonical"');
  if (loc.missingHreflangs.length > 0) {
    missingTags.push(`hreflang (${loc.missingHreflangs.join(', ')})`);
  }
  if (!loc.ogLocale) warningTags.push('og:locale');
  if (!loc.ogImage) missingTags.push('og:image');
  if (loc.twitterCard !== 'summary_large_image') warningTags.push('twitter:card');
  if (!loc.geoRegion) warningTags.push('geo.region');
  if (!loc.contentLanguage) warningTags.push('content-language');
  if (loc.missingJsonLdTypes.length > 0) {
    missingTags.push(`JSON-LD (${loc.missingJsonLdTypes.join(', ')})`);
  }
  if (loc.jsonLdParseErrors > 0) {
    missingTags.push(`JSON-LD syntax (${loc.jsonLdParseErrors})`);
  }
  if (!loc.hasVisibleFaq) warningTags.push('Visible FAQ');
  if (loc.ogImageCheck.status === 'fail') missingTags.push('OG PNG card');

  for (const sec of loc.coreSections) {
    if (sec.status === 'fail') {
      missingTags.push(`${sec.path} (${sec.issues[0] || 'error'})`);
    } else if (sec.status === 'warn') {
      warningTags.push(`${sec.path} (${sec.issues[0] || 'warn'})`);
    }
  }

  return { missingTags, warningTags };
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

interface SeoSummaryCardProps {
  lang: AppLanguage;
  report: FullSeoAuditReport | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenMonitor: () => void;
}

export const SeoSummaryCard: React.FC<SeoSummaryCardProps> = ({
  lang,
  report,
  loading,
  error,
  onRefresh,
  onOpenMonitor,
}) => {
  const copy = SEO_WIDGET_COPY[lang] || SEO_WIDGET_COPY.en;

  const getStatusText = (status: SeoCheckStatus) =>
    status === 'pass'
      ? copy.badgeSuccess
      : status === 'warn'
        ? copy.badgeWarning
        : copy.badgeMissing;

  return (
    <div
      id="superadmin-seo-summary-card"
      className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-base text-slate-900">
                {copy.summaryTitle}
              </h3>
              {report && (
                <StatusBadge
                  status={report.overallStatus}
                  label={`${getStatusText(report.overallStatus)} · ${report.overallScore}%`}
                  pulse
                />
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{copy.summarySubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? copy.checking : copy.runCheck}</span>
          </button>
          <button
            type="button"
            id="btn-open-seo-monitor"
            onClick={onOpenMonitor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <span>{copy.openMonitor}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <LivePulseDot status="fail" />
          <span>{error || copy.errorFallback}</span>
        </div>
      )}

      {!report && loading && (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500 font-semibold">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span>{copy.checking}</span>
        </div>
      )}

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500">{copy.overallHealth}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-display font-black text-2xl text-slate-900 tabular-nums">
                  {report.overallScore}%
                </span>
                <LivePulseDot status={report.overallStatus} />
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500">{copy.indexedLocales}</div>
              <div className="mt-1 font-display font-black text-2xl text-slate-900 tabular-nums">
                {report.summary.indexedLocales}/{report.summary.totalLocales}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500">{copy.robotsLabel}</div>
              <div className="mt-1.5">
                <StatusBadge
                  status={report.robots.status}
                  label={`HTTP ${report.robots.httpStatus || 'ERR'}`}
                  pulse={report.robots.status !== 'pass'}
                />
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500">{copy.sitemapLabel}</div>
              <div className="mt-1.5">
                <StatusBadge
                  status={report.sitemap.status}
                  label={`${report.sitemap.passedUrls ?? report.sitemap.totalUrls}/${report.sitemap.totalUrls} ${copy.urlsCount}`}
                  pulse={report.sitemap.status !== 'pass'}
                />
              </div>
            </div>
          </div>

          {/* 4-Locale Quick Strip with live dots & color-coded status badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {report.locales.map((loc) => {
              const meta = LOCALE_META[loc.lang];
              return (
                <div
                  key={loc.lang}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-colors ${
                    loc.status === 'fail'
                      ? 'border-rose-200 bg-rose-50/40'
                      : loc.status === 'warn'
                        ? 'border-amber-200 bg-amber-50/40'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <LivePulseDot status={loc.status} size="xs" />
                      <span className="text-xs font-black text-slate-900">{meta.code}</span>
                      <span className="text-[11px] text-slate-500 truncate">{meta.nativeName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {loc.score}% · {loc.titleLength}c / {loc.descriptionLength}c
                    </div>
                  </div>
                  <StatusBadge status={loc.status} label={getStatusText(loc.status)} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface SeoMonitorPanelProps {
  lang: AppLanguage;
  report: FullSeoAuditReport | null;
  loading: boolean;
  error: string | null;
  autoRefresh: boolean;
  countdownSec: number;
  onToggleAutoRefresh: () => void;
  onRunCheck: () => void;
}

export const SeoMonitorPanel: React.FC<SeoMonitorPanelProps> = ({
  lang,
  report,
  loading,
  error,
  autoRefresh,
  countdownSec,
  onToggleAutoRefresh,
  onRunCheck,
}) => {
  const copy = SEO_WIDGET_COPY[lang] || SEO_WIDGET_COPY.en;
  const [expandedLocale, setExpandedLocale] = useState<SeoLangCode | null>('uz');
  const [previewOgLang, setPreviewOgLang] = useState<SeoLangCode | null>(null);
  const [rawSourceTab, setRawSourceTab] = useState<'robots' | 'sitemap' | null>(null);
  const [copiedSource, setCopiedSource] = useState(false);

  // SERP Preview interactive state
  const [serpEngine, setSerpEngine] = useState<'google' | 'yandex'>('google');
  const [serpLang, setSerpLang] = useState<SeoLangCode>('uz');
  const [serpSection, setSerpSection] = useState<string>('home');

  // Sitemap 56-URL Explorer filters & live auto-verification state
  const [sitemapLangFilter, setSitemapLangFilter] = useState<'all' | SeoLangCode>('all');
  const [sitemapStatusFilter, setSitemapStatusFilter] = useState<'all' | SeoCheckStatus>('all');
  const [sitemapQuery, setSitemapQuery] = useState('');
  const [expandedSitemapPath, setExpandedSitemapPath] = useState<string | null>(null);
  const [overridesByPath, setOverridesByPath] = useState<Record<string, SitemapUrlAuditEntry>>({});
  const [recheckingPaths, setRecheckingPaths] = useState<Record<string, boolean>>({});
  const [verifyState, setVerifyState] = useState<{
    running: boolean;
    completed: number;
    total: number;
    currentPaths: string[];
    completedAt: string | null;
    error: string | null;
  }>({
    running: false,
    completed: 0,
    total: 0,
    currentPaths: [],
    completedAt: null,
    error: null,
  });
  const verifyAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setOverridesByPath({});
  }, [report?.checkedAt]);

  useEffect(() => {
    return () => {
      verifyAbortRef.current?.abort();
    };
  }, []);

  const sitemapEntries: SitemapUrlAuditEntry[] = useMemo(() => {
    const base = report?.sitemap.entries ?? [];
    if (Object.keys(overridesByPath).length === 0) return base;
    return base.map((entry) => overridesByPath[entry.path] ?? entry);
  }, [overridesByPath, report?.sitemap.entries]);

  const sitemapLiveStats = useMemo(() => {
    const total = sitemapEntries.length;
    const http200 = sitemapEntries.filter((e) => e.httpStatus === 200).length;
    const metaVerified = sitemapEntries.filter((e) => e.status === 'pass').length;
    const warns = sitemapEntries.filter((e) => e.status === 'warn').length;
    const fails = sitemapEntries.filter((e) => e.status === 'fail').length;
    const avgLatency =
      total > 0
        ? Math.round(sitemapEntries.reduce((sum, e) => sum + e.latencyMs, 0) / total)
        : 0;
    const status: SeoCheckStatus =
      fails > 0 ? 'fail' : warns > 0 ? 'warn' : total > 0 ? 'pass' : 'warn';
    return { total, http200, metaVerified, warns, fails, avgLatency, status };
  }, [sitemapEntries]);

  const handleStopAutoVerify = () => {
    verifyAbortRef.current?.abort();
    verifyAbortRef.current = null;
    setVerifyState((prev) => ({ ...prev, running: false, currentPaths: [] }));
  };

  const handleAutoVerifyAll = async () => {
    const paths = sitemapEntries.map((e) => e.path).filter((p) => p.startsWith('/'));
    if (paths.length === 0 || verifyState.running) return;

    verifyAbortRef.current?.abort();
    const controller = new AbortController();
    verifyAbortRef.current = controller;

    setVerifyState({
      running: true,
      completed: 0,
      total: paths.length,
      currentPaths: [],
      completedAt: null,
      error: null,
    });

    const BATCH_SIZE = 4;
    let done = 0;

    try {
      for (let i = 0; i < paths.length; i += BATCH_SIZE) {
        if (controller.signal.aborted) break;
        const batch = paths.slice(i, i + BATCH_SIZE);
        setVerifyState((prev) => ({
          ...prev,
          currentPaths: batch,
        }));

        const res = await verifySeoBatchApi(batch, controller.signal);
        if (controller.signal.aborted) break;

        setOverridesByPath((prev) => {
          const next = { ...prev };
          for (const item of res.entries) {
            next[item.path] = item;
          }
          return next;
        });

        done += batch.length;
        setVerifyState((prev) => ({
          ...prev,
          completed: done,
        }));
      }

      if (!controller.signal.aborted) {
        setVerifyState((prev) => ({
          ...prev,
          running: false,
          currentPaths: [],
          completedAt: new Date().toISOString(),
        }));
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setVerifyState((prev) => ({
        ...prev,
        running: false,
        currentPaths: [],
        error: err instanceof Error ? err.message : copy.errorFallback,
      }));
    } finally {
      if (verifyAbortRef.current === controller) {
        verifyAbortRef.current = null;
      }
    }
  };

  const handleReverifySingle = async (path: string) => {
    if (recheckingPaths[path]) return;
    setRecheckingPaths((prev) => ({ ...prev, [path]: true }));
    try {
      const res = await verifySeoBatchApi([path]);
      if (res.entries[0]) {
        setOverridesByPath((prev) => ({
          ...prev,
          [path]: res.entries[0],
        }));
      }
    } catch (err) {
      setVerifyState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : copy.errorFallback,
      }));
    } finally {
      setRecheckingPaths((prev) => {
        const next = { ...prev };
        delete next[path];
        return next;
      });
    }
  };

  const handleExportReport = (format: 'json' | 'csv') => {
    if (sitemapEntries.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

    const triggerDownload = (content: string, mime: string, filename: string) => {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    if (format === 'json') {
      const payload = {
        exportedAt: new Date().toISOString(),
        summary: {
          totalUrls: sitemapLiveStats.total,
          http200Count: sitemapLiveStats.http200,
          metaVerifiedCount: sitemapLiveStats.metaVerified,
          warnings: sitemapLiveStats.warns,
          failed: sitemapLiveStats.fails,
          avgLatencyMs: sitemapLiveStats.avgLatency,
        },
        entries: sitemapEntries,
      };
      triggerDownload(
        JSON.stringify(payload, null, 2),
        'application/json;charset=utf-8',
        `notiq-kids-seo-verification-${stamp}.json`
      );
      return;
    }

    const escapeCsv = (raw: unknown): string => {
      let str = String(raw ?? '');
      if (/^[=+\-@\t\r]/.test(str)) {
        str = `'${str}`;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Path',
      'Language',
      'Section',
      'HTTP Status',
      'Overall Status',
      'Indexable',
      'HTML Lang Match',
      'Title Length',
      'Title',
      'Description Length',
      'Description',
      'Canonical OK',
      'Hreflang Count',
      'OG Locale',
      'Twitter Card',
      'JSON-LD Types',
      'Latency (ms)',
      'Verified At',
      'Issues',
    ];

    const rows = sitemapEntries.map((e) =>
      [
        e.path,
        e.lang,
        e.section,
        e.httpStatus,
        e.status,
        e.isIndexable ? 'YES' : 'NO',
        e.htmlLangMatch ? 'YES' : 'NO',
        e.titleLength,
        e.title,
        e.descriptionLength,
        e.description,
        e.hasCanonical ? 'YES' : 'NO',
        e.hreflangCount,
        e.ogLocale || '',
        e.twitterCard || '',
        e.jsonLdTypes.join('; '),
        e.latencyMs,
        e.verifiedAt || report?.checkedAt || '',
        e.issues.join('; '),
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = `\uFEFF${[headers.map(escapeCsv).join(','), ...rows].join('\r\n')}`;
    triggerDownload(
      csvContent,
      'text/csv;charset=utf-8',
      `notiq-kids-seo-verification-${stamp}.csv`
    );
  };

  const serpOptionsForLang = useMemo(() => {
    const forLang = sitemapEntries.filter((e) => e.lang === serpLang);
    if (forLang.length > 0) return forLang;
    const loc = report?.locales.find((l) => l.lang === serpLang);
    if (!loc) return [];
    return [
      {
        url: loc.canonicalUrl || `https://notiq-kids.uz${loc.path}`,
        path: loc.path,
        lang: loc.lang,
        section: 'home',
        lastmod: null,
        priority: '1.0',
        changefreq: 'daily',
        httpStatus: loc.httpStatus,
        status: loc.status,
        title: loc.title,
        titleLength: loc.titleLength,
        titleStatus: loc.titleStatus,
        description: loc.description,
        descriptionLength: loc.descriptionLength,
        descriptionStatus: loc.descriptionStatus,
        canonicalUrl: loc.canonicalUrl,
        hasCanonical: loc.hasCanonical,
        hasHreflangSelf: loc.missingHreflangs.length === 0,
        hreflangCount: loc.hreflangsFound.length,
        isIndexable: loc.isIndexable,
        jsonLdTypes: loc.jsonLdTypes,
        latencyMs: loc.latencyMs,
        issues: loc.issues,
      },
    ];
  }, [report?.locales, serpLang, sitemapEntries]);

  const activeSerpEntry = useMemo(() => {
    return (
      serpOptionsForLang.find((e) => e.section === serpSection) ||
      serpOptionsForLang[0] ||
      null
    );
  }, [serpOptionsForLang, serpSection]);

  const filteredSitemapEntries = useMemo(() => {
    const q = sitemapQuery.trim().toLowerCase();
    return sitemapEntries.filter((entry) => {
      if (sitemapLangFilter !== 'all' && entry.lang !== sitemapLangFilter) return false;
      if (sitemapStatusFilter !== 'all' && entry.status !== sitemapStatusFilter) return false;
      if (
        q &&
        !entry.path.toLowerCase().includes(q) &&
        !entry.title.toLowerCase().includes(q) &&
        !entry.issues.some((iss) => iss.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [sitemapEntries, sitemapLangFilter, sitemapStatusFilter, sitemapQuery]);

  const handleCopyRaw = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted iframe
    }
  };

  const getStatusText = (status: SeoCheckStatus) =>
    status === 'pass'
      ? copy.badgeSuccess
      : status === 'warn'
        ? copy.badgeWarning
        : copy.badgeMissing;

  return (
    <div id="superadmin-seo-monitor-panel" className="space-y-5">
      {/* Control Header */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <Globe2 className="w-4 h-4" />
                <span>UZ · RU · EN · KAA</span>
              </div>
              {report && (
                <StatusBadge
                  status={report.overallStatus}
                  label={`${getStatusText(report.overallStatus)} · ${report.overallScore}%`}
                  pulse
                />
              )}
            </div>
            <h2 className="font-display font-black text-lg sm:text-xl text-slate-900">
              {copy.title}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              id="btn-seo-auto-refresh"
              onClick={onToggleAutoRefresh}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                autoRefresh
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${
                  autoRefresh ? 'text-emerald-600 motion-safe:animate-pulse' : 'text-slate-400'
                }`}
              />
              <span>{autoRefresh ? copy.autoRefreshOn : copy.autoRefreshOff}</span>
              {autoRefresh && (
                <span className="font-mono text-[11px] bg-emerald-200/70 text-emerald-900 px-1.5 py-0.5 rounded-md tabular-nums">
                  {countdownSec}s
                </span>
              )}
            </button>

            <button
              type="button"
              id="btn-seo-run-check"
              onClick={onRunCheck}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? copy.checking : copy.runCheck}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <LivePulseDot status="fail" />
            <span>{error || copy.errorFallback}</span>
          </div>
        )}

        {!report && loading && (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            <span className="text-xs font-semibold">{copy.checking}</span>
          </div>
        )}

        {report && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[11px] font-semibold text-slate-500">{copy.overallHealth}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                  {report.overallScore}%
                </span>
                <LivePulseDot status={report.overallStatus} />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="text-[11px] font-semibold text-slate-500">{copy.indexedLocales}</div>
              <div className="mt-1 font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {report.summary.indexedLocales}/{report.summary.totalLocales}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
              <div className="text-[11px] font-semibold text-emerald-700">{copy.passedChecks}</div>
              <div className="mt-1 font-display font-black text-2xl sm:text-3xl text-emerald-800 tabular-nums">
                {report.summary.passed}/{report.summary.totalChecks}
              </div>
            </div>

            <div
              className={`p-4 rounded-2xl border ${
                report.summary.failed > 0
                  ? 'bg-rose-50/80 border-rose-200'
                  : report.summary.warnings > 0
                    ? 'bg-amber-50/80 border-amber-200'
                    : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                {(report.summary.failed > 0 || report.summary.warnings > 0) && (
                  <LivePulseDot status={report.summary.failed > 0 ? 'fail' : 'warn'} size="xs" />
                )}
                <span>
                  {copy.warningsCount} / {copy.failedCount}
                </span>
              </div>
              <div className="mt-1 font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                <span className={report.summary.warnings > 0 ? 'text-amber-700' : 'text-slate-900'}>
                  {report.summary.warnings}
                </span>{' '}
                /{' '}
                <span className={report.summary.failed > 0 ? 'text-rose-600' : 'text-slate-900'}>
                  {report.summary.failed}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 col-span-2 md:col-span-1">
              <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{copy.lastChecked}</span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatTime(report.checkedAt)}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">{report.durationMs} ms</div>
            </div>
          </div>
        )}
      </div>

      {report && (
        <>
          {/* Global Indexing Files: robots.txt + sitemap.xml */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-500 px-1">
              {copy.globalIndexing}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* robots.txt */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div>
                      <div className="font-bold text-sm text-slate-900">{copy.robotsLabel}</div>
                      <div className="text-[11px] font-mono text-slate-500">{report.robots.url}</div>
                    </div>
                  </div>
                  <StatusBadge
                    status={report.robots.status}
                    label={`HTTP ${report.robots.httpStatus || 'ERR'}`}
                    pulse={report.robots.status !== 'pass'}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <StatusIcon status={report.robots.hasGooglebot ? 'pass' : 'fail'} className="w-3.5 h-3.5" />
                    <span>Googlebot</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <StatusIcon status={report.robots.hasYandex ? 'pass' : 'fail'} className="w-3.5 h-3.5" />
                    <span>Yandex</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <StatusIcon status={report.robots.hasSitemapDirective ? 'pass' : 'fail'} className="w-3.5 h-3.5" />
                    <span>Sitemap URL</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <StatusIcon status={report.robots.disallowsPrivateRoutes ? 'pass' : 'warn'} className="w-3.5 h-3.5" />
                    <span>{copy.privateProtected}</span>
                  </div>
                </div>

                {report.robots.rawContent && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {report.robots.latencyMs} ms
                    </span>
                    <button
                      type="button"
                      id="btn-view-raw-robots"
                      onClick={() =>
                        setRawSourceTab((prev) => (prev === 'robots' ? null : 'robots'))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer whitespace-nowrap"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{rawSourceTab === 'robots' ? copy.hideRaw : copy.viewRaw}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* sitemap.xml */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <FileCode2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-sm text-slate-900">{copy.sitemapLabel}</div>
                      <div className="text-[11px] font-mono text-slate-500">{report.sitemap.url}</div>
                    </div>
                  </div>
                  <StatusBadge
                    status={report.sitemap.status}
                    label={`${report.sitemap.passedUrls ?? report.sitemap.totalUrls}/${report.sitemap.totalUrls} ${copy.urlsCount}`}
                    pulse={report.sitemap.status !== 'pass'}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <StatusIcon
                      status={report.sitemap.missingLangs.length === 0 ? 'pass' : 'fail'}
                      className="w-3.5 h-3.5"
                    />
                    <span>
                      Locales: {report.sitemap.coveredLangs.map((l) => l.toUpperCase()).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusIcon status={report.sitemap.hasHreflangLinks ? 'pass' : 'warn'} className="w-3.5 h-3.5" />
                    <span>xhtml:link hreflang</span>
                  </div>
                </div>

                {report.sitemap.rawContent && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {report.sitemap.latencyMs} ms
                    </span>
                    <button
                      type="button"
                      id="btn-view-raw-sitemap"
                      onClick={() =>
                        setRawSourceTab((prev) => (prev === 'sitemap' ? null : 'sitemap'))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer whitespace-nowrap"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{rawSourceTab === 'sitemap' ? copy.hideRaw : copy.viewRaw}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Expandable Raw Source Inspector for robots.txt & sitemap.xml */}
            {rawSourceTab && (
              <div
                id="seo-raw-source-viewer"
                className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">{copy.rawSourceTitle}</span>
                    <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-900 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setRawSourceTab('robots')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          rawSourceTab === 'robots'
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        /robots.txt
                      </button>
                      <button
                        type="button"
                        onClick={() => setRawSourceTab('sitemap')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          rawSourceTab === 'sitemap'
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        /sitemap.xml
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyRaw(
                          rawSourceTab === 'robots'
                            ? report.robots.rawContent || ''
                            : report.sitemap.rawContent || ''
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                    >
                      {copiedSource ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedSource ? copy.copiedRaw : copy.copyRaw}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRawSourceTab(null)}
                      aria-label={copy.hideRaw}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <pre className="p-4 text-[11px] leading-relaxed font-mono text-slate-200 overflow-x-auto max-h-80 whitespace-pre">
                  <code>
                    {rawSourceTab === 'robots'
                      ? report.robots.rawContent || ''
                      : report.sitemap.rawContent || ''}
                  </code>
                </pre>
              </div>
            )}
          </div>

          {/* Interactive Google & Yandex SERP Snippet Preview */}
          {activeSerpEntry && (
            <div
              id="seo-serp-preview-section"
              className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {copy.serpTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{copy.serpSubtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Search Engine Switcher */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      id="btn-serp-google"
                      onClick={() => setSerpEngine('google')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        serpEngine === 'google'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Google
                    </button>
                    <button
                      type="button"
                      id="btn-serp-yandex"
                      onClick={() => setSerpEngine('yandex')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        serpEngine === 'yandex'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Yandex
                    </button>
                  </div>

                  {/* Locale Switcher */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                    {(['uz', 'ru', 'en', 'kaa'] as SeoLangCode[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSerpLang(code)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          serpLang === code
                            ? 'bg-white text-indigo-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {code.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {/* Section Selector */}
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <span className="sr-only">{copy.serpRouteLabel}</span>
                    <select
                      id="serp-route-select"
                      value={activeSerpEntry.section}
                      onChange={(e) => setSerpSection(e.target.value)}
                      className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    >
                      {serpOptionsForLang.map((opt) => (
                        <option key={opt.path} value={opt.section}>
                          {opt.section === 'home' ? `/${opt.lang} (${copy.serpHomeLabel})` : opt.path}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {/* Realistic SERP Card + Character Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 bg-slate-50/40 flex flex-col justify-between gap-3">
                  {serpEngine === 'google' ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-amber-500 text-white font-display font-black text-xs flex items-center justify-center shrink-0">
                          N
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 leading-tight">
                            Notiq-Kids
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">
                            {(activeSerpEntry.canonicalUrl || activeSerpEntry.url).replace(
                              /^https?:\/\//,
                              ''
                            )}
                          </div>
                        </div>
                      </div>
                      <h4 className="text-lg font-medium text-[#1a0dab] leading-snug break-words">
                        {activeSerpEntry.title || '—'}
                      </h4>
                      <p className="text-sm text-[#4d5156] leading-relaxed break-words">
                        {activeSerpEntry.description || '—'}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{LOCALE_META[serpLang].region}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{activeSerpEntry.path}</span>
                        {activeSerpEntry.jsonLdTypes.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {copy.serpRichSchemas}: {activeSerpEntry.jsonLdTypes.slice(0, 4).join(', ')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md bg-rose-600 text-white font-display font-black text-[10px] flex items-center justify-center shrink-0">
                          N
                        </div>
                        <span className="text-xs font-bold text-slate-800">Notiq-Kids</span>
                        <span className="text-[11px] text-emerald-700 font-mono truncate">
                          › {activeSerpEntry.path.replace(/^\//, '').replace(/\//g, ' › ')}
                        </span>
                      </div>
                      <h4 className="text-lg font-semibold text-[#0c4da2] leading-snug break-words">
                        {activeSerpEntry.title || '—'}
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed break-words">
                        {activeSerpEntry.description || '—'}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>Yandex · {LOCALE_META[serpLang].region}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeSerpEntry.isIndexable ? copy.indexable : copy.blocked}</span>
                        {activeSerpEntry.priority && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              priority {activeSerpEntry.priority}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Length Meters */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3.5 flex flex-col justify-center">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-700">{copy.metaTitle}</span>
                      <StatusBadge
                        status={activeSerpEntry.titleStatus}
                        label={`${activeSerpEntry.titleLength} / 60`}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          activeSerpEntry.titleStatus === 'pass'
                            ? 'bg-emerald-500'
                            : activeSerpEntry.titleStatus === 'warn'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.round((activeSerpEntry.titleLength / 60) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-700">{copy.metaDesc}</span>
                      <StatusBadge
                        status={activeSerpEntry.descriptionStatus}
                        label={`${activeSerpEntry.descriptionLength} / 160`}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          activeSerpEntry.descriptionStatus === 'pass'
                            ? 'bg-emerald-500'
                            : activeSerpEntry.descriptionStatus === 'warn'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((activeSerpEntry.descriptionLength / 160) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                    <span>HTTP {activeSerpEntry.httpStatus || 'ERR'}</span>
                    <span>hreflang: {activeSerpEntry.hreflangCount}</span>
                    <span>{activeSerpEntry.latencyMs}ms</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Live Sitemap 56-URL Auto-Verifier & Expandable Meta Checklist */}
          {sitemapEntries.length > 0 && (
            <div
              id="seo-sitemap-url-validator"
              className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"
            >
              {/* Top Header + Primary Auto-Verify & Export Controls */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {copy.sitemapTableTitle}
                    </h3>
                    <StatusBadge
                      status={sitemapLiveStats.status}
                      label={`${sitemapLiveStats.metaVerified}/${sitemapLiveStats.total} ${copy.sitemapSummaryPassed}`}
                      pulse={sitemapLiveStats.status !== 'pass' || verifyState.running}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{copy.sitemapTableSubtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {verifyState.running ? (
                    <button
                      type="button"
                      id="btn-stop-auto-verify-sitemap"
                      onClick={handleStopAutoVerify}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>{copy.stopVerify}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      id="btn-auto-verify-sitemap"
                      onClick={() => void handleAutoVerifyAll()}
                      disabled={loading || sitemapEntries.length === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{copy.verifyAllUrls}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    id="btn-export-seo-json"
                    onClick={() => handleExportReport('json')}
                    disabled={verifyState.running}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{copy.exportJson}</span>
                  </button>

                  <button
                    type="button"
                    id="btn-export-seo-csv"
                    onClick={() => handleExportReport('csv')}
                    disabled={verifyState.running}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{copy.exportCsv}</span>
                  </button>
                </div>
              </div>

              {/* Live Batch Auto-Verification Progress Bar */}
              {(verifyState.running || verifyState.completedAt || verifyState.error) && (
                <div
                  id="seo-auto-verify-progress"
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    verifyState.error
                      ? 'bg-rose-50 border-rose-200'
                      : verifyState.running
                        ? 'bg-indigo-50/70 border-indigo-200'
                        : 'bg-emerald-50/70 border-emerald-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      {verifyState.running ? (
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />
                      ) : verifyState.error ? (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                      <span>
                        {verifyState.error
                          ? verifyState.error
                          : verifyState.running
                            ? copy.verifyingProgress
                            : copy.verifyComplete}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-slate-700 tabular-nums">
                      <span>
                        {verifyState.completed}/{verifyState.total || sitemapLiveStats.total}
                      </span>
                      <span>
                        (
                        {Math.round(
                          ((verifyState.completed || 0) /
                            Math.max(1, verifyState.total || sitemapLiveStats.total)) *
                            100
                        )}
                        %)
                      </span>
                      {verifyState.completedAt && !verifyState.running && (
                        <span className="text-slate-500">
                          · {formatTime(verifyState.completedAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-white/90 border border-slate-200/70 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        verifyState.error
                          ? 'bg-rose-500'
                          : verifyState.running
                            ? 'bg-indigo-600'
                            : 'bg-emerald-500'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((verifyState.completed || 0) /
                              Math.max(1, verifyState.total || sitemapLiveStats.total)) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>

                  {verifyState.running && verifyState.currentPaths.length > 0 && (
                    <div className="text-[11px] font-mono text-indigo-700 truncate">
                      {verifyState.currentPaths.join('  ·  ')}
                    </div>
                  )}
                </div>
              )}

              {/* 4-Card Live Verification KPI Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-semibold text-slate-500">{copy.kpiHttpOk}</div>
                  <div className="mt-1 font-display font-black text-xl text-slate-900 tabular-nums">
                    {sitemapLiveStats.http200}/{sitemapLiveStats.total}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                  <div className="text-[11px] font-semibold text-emerald-700">
                    {copy.kpiMetaVerified}
                  </div>
                  <div className="mt-1 font-display font-black text-xl text-emerald-800 tabular-nums">
                    {sitemapLiveStats.metaVerified}/{sitemapLiveStats.total}
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border ${
                    sitemapLiveStats.fails > 0
                      ? 'bg-rose-50/80 border-rose-200'
                      : sitemapLiveStats.warns > 0
                        ? 'bg-amber-50/80 border-amber-200'
                        : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-slate-600">{copy.kpiIssues}</div>
                  <div className="mt-1 font-display font-black text-xl text-slate-900 tabular-nums">
                    <span className={sitemapLiveStats.warns > 0 ? 'text-amber-700' : ''}>
                      {sitemapLiveStats.warns}
                    </span>{' '}
                    /{' '}
                    <span className={sitemapLiveStats.fails > 0 ? 'text-rose-600' : ''}>
                      {sitemapLiveStats.fails}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-semibold text-slate-500">
                    {copy.kpiAvgLatency}
                  </div>
                  <div className="mt-1 font-display font-black text-xl text-slate-900 tabular-nums">
                    {sitemapLiveStats.avgLatency} ms
                  </div>
                </div>
              </div>

              {/* Filter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                    {(['all', 'uz', 'ru', 'en', 'kaa'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSitemapLangFilter(code)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          sitemapLangFilter === code
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {code === 'all' ? copy.filterAll : code.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                    {(['all', 'pass', 'warn', 'fail'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSitemapStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          sitemapStatusFilter === st
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st === 'all'
                          ? copy.filterAll
                          : st === 'pass'
                            ? copy.badgeOptimal
                            : st === 'warn'
                              ? copy.badgeWarning
                              : copy.badgeMissing}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={sitemapQuery}
                    onChange={(e) => setSitemapQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 w-56 sm:w-64"
                  />
                </div>
              </div>

              {filteredSitemapEntries.length === 0 ? (
                <div className="py-8 text-center space-y-2 border border-slate-200 rounded-2xl bg-slate-50/50">
                  <p className="text-xs font-semibold text-slate-500">{copy.emptyFilterText}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSitemapLangFilter('all');
                      setSitemapStatusFilter('all');
                      setSitemapQuery('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {copy.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-2xl max-h-[540px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                      <tr>
                        <th className="px-3.5 py-2.5">{copy.colRoute}</th>
                        <th className="px-3 py-2.5">{copy.colStatus}</th>
                        <th className="px-3 py-2.5">{copy.colTitle}</th>
                        <th className="px-3 py-2.5">{copy.colDesc}</th>
                        <th className="px-3 py-2.5">{copy.colCanonicalHreflang}</th>
                        <th className="px-3 py-2.5 text-right">{copy.colLatency}</th>
                        <th className="px-3 py-2.5 text-right">{copy.colActions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSitemapEntries.map((entry) => {
                        const isRowExpanded = expandedSitemapPath === entry.path;
                        const isRechecking = Boolean(recheckingPaths[entry.path]);
                        const isInActiveBatch =
                          verifyState.running && verifyState.currentPaths.includes(entry.path);
                        const checklist = entry.metaChecklist ?? [];
                        const checklistPassed = checklist.filter((c) => c.status === 'pass').length;

                        return (
                          <React.Fragment key={entry.path}>
                            <tr
                              className={`transition-colors ${
                                isInActiveBatch
                                  ? 'bg-indigo-50/70'
                                  : entry.status === 'fail'
                                    ? 'bg-rose-50/35 hover:bg-rose-50/60'
                                    : entry.status === 'warn'
                                      ? 'bg-amber-50/35 hover:bg-amber-50/60'
                                      : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <td className="px-3.5 py-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedSitemapPath((prev) =>
                                      prev === entry.path ? null : entry.path
                                    )
                                  }
                                  aria-expanded={isRowExpanded}
                                  className="text-left flex items-start gap-2 group cursor-pointer w-full"
                                >
                                  <ChevronDown
                                    className={`w-4 h-4 text-slate-400 group-hover:text-indigo-600 mt-0.5 shrink-0 transition-transform ${
                                      isRowExpanded ? 'rotate-180 text-indigo-600' : ''
                                    }`}
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-mono text-[11px] font-semibold text-slate-900 group-hover:text-indigo-700 whitespace-nowrap">
                                        {entry.path}
                                      </span>
                                      {checklist.length > 0 && (
                                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 tabular-nums">
                                          {checklistPassed}/{checklist.length}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-500 truncate max-w-[260px]">
                                      {entry.title || '—'}
                                    </div>
                                    {entry.issues.length > 0 && (
                                      <div className="text-[11px] font-semibold text-rose-700 mt-0.5">
                                        {entry.issues.join(' · ')}
                                      </div>
                                    )}
                                  </div>
                                </button>
                              </td>
                              <td className="px-3 py-2.5 whitespace-nowrap">
                                {isInActiveBatch || isRechecking ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>...</span>
                                  </span>
                                ) : (
                                  <StatusBadge
                                    status={entry.status}
                                    label={
                                      entry.httpStatus === 200
                                        ? '200 OK'
                                        : `HTTP ${entry.httpStatus || 'ERR'}`
                                    }
                                    pulse={entry.status !== 'pass'}
                                  />
                                )}
                              </td>
                              <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">
                                <StatusBadge
                                  status={entry.titleStatus}
                                  label={`${entry.titleLength}c`}
                                />
                              </td>
                              <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">
                                <StatusBadge
                                  status={entry.descriptionStatus}
                                  label={`${entry.descriptionLength}c`}
                                />
                              </td>
                              <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-slate-600 tabular-nums">
                                <span
                                  className={
                                    entry.hasCanonical
                                      ? 'text-emerald-700 font-semibold'
                                      : 'text-rose-700 font-semibold'
                                  }
                                >
                                  {entry.hasCanonical ? 'Canonical OK' : 'No Canonical'}
                                </span>
                                <span className="mx-1.5 text-slate-300">·</span>
                                <span
                                  className={
                                    entry.hasHreflangSelf
                                      ? 'text-emerald-700 font-semibold'
                                      : 'text-rose-700 font-semibold'
                                  }
                                >
                                  {entry.hreflangCount} hreflang
                                </span>
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                                {entry.latencyMs}ms
                              </td>
                              <td className="px-3 py-2.5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => void handleReverifySingle(entry.path)}
                                    disabled={isRechecking || verifyState.running}
                                    title={copy.recheckRow}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <RefreshCw
                                      className={`w-3 h-3 ${isRechecking ? 'animate-spin text-indigo-600' : ''}`}
                                    />
                                    <span className="hidden sm:inline">{copy.recheckRow}</span>
                                  </button>

                                  {entry.lang !== 'unknown' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSerpLang(entry.lang as SeoLangCode);
                                        setSerpSection(entry.section);
                                        document
                                          .getElementById('seo-serp-preview-section')
                                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                      }}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-[11px] font-bold transition-colors cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3" />
                                      <span>{copy.previewBtn}</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {isRowExpanded && (
                              <tr className="bg-slate-50/90">
                                <td colSpan={7} className="px-4 py-4">
                                  <div className="space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="text-xs font-bold text-slate-800">
                                        {copy.metaChecklistHeading} —{' '}
                                        <span className="font-mono text-indigo-700">
                                          {entry.path}
                                        </span>
                                      </div>
                                      <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                                        {copy.verifiedAtLabel}:{' '}
                                        {formatTime(entry.verifiedAt || report.checkedAt)} ·{' '}
                                        {entry.latencyMs}ms
                                      </div>
                                    </div>

                                    {checklist.length > 0 && (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {checklist.map((item) => (
                                          <div
                                            key={item.id}
                                            className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${
                                              item.status === 'pass'
                                                ? 'bg-white border-emerald-200/80'
                                                : item.status === 'warn'
                                                  ? 'bg-amber-50/70 border-amber-200'
                                                  : 'bg-rose-50/80 border-rose-200'
                                            }`}
                                          >
                                            <StatusIcon
                                              status={item.status}
                                              className="w-3.5 h-3.5 mt-0.5 shrink-0"
                                            />
                                            <div className="min-w-0">
                                              <div className="font-bold text-slate-900">
                                                {item.label}
                                              </div>
                                              <div className="text-slate-600 font-mono text-[10px] break-all">
                                                {item.detail}
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-[11px]">
                                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                                        <div className="font-bold text-slate-700">
                                          Meta Title / OG Title
                                        </div>
                                        <div className="text-slate-900 break-words">
                                          {entry.title || '—'}
                                        </div>
                                        {entry.ogTitle && entry.ogTitle !== entry.title && (
                                          <div className="text-slate-500 break-words">
                                            og:title: {entry.ogTitle}
                                          </div>
                                        )}
                                      </div>

                                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1">
                                        <div className="font-bold text-slate-700">
                                          Meta Description / OG Description
                                        </div>
                                        <div className="text-slate-700 break-words">
                                          {entry.description || '—'}
                                        </div>
                                      </div>

                                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1 font-mono text-[10px] text-slate-600 break-all">
                                        <div>
                                          <span className="font-bold text-slate-700">
                                            canonical:
                                          </span>{' '}
                                          {entry.canonicalUrl || '—'}
                                        </div>
                                        <div>
                                          <span className="font-bold text-slate-700">
                                            og:image:
                                          </span>{' '}
                                          {entry.ogImage || '—'}
                                        </div>
                                        <div>
                                          <span className="font-bold text-slate-700">robots:</span>{' '}
                                          {entry.robotsMeta || '—'}
                                        </div>
                                      </div>

                                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-1 font-mono text-[10px] text-slate-600 break-all">
                                        <div>
                                          <span className="font-bold text-slate-700">
                                            hreflang:
                                          </span>{' '}
                                          {entry.hreflangsFound && entry.hreflangsFound.length > 0
                                            ? entry.hreflangsFound.join(', ')
                                            : `${entry.hreflangCount}`}
                                        </div>
                                        <div>
                                          <span className="font-bold text-slate-700">
                                            og:locale / twitter:
                                          </span>{' '}
                                          {entry.ogLocale || '—'} · {entry.twitterCard || '—'}
                                        </div>
                                        <div>
                                          <span className="font-bold text-slate-700">JSON-LD:</span>{' '}
                                          {entry.jsonLdTypes.length > 0
                                            ? entry.jsonLdTypes.join(', ')
                                            : '—'}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Per-Language Cards (uz, ru, en, kaa) */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-500 px-1">
              {copy.localeMatrixHeading}
            </h3>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {report.locales.map((loc: LocaleSeoAuditResult) => {
                const meta = LOCALE_META[loc.lang];
                const isExpanded = expandedLocale === loc.lang;
                const isPreviewingOg = previewOgLang === loc.lang;
                const { missingTags, warningTags } = getLocaleMetaDiagnostics(loc);
                const stripStatus: SeoCheckStatus =
                  missingTags.length > 0 ? 'fail' : warningTags.length > 0 ? 'warn' : 'pass';

                return (
                  <article
                    key={loc.lang}
                    id={`seo-locale-card-${loc.lang}`}
                    className={`bg-white rounded-3xl border shadow-xs overflow-hidden flex flex-col ${
                      loc.status === 'fail'
                        ? 'border-rose-200'
                        : loc.status === 'warn'
                          ? 'border-amber-200'
                          : 'border-slate-200'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-black tracking-wide">
                            {meta.code}
                          </span>
                          <h4 className="font-display font-bold text-base text-slate-900">
                            {meta.nativeName}
                          </h4>
                          <span className="text-xs text-slate-400">· {meta.region}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono">
                          <span>{loc.path}</span>
                          <span>HTTP {loc.httpStatus || 'ERR'}</span>
                          <span>{loc.latencyMs}ms</span>
                          <span>{loc.ogLocale || '—'}</span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <StatusBadge
                          status={loc.isIndexable ? loc.status : 'fail'}
                          label={`${loc.isIndexable ? copy.indexable : copy.blocked} · ${loc.score}%`}
                          pulse
                        />
                      </div>
                    </div>

                    {/* Dedicated Missing Meta Tags / Verified Alert Strip */}
                    <div
                      className={`px-5 py-3 border-b flex flex-col gap-2 ${
                        stripStatus === 'fail'
                          ? 'bg-rose-50/90 border-rose-200/80'
                          : stripStatus === 'warn'
                            ? 'bg-amber-50/90 border-amber-200/80'
                            : 'bg-emerald-50/60 border-emerald-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <LivePulseDot status={stripStatus} size="xs" />
                          <span
                            className={
                              stripStatus === 'fail'
                                ? 'text-rose-900'
                                : stripStatus === 'warn'
                                  ? 'text-amber-900'
                                  : 'text-emerald-900'
                            }
                          >
                            {stripStatus === 'fail'
                              ? `${copy.missingMetaTitle} (${missingTags.length})`
                              : stripStatus === 'warn'
                                ? `${copy.warningsMetaTitle} (${warningTags.length})`
                                : copy.allMetaVerified}
                          </span>
                        </div>
                        <StatusBadge
                          status={stripStatus}
                          label={getStatusText(stripStatus)}
                        />
                      </div>

                      {(missingTags.length > 0 || warningTags.length > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {missingTags.map((tag) => (
                            <span
                              key={`miss-${tag}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-rose-300 text-rose-800 text-[11px] font-mono font-semibold"
                            >
                              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
                              {tag}
                            </span>
                          ))}
                          {warningTags.map((tag) => (
                            <span
                              key={`warn-${tag}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-amber-300 text-amber-800 text-[11px] font-mono font-semibold"
                            >
                              <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Meta Title & Description Lengths */}
                    <div className="p-5 space-y-3 bg-slate-50/50 border-b border-slate-100">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-slate-500">{copy.metaTitle}</span>
                          <StatusBadge
                            status={loc.titleStatus}
                            label={`${loc.titleLength}c · ${
                              loc.titleStatus === 'pass'
                                ? copy.badgeOptimal
                                : loc.titleStatus === 'warn'
                                  ? copy.badgeWarning
                                  : copy.badgeMissing
                            }`}
                            pulse={loc.titleStatus !== 'pass'}
                          />
                        </div>
                        <p className="text-xs font-semibold text-slate-900 leading-snug break-words">
                          {loc.title || '—'}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="text-slate-500">{copy.metaDesc}</span>
                          <StatusBadge
                            status={loc.descriptionStatus}
                            label={`${loc.descriptionLength}c · ${
                              loc.descriptionStatus === 'pass'
                                ? copy.badgeOptimal
                                : loc.descriptionStatus === 'warn'
                                  ? copy.badgeWarning
                                  : copy.badgeMissing
                            }`}
                            pulse={loc.descriptionStatus !== 'pass'}
                          />
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed break-words">
                          {loc.description || '—'}
                        </p>
                      </div>
                    </div>

                    {/* Detailed Check Matrix */}
                    <div className="p-5 space-y-4 flex-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {loc.checks.map((chk) => (
                          <div
                            key={chk.id}
                            className={`flex items-start gap-2 p-2.5 rounded-xl border ${
                              chk.status === 'fail'
                                ? 'bg-rose-50/70 border-rose-200'
                                : chk.status === 'warn'
                                  ? 'bg-amber-50/70 border-amber-200'
                                  : 'bg-slate-50 border-slate-100'
                            }`}
                          >
                            <div className="mt-1">
                              {chk.status !== 'pass' ? (
                                <LivePulseDot status={chk.status} size="xs" />
                              ) : (
                                <StatusIcon status={chk.status} className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 leading-tight">
                                {chk.label}
                              </div>
                              <div
                                className={`text-[11px] truncate mt-0.5 ${
                                  chk.status === 'fail'
                                    ? 'text-rose-700 font-semibold'
                                    : chk.status === 'warn'
                                      ? 'text-amber-800 font-semibold'
                                      : 'text-slate-500'
                                }`}
                                title={chk.detail}
                              >
                                {chk.detail}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* JSON-LD Schemas Summary */}
                      <div className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-700">{copy.schemasLabel}:</span>
                        <span className="font-mono text-[11px] text-slate-600">
                          {loc.jsonLdTypes.join(', ') || '—'}
                        </span>
                      </div>

                      {/* Optional OG Image Live Preview */}
                      {isPreviewingOg && (
                        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                          <img
                            src={loc.ogImageCheck.url}
                            alt={`OpenGraph preview for ${loc.lang}`}
                            className="w-full h-auto block"
                          />
                        </div>
                      )}

                      {/* Action Footer: Expand Sections + Preview OG */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setExpandedLocale(isExpanded ? null : loc.lang)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          />
                          <span>
                            {isExpanded
                              ? copy.hideSections
                              : `${copy.coreSections} (${loc.coreSections.length})`}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewOgLang(isPreviewingOg ? null : loc.lang)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{isPreviewingOg ? copy.hideOg : copy.previewOg}</span>
                        </button>
                      </div>

                      {/* Expandable Core Sections Table */}
                      {isExpanded && (
                        <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                              <tr>
                                <th className="px-3 py-2">{copy.colRoute}</th>
                                <th className="px-3 py-2">{copy.colStatus}</th>
                                <th className="px-3 py-2">{copy.colTitle}</th>
                                <th className="px-3 py-2">{copy.colDesc}</th>
                                <th className="px-3 py-2">{copy.colSchema}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {loc.coreSections.map((sec) => {
                                const schemaOk =
                                  sec.hasCourseSchema && sec.hasLearningResourceSchema;
                                return (
                                  <tr key={sec.slug} className="hover:bg-slate-50/70">
                                    <td className="px-3 py-2 font-mono text-[11px] font-semibold text-slate-800 whitespace-nowrap">
                                      {sec.path}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                      <StatusBadge
                                        status={sec.status}
                                        label={`${sec.httpStatus || 'ERR'}`}
                                        pulse={sec.status !== 'pass'}
                                      />
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                      <StatusBadge
                                        status={sec.titleStatus}
                                        label={`${sec.titleLength}c`}
                                      />
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                      <StatusBadge
                                        status={sec.descriptionStatus}
                                        label={`${sec.descriptionLength}c`}
                                      />
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                      <StatusBadge
                                        status={schemaOk ? 'pass' : 'fail'}
                                        label={schemaOk ? copy.schemaComplete : copy.schemaMissing}
                                        pulse={!schemaOk}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

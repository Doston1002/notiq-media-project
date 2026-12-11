#!/usr/bin/env node
/**
 * Automated SEO (uz, ru, en, kaa) & Gemini API Backend Proxy Verification Script
 * Never prints or inspects raw secret values.
 */

import WebSocket from 'ws';

const BASE_URL = (process.env.VERIFY_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const WS_BASE_URL = BASE_URL.replace(/^http/, 'ws');
const LANGS = ['uz', 'ru', 'en', 'kaa'];
const SAMPLE_SECTIONS = ['talaffuz', 'diagnostika', 'hikoyachalar'];

function buildTestWavBase64(durationSec = 0.6, sampleRate = 16000) {
  const numSamples = Math.floor(durationSec * sampleRate);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const sample = Math.round(Math.sin(2 * Math.PI * 440 * t) * 8000);
    buffer.writeInt16LE(sample, 44 + i * 2);
  }
  return buffer.toString('base64');
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMeta(html, attrName, attrValue) {
  const regex = new RegExp(
    `<meta[^>]*${attrName}=["']${attrValue}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  const m = html.match(regex);
  return m ? decodeHtmlEntities(m[1] ?? m[2] ?? '') : null;
}

function extractTitle(html) {
  const m = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return m ? decodeHtmlEntities(m[1].trim()) : null;
}

function extractJsonLdTypes(html) {
  const matches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const types = new Set();
  let parseErrors = 0;
  for (const m of matches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed['@type']) types.add(parsed['@type']);
      if (Array.isArray(parsed['@graph'])) {
        for (const node of parsed['@graph']) {
          if (node['@type']) types.add(node['@type']);
        }
      }
    } catch {
      parseErrors += 1;
    }
  }
  return { count: matches.length, types: [...types], parseErrors };
}

async function runSeoAudit() {
  console.log('\n=== 1. 4-LANGUAGE SEO AUDIT (Google & Yandex) ===');
  const failures = [];

  // robots.txt
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  const robotsText = await robotsRes.text();
  const robotsOk =
    robotsRes.status === 200 &&
    /User-Agent:\s*Googlebot/i.test(robotsText) &&
    /User-Agent:\s*Yandex/i.test(robotsText) &&
    /Sitemap:/i.test(robotsText);
  console.log(`[${robotsOk ? 'PASS' : 'FAIL'}] /robots.txt (HTTP ${robotsRes.status})`);
  if (!robotsOk) failures.push('robots.txt missing Googlebot/Yandex/Sitemap');

  // sitemap.xml
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  const sitemapText = await sitemapRes.text();
  const sitemapOk =
    sitemapRes.status === 200 &&
    LANGS.every((l) => sitemapText.includes(`/${l}</loc>`) || sitemapText.includes(`/${l}/talaffuz</loc>`));
  console.log(`[${sitemapOk ? 'PASS' : 'FAIL'}] /sitemap.xml (HTTP ${sitemapRes.status})`);
  if (!sitemapOk) failures.push('sitemap.xml missing localized URLs');

  for (const lang of LANGS) {
    const res = await fetch(`${BASE_URL}/${lang}`);
    const html = await res.text();
    const title = extractTitle(html) || '';
    const desc = extractMeta(html, 'name', 'description') || '';
    const ogLocale = extractMeta(html, 'property', 'og:locale') || '';
    const ogImage = extractMeta(html, 'property', 'og:image') || '';
    const twitterCard = extractMeta(html, 'name', 'twitter:card') || '';
    const geoRegion = extractMeta(html, 'name', 'geo.region') || '';
    const contentLang = extractMeta(html, 'name', 'content-language') || '';
    const hasHtmlLang = new RegExp(`<html[^>]*lang=["']${lang}["']`, 'i').test(html);
    const hasCanonical = new RegExp(`rel=["']canonical["'][^>]*href=["'][^"']*/${lang}["']`, 'i').test(html);
    const hasAllHreflangs = ['uz', 'ru', 'en', 'kaa', 'x-default'].every((hl) =>
      new RegExp(`hrefLang=["']${hl}["']`, 'i').test(html)
    );
    const hasVisibleFaq = html.includes('id="localized-seo-faq"');
    const jsonLd = extractJsonLdTypes(html);
    const requiredTypes = ['Organization', 'WebSite', 'WebApplication', 'BreadcrumbList', 'ItemList', 'FAQPage'];
    const missingTypes = requiredTypes.filter((t) => !jsonLd.types.includes(t));

    const titleOk = title.length >= 30 && title.length <= 65;
    const descOk = desc.length >= 115 && desc.length <= 165;
    const homeOk =
      res.status === 200 &&
      hasHtmlLang &&
      titleOk &&
      descOk &&
      hasCanonical &&
      hasAllHreflangs &&
      Boolean(ogLocale) &&
      Boolean(ogImage) &&
      twitterCard === 'summary_large_image' &&
      Boolean(geoRegion) &&
      Boolean(contentLang) &&
      hasVisibleFaq &&
      jsonLd.parseErrors === 0 &&
      missingTypes.length === 0;

    console.log(
      `[${homeOk ? 'PASS' : 'FAIL'}] /${lang} | HTTP ${res.status} | title=${title.length}c | desc=${desc.length}c | og:locale=${ogLocale} | geo=${geoRegion} | FAQ=${hasVisibleFaq} | JSON-LD=[${jsonLd.types.join(',')}]`
    );
    if (!homeOk) {
      failures.push(
        `/${lang} issues: status=${res.status}, htmlLang=${hasHtmlLang}, titleLen=${title.length}, descLen=${desc.length}, canonical=${hasCanonical}, hreflangs=${hasAllHreflangs}, faq=${hasVisibleFaq}, missingJsonLd=${missingTypes.join(',')}`
      );
    }

    // OpenGraph PNG check
    const ogRes = await fetch(`${BASE_URL}/${lang}/opengraph-image`);
    const ogBuf = Buffer.from(await ogRes.arrayBuffer());
    const ogType = ogRes.headers.get('content-type') || '';
    const ogOk = ogRes.status === 200 && ogType.includes('image/png') && ogBuf.length > 1000;
    console.log(`[${ogOk ? 'PASS' : 'FAIL'}] /${lang}/opengraph-image (HTTP ${ogRes.status}, ${ogType}, ${ogBuf.length}B)`);
    if (!ogOk) failures.push(`/${lang}/opengraph-image failed`);

    // Sample localized section pages
    for (const sec of SAMPLE_SECTIONS) {
      const sRes = await fetch(`${BASE_URL}/${lang}/${sec}`);
      const sHtml = await sRes.text();
      const sTitle = extractTitle(sHtml) || '';
      const sDesc = extractMeta(sHtml, 'name', 'description') || '';
      const sLd = extractJsonLdTypes(sHtml);
      const sOk =
        sRes.status === 200 &&
        sTitle.length >= 30 &&
        sTitle.length <= 65 &&
        sDesc.length >= 115 &&
        sDesc.length <= 165 &&
        sLd.types.includes('Course') &&
        sLd.types.includes('LearningResource') &&
        sLd.parseErrors === 0;
      if (!sOk) {
        failures.push(
          `/${lang}/${sec} issues: status=${sRes.status}, titleLen=${sTitle.length}, descLen=${sDesc.length}, types=${sLd.types.join(',')}`
        );
      }
    }
  }

  return failures;
}

async function testJsonEndpoint(name, path, method, body) {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text.slice(0, 180) };
    }
    const ms = Date.now() - start;
    const isAuthError = res.status === 401 || res.status === 403 || data?.code === 'API_KEY_INVALID';
    const isBillingError = res.status === 402 || data?.code === 'BILLING_DEPLETED';
    return { name, path, status: res.status, ok: res.ok, isAuthError, isBillingError, code: data?.code || null, error: data?.error || null, data, ms };
  } catch (err) {
    return {
      name,
      path,
      status: 0,
      ok: false,
      isAuthError: false,
      isBillingError: false,
      code: 'NETWORK_ERROR',
      error: err?.message || String(err),
      data: null,
      ms: Date.now() - start,
    };
  }
}

function testLiveWebSocket() {
  return new Promise((resolve) => {
    const start = Date.now();
    const wsUrl = `${WS_BASE_URL}/ws/live?lang=uz`;
    const ws = new WebSocket(wsUrl);
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        ws.close();
      } catch {}
      resolve({ name: 'Live Voice WS', path: '/ws/live?lang=uz', ms: Date.now() - start, ...result });
    };

    const timer = setTimeout(() => {
      finish({ ok: false, status: 504, isAuthError: false, isBillingError: false, code: 'TIMEOUT', error: 'WebSocket handshake timed out after 12s' });
    }, 12000);

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.ready) {
          finish({ ok: true, status: 101, isAuthError: false, isBillingError: false, code: 'READY', error: null, data: msg });
        } else if (msg.error) {
          finish({
            ok: false,
            status: msg.code === 'API_KEY_INVALID' ? 403 : msg.code === 'BILLING_DEPLETED' ? 402 : 502,
            isAuthError: msg.code === 'API_KEY_INVALID',
            isBillingError: msg.code === 'BILLING_DEPLETED',
            code: msg.code || 'WS_ERROR',
            error: msg.error,
          });
        }
      } catch {
        // ignore non-json frame
      }
    });

    ws.on('error', (err) => {
      finish({ ok: false, status: 0, isAuthError: false, isBillingError: false, code: 'WS_CONN_ERROR', error: err?.message || String(err) });
    });

    ws.on('close', (code) => {
      if (!settled) {
        finish({ ok: false, status: code, isAuthError: false, isBillingError: false, code: `WS_CLOSED_${code}`, error: `Closed before ready (code ${code})` });
      }
    });
  });
}

async function runGeminiChecks() {
  console.log('\n=== 2. GEMINI API & BACKEND PROXY AUTOMATED CHECK ===');
  const wavBase64 = buildTestWavBase64();

  const results = [];
  results.push(await testJsonEndpoint('Health', '/api/health', 'GET'));
  results.push(
    await testJsonEndpoint('Gemini Chat', '/api/gemini/chat', 'POST', {
      lang: 'uz',
      message: 'Salom! Qisqa 1 gap bilan javob ber.',
      messages: [],
    })
  );
  results.push(
    await testJsonEndpoint('Gemini TTS', '/api/gemini/tts', 'POST', {
      lang: 'uz',
      text: 'Salom',
    })
  );
  results.push(
    await testJsonEndpoint('Mastery Congrats', '/api/gemini/mastery-congrats', 'POST', {
      lang: 'uz',
      studentName: 'Ali',
      targetSound: 'R',
      includeAudio: false,
    })
  );
  results.push(
    await testJsonEndpoint('Audio Transcribe', '/api/gemini/transcribe', 'POST', {
      lang: 'uz',
      audioBase64: wavBase64,
      mimeType: 'audio/wav',
    })
  );
  results.push(
    await testJsonEndpoint('Evaluate Pronunciation', '/api/gemini/evaluate-pronunciation', 'POST', {
      lang: 'uz',
      audioBase64: wavBase64,
      mimeType: 'audio/wav',
      targetPhrase: 'Arra',
      targetSound: 'R',
      levelTitle: 'Bosqich 1',
      includeAudioFeedback: false,
    })
  );
  results.push(
    await testJsonEndpoint('Personal Plan 14-Day', '/api/gemini/personal-plan', 'POST', {
      lang: 'uz',
      studentName: 'Ali',
      focusSounds: ['R', 'L'],
    })
  );
  results.push(await testLiveWebSocket());

  for (const r of results) {
    const badge = r.ok ? 'PASS' : r.isAuthError ? 'AUTH_FAIL' : r.isBillingError ? 'BILLING_402' : 'FAIL';
    const extra = r.ok
      ? r.path === '/api/health'
        ? `hasGeminiKey=${Boolean(r.data?.hasGeminiKey)}`
        : r.data?.modelUsed
          ? `model=${r.data.modelUsed}`
          : r.data?.model
            ? `model=${r.data.model}`
            : r.data?.source
              ? `source=${r.data.source}`
              : 'ok'
      : `code=${r.code} msg="${String(r.error || '').slice(0, 110)}"`;
    console.log(`[${badge}] ${r.name.padEnd(22)} ${r.path.padEnd(36)} HTTP ${String(r.status).padEnd(3)} (${r.ms}ms) | ${extra}`);
  }

  return results;
}

async function main() {
  const seoFailures = await runSeoAudit();
  const geminiResults = await runGeminiChecks();

  const authErrors = geminiResults.filter((r) => r.isAuthError);
  const billingErrors = geminiResults.filter((r) => r.isBillingError);
  const passedGemini = geminiResults.filter((r) => r.ok);

  console.log('\n=== SUMMARY ===');
  console.log(`SEO checks: ${seoFailures.length === 0 ? 'ALL PASSED (4 languages + robots + sitemap + OG PNGs)' : `${seoFailures.length} issue(s)`}`);
  if (seoFailures.length > 0) {
    for (const f of seoFailures) console.log(`  - ${f}`);
  }
  console.log(`Gemini proxy checks: ${passedGemini.length}/${geminiResults.length} passed | authErrors=${authErrors.length} | billingErrors=${billingErrors.length}`);

  if (seoFailures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Verification script crashed:', err);
  process.exit(1);
});

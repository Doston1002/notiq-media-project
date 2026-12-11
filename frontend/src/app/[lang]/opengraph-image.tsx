import { ImageResponse } from 'next/og';
import { DEFAULT_LANG, isSupportedLang, SEO_CONTENT } from '../../lib/seo';

export const alt = 'Notiq-Kids — Online Speech Therapy Platform for Kids';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const THEME_BY_LANG = {
  uz: {
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #ffedd5 100%)',
    accent: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    badgeBorder: '#fde68a',
    badgeText: '#92400e',
    pillBorder: '#fed7aa',
    pillText: '#9a3412',
  },
  ru: {
    bg: 'linear-gradient(135deg, #eff6ff 0%, #e0f2fe 50%, #fef3c7 100%)',
    accent: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
    badgeBorder: '#bae6fd',
    badgeText: '#075985',
    pillBorder: '#bfdbfe',
    pillText: '#1e3a8a',
  },
  en: {
    bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #fef9c3 100%)',
    accent: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    badgeBorder: '#a7f3d0',
    badgeText: '#065f46',
    pillBorder: '#bbf7d0',
    pillText: '#064e3b',
  },
  kaa: {
    bg: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 45%, #e0f2fe 100%)',
    accent: 'linear-gradient(135deg, #0284c7 0%, #f59e0b 100%)',
    badgeBorder: '#fed7aa',
    badgeText: '#9a3412',
    pillBorder: '#bae6fd',
    pillText: '#0c4a6e',
  },
} as const;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const resolvedLang = isSupportedLang(lang) ? lang : DEFAULT_LANG;
  const copy = SEO_CONTENT[resolvedLang];
  const theme = THEME_BY_LANG[resolvedLang];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px 64px',
          background: theme.bg,
          color: '#1e293b',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '20px',
                background: theme.accent,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: 800,
              }}
            >
              NK
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '38px', fontWeight: 900, color: '#0f172a' }}>
                Notiq-Kids
              </div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: theme.badgeText }}>
                {copy.brandTagline}
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: '#ffffff',
              border: `2px solid ${theme.badgeBorder}`,
              color: theme.badgeText,
              fontSize: '18px',
              fontWeight: 800,
              display: 'flex',
            }}
          >
            {copy.regionBadge}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              fontSize: '54px',
              lineHeight: 1.12,
              fontWeight: 900,
              color: '#0f172a',
              maxWidth: '980px',
            }}
          >
            {copy.ogHeadline}
          </div>
          <div
            style={{
              fontSize: '25px',
              lineHeight: 1.35,
              color: '#334155',
              maxWidth: '920px',
            }}
          >
            {copy.ogSubtitle}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          {copy.ogFeatures.map((feat) => (
            <div
              key={feat}
              style={{
                padding: '12px 22px',
                borderRadius: '16px',
                backgroundColor: '#ffffff',
                border: `2px solid ${theme.pillBorder}`,
                color: theme.pillText,
                fontSize: '20px',
                fontWeight: 700,
                display: 'flex',
              }}
            >
              {feat}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

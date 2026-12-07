import { ImageResponse } from 'next/og';
import { DEFAULT_LANG, isSupportedLang, SEO_CONTENT } from '../../lib/seo';

export const alt = 'Notiq-Kids — Online Speech Therapy Platform for Kids';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const resolvedLang = isSupportedLang(lang) ? lang : DEFAULT_LANG;
  const copy = SEO_CONTENT[resolvedLang];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background:
            'linear-gradient(135deg, #fffbeb 0%, #fef3c7 48%, #ffedd5 100%)',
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
                background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '34px',
                fontWeight: 800,
              }}
            >
              NK
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '38px', fontWeight: 900, color: '#0f172a' }}>
                Notiq-Kids
              </div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#b45309' }}>
                {copy.brandTagline}
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              backgroundColor: '#ffffff',
              border: '2px solid #fde68a',
              color: '#92400e',
              fontSize: '18px',
              fontWeight: 800,
              display: 'flex',
            }}
          >
            {copy.ogBadge}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '56px',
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
              fontSize: '26px',
              lineHeight: 1.35,
              color: '#475569',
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
                border: '2px solid #fed7aa',
                color: '#9a3412',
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

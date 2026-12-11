import type { AppLanguage } from '../../i18n/types';

export interface PdfReportBranding {
  organizationName: string;
  organizationSubtitle: string;
  addressLine: string;
  teacherRoleTitle: string;
  logoDataUrl: string; // Empty string => draw built-in Notiq-Kids crest emblem
  showSignatureBlock: boolean;
}

const STORAGE_PREFIX = 'notiq_kids_pdf_branding_v1_';

const DEFAULT_BRANDING_COPY: Record<
  AppLanguage,
  {
    organizationName: string;
    organizationSubtitle: string;
    addressLine: string;
    teacherRoleTitle: string;
  }
> = {
  uz: {
    organizationName: 'Notiq-Kids Logopediya Markazi',
    organizationSubtitle: 'Bolalar nutqini rivojlantirish va logopedik monitoring markazi',
    addressLine: 'Toshkent sh., Notiq-Kids Ta’lim Markazi · notiq-kids.uz',
    teacherRoleTitle: 'Logoped-defektolog',
  },
  ru: {
    organizationName: 'Логопедический центр Notiq-Kids',
    organizationSubtitle: 'Центр развития речи и логопедического мониторинга детей',
    addressLine: 'г. Ташкент, Учебный центр Notiq-Kids · notiq-kids.uz',
    teacherRoleTitle: 'Учитель-логопед',
  },
  en: {
    organizationName: 'Notiq-Kids Speech Therapy Center',
    organizationSubtitle: 'Pediatric Speech Development & Clinical Progress Studio',
    addressLine: 'Notiq-Kids Learning Center · notiq-kids.uz',
    teacherRoleTitle: 'Speech-Language Therapist',
  },
  kaa: {
    organizationName: 'Notiq-Kids Логопедия Орайы',
    organizationSubtitle: 'Балалар сөйлеўин раўажландырыў ҳәм мониторинг орайы',
    addressLine: 'Notiq-Kids Оқыў Орайы · notiq-kids.uz',
    teacherRoleTitle: 'Логопед-дефектолог',
  },
};

export function createDefaultPdfBranding(
  lang: AppLanguage,
  organizationName?: string
): PdfReportBranding {
  const base = DEFAULT_BRANDING_COPY[lang] || DEFAULT_BRANDING_COPY.uz;
  return {
    organizationName: (organizationName || '').trim() || base.organizationName,
    organizationSubtitle: base.organizationSubtitle,
    addressLine: base.addressLine,
    teacherRoleTitle: base.teacherRoleTitle,
    logoDataUrl: '',
    showSignatureBlock: true,
  };
}

function storageKey(teacherKey?: string): string {
  const clean = (teacherKey || 'default').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
  return `${STORAGE_PREFIX}${clean}`;
}

export function loadPdfBranding(
  lang: AppLanguage,
  teacherKey?: string,
  fallbackOrgName?: string
): PdfReportBranding {
  const fallback = createDefaultPdfBranding(lang, fallbackOrgName);
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey(teacherKey));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PdfReportBranding>;
    return {
      organizationName:
        typeof parsed.organizationName === 'string' && parsed.organizationName.trim()
          ? parsed.organizationName.trim()
          : fallback.organizationName,
      organizationSubtitle:
        typeof parsed.organizationSubtitle === 'string'
          ? parsed.organizationSubtitle
          : fallback.organizationSubtitle,
      addressLine:
        typeof parsed.addressLine === 'string' ? parsed.addressLine : fallback.addressLine,
      teacherRoleTitle:
        typeof parsed.teacherRoleTitle === 'string' && parsed.teacherRoleTitle.trim()
          ? parsed.teacherRoleTitle
          : fallback.teacherRoleTitle,
      logoDataUrl:
        typeof parsed.logoDataUrl === 'string' && parsed.logoDataUrl.startsWith('data:image/')
          ? parsed.logoDataUrl
          : '',
      showSignatureBlock:
        typeof parsed.showSignatureBlock === 'boolean' ? parsed.showSignatureBlock : true,
    };
  } catch {
    return fallback;
  }
}

export function savePdfBranding(branding: PdfReportBranding, teacherKey?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(teacherKey), JSON.stringify(branding));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Validates and compresses an uploaded school/center logo image file into a
 * crisp <= 256x256 PNG data URL for instant, CORS-free Canvas2D PDF rendering.
 */
export function processLogoImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      reject(new Error('INVALID_TYPE'));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      reject(new Error('FILE_TOO_LARGE'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('READ_FAILED'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('DECODE_FAILED'));
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round((img.width || maxDim) * scale));
        const targetH = Math.max(1, Math.round((img.height || maxDim) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

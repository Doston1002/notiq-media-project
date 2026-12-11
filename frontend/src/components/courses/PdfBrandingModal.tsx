'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Building2,
  Check,
  ImagePlus,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import {
  createDefaultPdfBranding,
  PdfReportBranding,
  processLogoImageFile,
} from './pdfBrandingStore';
import { BACKDROP_TRANSITION, SPRING_MODAL } from './studioMotionPresets';

interface PdfBrandingModalProps {
  lang: AppLanguage;
  teacherName: string;
  initialBranding: PdfReportBranding;
  fallbackOrgName?: string;
  onSave: (branding: PdfReportBranding) => void;
  onClose: () => void;
}

const COPY: Record<
  AppLanguage,
  {
    modalTitle: string;
    modalSub: string;
    previewLabel: string;
    sampleReportTitle: string;
    logoSection: string;
    uploadBtn: string;
    removeLogoBtn: string;
    logoHint: string;
    orgNameLabel: string;
    orgNamePlaceholder: string;
    orgSubLabel: string;
    orgSubPlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    teacherRoleLabel: string;
    teacherRolePlaceholder: string;
    signatureToggle: string;
    signatureWord: string;
    resetDefaults: string;
    cancelBtn: string;
    saveBtn: string;
    errType: string;
    errSize: string;
    errGeneric: string;
  }
> = {
  uz: {
    modalTitle: 'PDF hisobot logotipi va rasmiy sarlavha',
    modalSub: 'Maktab yoki o‘quv markaz logotipi, nomi, manzili va ustoz imzo satrini sozlang.',
    previewLabel: 'PDF sarlavha va pastki qism jonli ko‘rinishi',
    sampleReportTitle: 'O‘quvchilar umumiy o‘zlashtirish tahlili',
    logoSection: 'Maktab / markaz logotipi',
    uploadBtn: 'Logotip yuklash',
    removeLogoBtn: 'Standart gerbga qaytish',
    logoHint: 'PNG, JPG, WebP yoki SVG (4 MB gacha). Yuklanmasa Notiq-Kids gerbi chiziladi.',
    orgNameLabel: 'Maktab yoki o‘quv markaz nomi',
    orgNamePlaceholder: 'Masalan: 12-sonli maktab / Notiq-Kids Markazi',
    orgSubLabel: 'Qo‘shimcha sarlavha (shior)',
    orgSubPlaceholder: 'Bolalar nutqini rivojlantirish va logopediya markazi',
    addressLabel: 'Manzil va aloqa satri',
    addressPlaceholder: 'Toshkent sh., Chilonzor tumani · +998 90 123-45-67',
    teacherRoleLabel: 'Ustoz lavozimi (imzo qatori uchun)',
    teacherRolePlaceholder: 'Oliy toifali logoped-defektolog',
    signatureToggle: 'PDF oxirida rasmiy manzil va ustoz imzo chizig‘ini ko‘rsatish',
    signatureWord: 'Imzo',
    resetDefaults: 'Standartga qaytarish',
    cancelBtn: 'Bekor qilish',
    saveBtn: 'Saqlash',
    errType: 'Faqat PNG, JPG, WebP yoki SVG rasm fayllarini yuklang.',
    errSize: 'Rasm hajmi 4 MB dan oshmasligi kerak.',
    errGeneric: 'Rasmni qayta ishlashda xatolik yuz berdi.',
  },
  ru: {
    modalTitle: 'Логотип и шапка PDF-отчётов',
    modalSub: 'Настройте логотип школы или центра, название, адрес и строку подписи педагога.',
    previewLabel: 'Предпросмотр шапки и подписи PDF',
    sampleReportTitle: 'Общая аналитика усвоения учеников',
    logoSection: 'Логотип школы / центра',
    uploadBtn: 'Загрузить логотип',
    removeLogoBtn: 'Вернуть стандартный герб',
    logoHint: 'PNG, JPG, WebP или SVG (до 4 МБ). Без загрузки используется герб Notiq-Kids.',
    orgNameLabel: 'Название школы или учебного центра',
    orgNamePlaceholder: 'Например: Школа №12 / Центр Notiq-Kids',
    orgSubLabel: 'Подзаголовок организации',
    orgSubPlaceholder: 'Центр развития речи и логопедии',
    addressLabel: 'Адрес и контакты',
    addressPlaceholder: 'г. Ташкент · +998 90 123-45-67',
    teacherRoleLabel: 'Должность педагога (для подписи)',
    teacherRolePlaceholder: 'Учитель-логопед высшей категории',
    signatureToggle: 'Показывать адрес центра и строку подписи педагога внизу PDF',
    signatureWord: 'Подпись',
    resetDefaults: 'По умолчанию',
    cancelBtn: 'Отмена',
    saveBtn: 'Сохранить',
    errType: 'Поддерживаются только PNG, JPG, WebP и SVG.',
    errSize: 'Размер изображения не должен превышать 4 МБ.',
    errGeneric: 'Не удалось обработать изображение.',
  },
  en: {
    modalTitle: 'PDF Report Logo & Official Header',
    modalSub: 'Customize your school or learning center logo, title, address, and signature block.',
    previewLabel: 'Live PDF Header & Footer Preview',
    sampleReportTitle: 'Overall Student Mastery Analytics',
    logoSection: 'School / Center Logo',
    uploadBtn: 'Upload Logo',
    removeLogoBtn: 'Use Default Crest',
    logoHint: 'PNG, JPG, WebP, or SVG (max 4 MB). Defaults to the built-in Notiq-Kids crest.',
    orgNameLabel: 'School or Learning Center Name',
    orgNamePlaceholder: 'e.g. Oakridge Elementary / Notiq-Kids Center',
    orgSubLabel: 'Organization Subtitle',
    orgSubPlaceholder: 'Pediatric Speech Development & Clinical Studio',
    addressLabel: 'Address & Contact Line',
    addressPlaceholder: '120 Main St · +998 90 123-45-67',
    teacherRoleLabel: 'Teacher Title (Signature Block)',
    teacherRolePlaceholder: 'Senior Speech-Language Therapist',
    signatureToggle: 'Include official center address & teacher signature block at bottom of PDF',
    signatureWord: 'Signature',
    resetDefaults: 'Reset Defaults',
    cancelBtn: 'Cancel',
    saveBtn: 'Save Branding',
    errType: 'Please upload a PNG, JPG, WebP, or SVG image.',
    errSize: 'Logo image must be under 4 MB.',
    errGeneric: 'Could not process the selected image.',
  },
  kaa: {
    modalTitle: 'PDF есабат логотипи ҳәм рәсмий баслығы',
    modalSub: 'Мектеп ямаса оқыў орайы логотипи, атамасы, мәнзили ҳәм имза қатарын сазлаң.',
    previewLabel: 'PDF баслығы ҳәм имза көриниси',
    sampleReportTitle: 'Оқыўшылардың улыўма өзлестириў таҳлили',
    logoSection: 'Мектеп / орай логотипи',
    uploadBtn: 'Логотип жүклеў',
    removeLogoBtn: 'Стандарт гербке қайтыў',
    logoHint: 'PNG, JPG, WebP ямаса SVG (4 МБ шекем). Жүкленбесе Notiq-Kids герби шығады.',
    orgNameLabel: 'Мектеп ямаса оқыў орайы атамасы',
    orgNamePlaceholder: 'Мәселен: 12-мектеп / Notiq-Kids Орайы',
    orgSubLabel: 'Қосымша баслық',
    orgSubPlaceholder: 'Балалар сөйлеўин раўажландырыў орайы',
    addressLabel: 'Мәнзил ҳәм байланыс',
    addressPlaceholder: 'Нөкис қ., Notiq-Kids Орайы',
    teacherRoleLabel: 'Устаз лаўазымы (имза ушын)',
    teacherRolePlaceholder: 'Логопед-дефектолог',
    signatureToggle: 'PDF ақырында мәнзил ҳәм устаз имза сызығын көрсетиў',
    signatureWord: 'Имза',
    resetDefaults: 'Стандартқа қайтарыў',
    cancelBtn: 'Бийкар етиў',
    saveBtn: 'Сақлаў',
    errType: 'Тек PNG, JPG, WebP ямаса SVG сүўрет жүклең.',
    errSize: 'Сүўрет көлеми 4 МБ тан аспаўы керек.',
    errGeneric: 'Сүўретти қайта ислеўде қәтелик жүз берди.',
  },
};

export const PdfBrandingModal: React.FC<PdfBrandingModalProps> = ({
  lang,
  teacherName,
  initialBranding,
  fallbackOrgName,
  onSave,
  onClose,
}) => {
  const copy = COPY[lang] || COPY.uz;
  const [draft, setDraft] = useState<PdfReportBranding>(initialBranding);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await processLogoImageFile(file);
      setDraft((prev) => ({ ...prev, logoDataUrl: dataUrl }));
    } catch (err: any) {
      const code = err?.message;
      if (code === 'INVALID_TYPE') setUploadError(copy.errType);
      else if (code === 'FILE_TOO_LARGE') setUploadError(copy.errSize);
      else setUploadError(copy.errGeneric);
    }
  };

  const handleResetDefaults = () => {
    setUploadError(null);
    setDraft(createDefaultPdfBranding(lang, fallbackOrgName));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fallback = createDefaultPdfBranding(lang, fallbackOrgName);
    onSave({
      ...draft,
      organizationName: draft.organizationName.trim() || fallback.organizationName,
      organizationSubtitle: draft.organizationSubtitle.trim(),
      addressLine: draft.addressLine.trim(),
      teacherRoleTitle: draft.teacherRoleTitle.trim() || fallback.teacherRoleTitle,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={BACKDROP_TRANSITION}
      className="fixed inset-0 z-[72] bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={copy.modalTitle}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={SPRING_MODAL}
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl max-h-[92vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-slate-900 truncate">
                {copy.modalTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{copy.modalSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cancelBtn}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Live Institutional PDF Header & Footer Preview */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-500">{copy.previewLabel}</p>
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              {/* Header Band Preview */}
              <div className="bg-slate-900 text-white relative">
                <div className="h-1.5 bg-emerald-600 w-full" />
                <div className="p-4 flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-white border border-emerald-500/30 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {draft.logoDataUrl ? (
                      <img
                        src={draft.logoDataUrl}
                        alt={draft.organizationName}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full rounded-lg bg-emerald-600 text-white flex flex-col items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="text-[8px] font-black tracking-wider mt-0.5">NK</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-display font-extrabold text-sm text-white truncate">
                      {draft.organizationName || 'Notiq-Kids'}
                    </p>
                    {draft.organizationSubtitle && (
                      <p className="text-[11px] text-emerald-300 truncate">
                        {draft.organizationSubtitle}
                      </p>
                    )}
                    <div className="h-px bg-slate-700/80 my-1.5" />
                    <p className="text-xs font-bold text-slate-100 truncate">
                      {copy.sampleReportTitle}
                    </p>
                    <p className="text-[10px] text-slate-400 tabular-nums truncate">
                      {teacherName} · {draft.teacherRoleTitle} · {todayIso}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer Signature Preview */}
              {draft.showSignatureBlock && (
                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-600 tabular-nums">
                  <span className="truncate max-w-[260px]">
                    {draft.addressLine || draft.organizationName}
                  </span>
                  <span className="font-semibold text-slate-800 whitespace-nowrap">
                    {teacherName} · {copy.signatureWord}: ____________ · {todayIso}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Logo Upload Row */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-bold text-slate-800">{copy.logoSection}</p>
              <p className="text-[11px] text-slate-500">{copy.logoHint}</p>
              {uploadError && <p className="text-[11px] font-bold text-rose-600">{uploadError}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => void handleFilePicked(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{copy.uploadBtn}</span>
              </button>
              {draft.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, logoDataUrl: '' }))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 hover:text-rose-700 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{copy.removeLogoBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Text Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>{copy.orgNameLabel}</span>
              </span>
              <input
                type="text"
                maxLength={80}
                value={draft.organizationName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, organizationName: e.target.value }))
                }
                placeholder={copy.orgNamePlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-bold text-slate-700">{copy.orgSubLabel}</span>
              <input
                type="text"
                maxLength={100}
                value={draft.organizationSubtitle}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, organizationSubtitle: e.target.value }))
                }
                placeholder={copy.orgSubPlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{copy.addressLabel}</span>
              </span>
              <input
                type="text"
                maxLength={100}
                value={draft.addressLine}
                onChange={(e) => setDraft((prev) => ({ ...prev, addressLine: e.target.value }))}
                placeholder={copy.addressPlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>{copy.teacherRoleLabel}</span>
              </span>
              <input
                type="text"
                maxLength={60}
                value={draft.teacherRoleTitle}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, teacherRoleTitle: e.target.value }))
                }
                placeholder={copy.teacherRolePlaceholder}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500"
              />
            </label>
          </div>

          {/* Signature Block Toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={draft.showSignatureBlock}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, showSignatureBlock: e.target.checked }))
              }
              className="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-700">{copy.signatureToggle}</span>
          </label>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.resetDefaults}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {copy.cancelBtn}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{copy.saveBtn}</span>
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

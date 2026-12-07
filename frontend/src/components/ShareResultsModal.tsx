'use client';

import React, { useState } from 'react';
import { UserProgress, DiagnosticArea } from '../types';
import { ALL_BADGES } from '../data/exercisesData';
import { DIAGNOSTIC_AREAS_META } from '../data/diagnosticData';
import { 
  Share2, 
  Copy, 
  Check, 
  Send, 
  X, 
  Sparkles, 
  MessageCircle, 
  FileText,
  Smartphone,
  Award,
  Download
} from 'lucide-react';

interface ShareResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress?: UserProgress;
  studentName?: string;
  grade?: string;
  stars?: number;
  totalExercisesDone?: number;
  correctAnswersCount?: number;
  lastDiagnostic?: any;
}

export const ShareResultsModal: React.FC<ShareResultsModalProps> = ({
  isOpen,
  onClose,
  progress: providedProgress,
  studentName,
  grade,
  stars,
  totalExercisesDone,
  correctAnswersCount,
  lastDiagnostic,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [customNote, setCustomNote] = useState('');

  const progress: UserProgress = providedProgress || {
    studentName: studentName || 'O‘quvchi',
    grade: grade || '1-sinf',
    stars: stars ?? 45,
    streakDays: 3,
    todayExercisesDone: 3,
    dailyGoal: 3,
    unlockedBadges: ['first_star', 'sound_master'],
    diagnosticHistory: lastDiagnostic ? [lastDiagnostic] : [],
    totalExercisesDone: totalExercisesDone ?? 32,
    correctAnswersCount: correctAnswersCount ?? 26,
    moduleProgress: {
      tovush: 6,
      rasm: 5,
      soz: 4,
      gap: 3,
      hikoya: 2,
    },
    lastActive: new Date().toISOString(),
  };

  const currentDate = React.useMemo(() => {
    const baseIso = progress.todayDate || progress.lastActive?.slice(0, 10) || '';
    if (baseIso && /^\d{4}-\d{2}-\d{2}$/.test(baseIso)) {
      const [y, m, d] = baseIso.split('-');
      return `${d}.${m}.${y}`;
    }
    return '—';
  }, [progress.todayDate, progress.lastActive]);

  if (!isOpen) return null;

  const safeModuleProgress = progress.moduleProgress || {
    tovush: 0,
    rasm: 0,
    soz: 0,
    gap: 0,
    hikoya: 0,
  };
  const safeUnlockedBadges = Array.isArray(progress.unlockedBadges) ? progress.unlockedBadges : [];
  const safeStudentName = progress.studentName || 'O‘quvchi';

  const accuracyRate = progress.totalExercisesDone > 0 
    ? Math.round((progress.correctAnswersCount / progress.totalExercisesDone) * 100) 
    : 100;

  const unlockedBadgeTitles = ALL_BADGES
    .filter((b) => safeUnlockedBadges.includes(b.id))
    .map((b) => `${b.icon} ${b.title}`)
    .join(', ');

  const latestDiag = progress.diagnosticHistory && progress.diagnosticHistory.length > 0
    ? progress.diagnosticHistory[0]
    : null;

  const diagnosticSection = latestDiag
    ? `\n🩺 SO‘NGGI LOGOPEDIK DIAGNOSTIKA (${latestDiag.date}):\n• Umumiy ko‘rsatkich: ${latestDiag.totalScore}%\n` +
      (Object.keys(latestDiag.scores || {}) as DiagnosticArea[])
        .map((k) => `• ${DIAGNOSTIC_AREAS_META[k]?.title || k}: ${latestDiag.scores[k]}%`)
        .join('\n')
    : '';

  // Generate clean, formatted text summary for parents
  const reportText = `📊 "NOTIQ-KIDS" — O‘QUVCHI NATIJALARI HISOBOTI

👤 O‘quvchi: ${safeStudentName} (${progress.grade || '1-sinf'})
📅 Sana: ${currentDate}
🔥 Faol mashg‘ulot ketma-ketligi: ${progress.streakDays ?? 0} kun

🏆 ASOSIY YUTUQLAR:
⭐ Jami yulduzlar: ${progress.stars ?? 0} ta
🌟 Kunlik Yulduzlar: ${progress.dailyStarsCount ?? 1} ta
📝 Bajarilgan mashqlar: ${progress.totalExercisesDone ?? 0} ta
🎯 Javoblar aniqligi: ${accuracyRate}%

📚 MASHQLAR BO‘YICHA TARAQQIYOT:
• 👂 Tovushni top: ${safeModuleProgress.tovush ?? 0} / 8 ta mashq
• 🖼️ Rasmini nomla: ${safeModuleProgress.rasm ?? 0} / 8 ta mashq
• 🧩 So‘zni tuz: ${safeModuleProgress.soz ?? 0} / 8 ta mashq
• ✍️ Gap tuz: ${safeModuleProgress.gap ?? 0} / 6 ta mashq
• 📖 Hikoya tuz: ${safeModuleProgress.hikoya ?? 0} / 5 ta mashq
${diagnosticSection}

🎖️ OCHILGAN NISHONLAR:
${unlockedBadgeTitles || 'Birinchi qadam'}

💡 OTA-ONALARGA LOGOPEDIK XULOSA:
${customNote.trim() ? customNote.trim() : `O‘quvchi mashg‘ulotlarni faol bajarmoqda. Har kungi muntazam mashqlar nutq ravonligini oshirishda eng muhim omildir. Bolani doimiy rag‘batlantirib boring!`}

🌐 Notiq-Kids ta’lim platformasi | Eshit. Takrorla. Gapir. Rivojlan!`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(reportText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = reportText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Clipboard copy error:', err);
    }
  };

  const handleDownloadTxt = () => {
    try {
      const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName = progress.studentName.replace(/[^a-zA-Z0-9_\u0400-\u04FF]/g, '_') || 'oquvchi';
      link.href = url;
      link.download = `${safeName}_nutq_natijalari_${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const encodedReportText = encodeURIComponent(reportText);
  const telegramShareUrl = `https://t.me/share/url?text=${encodedReportText}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodedReportText}`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${progress.studentName}ning nutqiy yutuqlari hisoboti`,
          text: reportText,
        });
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div 
      id="share-results-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div 
        id="share-results-modal-card"
        className="relative w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-7 text-left max-h-[90vh] flex flex-col overflow-hidden animate-scale-up"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-black text-xl text-slate-800">
                Natijani ota-onalarga ulashish
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                O‘quvchining yutuqlari va ko‘rsatkichlarini matnli xulosa qilib yuboring
              </p>
            </div>
          </div>

          <button
            type="button"
            id="close-share-modal-btn"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          
          {/* Quick Share Channels Bar: WhatsApp, Telegram, Text File (.txt), Copy */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <a
              id="share-telegram-btn"
              href={telegramShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1E8BC0] text-white px-3 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer shadow-xs active:scale-98"
            >
              <Send className="w-4 h-4" />
              <span>Telegram</span>
            </a>

            <a
              id="share-whatsapp-btn"
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white px-3 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer shadow-xs active:scale-98"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              id="share-download-txt-btn"
              onClick={handleDownloadTxt}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-98 ${
                downloaded
                  ? 'bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              title="Hisobotni .txt fayl sifatida kompyuter yoki telefonga yuklab olish"
            >
              {downloaded ? <Check className="w-4 h-4 text-blue-200" /> : <Download className="w-4 h-4" />}
              <span>{downloaded ? 'Yuklandi (.txt)' : 'Matnli fayl (.txt)'}</span>
            </button>

            <button
              type="button"
              id="share-copy-btn"
              onClick={handleCopy}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-98 ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-900 text-white'
              }`}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-200" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Nusxa olindi!' : 'Nusxa olish'}</span>
            </button>
          </div>

          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <div className="flex justify-end">
              <button
                type="button"
                id="share-native-btn"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer border border-amber-200"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Qurilma orqali boshqa ilovalarga ulashish</span>
              </button>
            </div>
          )}

          {/* Optional Note / Teacher Comment */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Ota-onaga qo‘shimcha izoh yoki tavsiya (ixtiyoriy):</span>
              <span className="text-[11px] text-slate-400 font-normal">Matnga qo‘shiladi</span>
            </label>
            <input
              type="text"
              id="share-custom-note-input"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Masalan: Jasur bugun juda faol qatnashdi, uyda R tovushini takrorlang."
              className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-xl focus:outline-amber-500 bg-slate-50 focus:bg-white transition-colors"
            />
          </div>

          {/* Formatted Text Preview Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>Tayyor xulosa matni ko‘rinishi:</span>
              </span>
              {copied && (
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 animate-pulse">
                  <Check className="w-3.5 h-3.5" />
                  Xotiraga nusxalandi!
                </span>
              )}
            </div>

            <pre className="w-full p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap select-all max-h-56 overflow-y-auto border border-slate-800">
              {reportText}
            </pre>
          </div>

          <p className="text-[11px] text-slate-400 leading-normal">
            💡 Ushbu xulosa matnini to‘g‘ridan-to‘g‘ri nusxalab, maktab yoki ota-onalar guruhiga, shuningdek shaxsiy messenjerga yuborish mumkin.
          </p>

        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            Yopish
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="share-footer-download-btn"
              onClick={handleDownloadTxt}
              className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              {downloaded ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
              <span>{downloaded ? 'Yuklab olindi!' : '.TXT fayl'}</span>
            </button>

            <button
              type="button"
              id="share-confirm-copy-btn"
              onClick={handleCopy}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Matn nusxalandi!' : 'Xulosani nusxalash'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

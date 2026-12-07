import Link from 'next/link';
import { headers } from 'next/headers';
import { Compass, Home, Mic, Sparkles } from 'lucide-react';
import { DEFAULT_LANG, isSupportedLang } from '../lib/seo';

const COPY = {
  uz: {
    badge: '404 • Sahifa topilmadi',
    title: 'Kechirasiz, bu sahifa topilmadi',
    desc: 'Siz izlagan manzil ko‘chirilgan yoki mavjud emas. Bosh sahifaga qaytib, nutq mashqlarini davom ettiring.',
    home: 'Bosh sahifaga qaytish',
    talaffuz: 'Talaffuz trenajyori',
    diagnostika: 'Nutq diagnostikasi',
  },
  ru: {
    badge: '404 • Страница не найдена',
    title: 'К сожалению, эта страница не найдена',
    desc: 'Запрошенный адрес перемещён или не существует. Вернитесь на главную и продолжите логопедические занятия.',
    home: 'На главную',
    talaffuz: 'Тренажёр произношения',
    diagnostika: 'Диагностика речи',
  },
  en: {
    badge: '404 • Page Not Found',
    title: 'Sorry, we couldn’t find that page',
    desc: 'The link you followed may have moved or no longer exists. Return home to continue speech practice.',
    home: 'Back to Home',
    talaffuz: 'Pronunciation Trainer',
    diagnostika: 'Speech Diagnostic',
  },
  kaa: {
    badge: '404 • Бет табылмады',
    title: 'Кешириң, бул бет табылмады',
    desc: 'Сиз излеген мәнзил көширилген ямаса жоқ. Бас бетке қайтып, сөйлеў шынығыўларын даўам еттириң.',
    home: 'Бас бетке қайтыў',
    talaffuz: 'Талаффуз тренажёры',
    diagnostika: 'Сөйлеў диагностикасы',
  },
} as const;

export default async function NotFoundPage() {
  const hdrs = await headers();
  const rawLang = hdrs.get('x-notiq-lang');
  const lang = isSupportedLang(rawLang) ? rawLang : DEFAULT_LANG;
  const copy = COPY[lang];

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-b from-amber-50/80 via-[#FFFDF7] to-orange-50/50">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-amber-200/80 shadow-xl p-8 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-200">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100/80 px-3 py-1 rounded-full">
            {copy.badge}
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
            {copy.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{copy.desc}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Link
            href={`/${lang}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm shadow-md transition-all"
          >
            <Home className="w-4 h-4" />
            <span>{copy.home}</span>
          </Link>
          <Link
            href={`/${lang}/talaffuz`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-sm transition-colors"
          >
            <Mic className="w-4 h-4 text-amber-600" />
            <span>{copy.talaffuz}</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <Link href="/uz" className="hover:text-amber-700 px-1.5">O‘Z</Link>
          <span>•</span>
          <Link href="/ru" className="hover:text-amber-700 px-1.5">RU</Link>
          <span>•</span>
          <Link href="/en" className="hover:text-amber-700 px-1.5">EN</Link>
          <span>•</span>
          <Link href="/kaa" className="hover:text-amber-700 px-1.5">ҚА</Link>
        </div>
      </div>
    </main>
  );
}

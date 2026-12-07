import { DiagnosticQuestion, DiagnosticArea } from '../types';

export const DIAGNOSTIC_AREAS_META: Record<DiagnosticArea, { title: string; desc: string; icon: string; color: string }> = {
  tovush_farqlash: {
    title: "Tovushlarni farqlash",
    desc: "O‘xshash tovushlarni (S-Sh, Z-J, B-P) eshitish va ajrata olish qobiliyati",
    icon: "Ear",
    color: "from-sky-400 to-blue-500",
  },
  tovush_aniqlash: {
    title: "Tovushni so‘z ichidan aniqlash",
    desc: "Tovushning so‘z boshida, o‘rtasida yoki oxirida kelganligini topish",
    icon: "Search",
    color: "from-amber-400 to-orange-500",
  },
  lugat_boyligi: {
    title: "Lug‘at boyligi",
    desc: "Narsalar, harakatlar va sifatlarni to‘g‘ri nomlay olish darajasi",
    icon: "BookOpen",
    color: "from-emerald-400 to-teal-500",
  },
  gap_tuzish: {
    title: "Gap tuzish",
    desc: "So‘zlarni to‘g‘ri grammatik shaklda bog‘lab, to‘liq gap tuza olish",
    icon: "LayoutList",
    color: "from-violet-400 to-purple-500",
  },
  boglanishli_nutq: {
    title: "Bog‘lanishli nutq",
    desc: "Voqealar ketma-ketligini tushunish va mantiqiy hikoya so‘zlab bera olish",
    icon: "MessageSquare",
    color: "from-rose-400 to-pink-500",
  },
};

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  // 1. Tovushlarni farqlash (Q1 & Q2)
  {
    id: 1,
    area: 'tovush_farqlash',
    title: "1-savol. Tovushlarni farqlash",
    instruction: "Qaysi so‘zda «SH» tovushi eshitilyapti?",
    audioText: "Qaysi so'zda SH tovushi eshitilyapti? Shamol, Sabzi, Sarimsoq.",
    options: [
      { id: '1a', text: "Shamol", emoji: "💨", isCorrect: true },
      { id: '1b', text: "Sabzi", emoji: "🥕", isCorrect: false },
      { id: '1c', text: "Savat", emoji: "🧺", isCorrect: false },
    ],
    explanation: "«Shamol» so‘zi boshida «SH» tovushi bor. Sabzi va Savat so‘zlarida esa «S» tovushi mavjud.",
  },
  {
    id: 2,
    area: 'tovush_farqlash',
    title: "2-savol. O‘xshash juftliklar",
    instruction: "«R» va «L» tovushlari: Qaysi so‘zda «R» tovushi bor?",
    audioText: "Qaysi so'zda R tovushi bor? Laylak, Randa, Lampa.",
    options: [
      { id: '2a', text: "Laylak", emoji: "🦤", isCorrect: false },
      { id: '2b', text: "Randa", emoji: "🪚", isCorrect: true },
      { id: '2c', text: "Limon", emoji: "🍋", isCorrect: false },
    ],
    explanation: "«Randa» so‘zi «R» tovushi bilan boshlanadi. Qolgan so‘zlar «L» tovushidan boshlanadi.",
  },

  // 2. Tovushni so‘z ichidan aniqlash (Q3 & Q4)
  {
    id: 3,
    area: 'tovush_aniqlash',
    title: "3-savol. Tovush o‘rnini top",
    instruction: "«KAPALAK» so‘zida «K» tovushi necha marta kelgan?",
    promptWord: "KAPALAK",
    audioText: "Kapalak so'zida K tovushi necha marta eshitiladi?",
    options: [
      { id: '3a', text: "1 marta", emoji: "☝️", isCorrect: false },
      { id: '3b', text: "2 marta (boshida va oxirida)", emoji: "✌️", isCorrect: true },
      { id: '3c', text: "Umuman yo‘q", emoji: "❌", isCorrect: false },
    ],
    explanation: "«Ka-pa-lak» so‘zida «K» tovushi boshida va oxirida — jami 2 marta uchraydi.",
  },
  {
    id: 4,
    area: 'tovush_aniqlash',
    title: "4-savol. So‘z oxiridagi tovush",
    instruction: "Qaysi so‘z «Q» tovushi bilan tugaydi?",
    audioText: "Qaysi so'z Q tovushi bilan tugaydi? Baliq, Olma, Kitob.",
    options: [
      { id: '4a', text: "Baliq", emoji: "🐟", isCorrect: true },
      { id: '4b', text: "Olma", emoji: "🍎", isCorrect: false },
      { id: '4c', text: "Kitob", emoji: "📖", isCorrect: false },
    ],
    explanation: "«Baliq» so‘zining oxirgi tovushi — «Q».",
  },

  // 3. Lug‘at boyligi (Q5 & Q6)
  {
    id: 5,
    area: 'lugat_boyligi',
    title: "5-savol. Umumlashtiruvchi so‘zni top",
    instruction: "Olma, nok, shaftoli, uzum — bular nima?",
    audioText: "Olma, nok, shaftoli, uzum - bular nima?",
    options: [
      { id: '5a', text: "Sabzavotlar", emoji: "🥦", isCorrect: false },
      { id: '5b', text: "Mevalar", emoji: "🍎", isCorrect: true },
      { id: '5c', text: "Idishlar", emoji: "🍽️", isCorrect: false },
    ],
    explanation: "Olma, nok, shaftoli va uzum — mevalar guruhiga kiradi.",
  },
  {
    id: 6,
    area: 'lugat_boyligi',
    title: "6-savol. Qarama-qarshi ma’no (Antonim)",
    instruction: "«Katta» so‘ziga ma’nosi teskari so‘z qaysi?",
    audioText: "Katta so'ziga teskari ma'noli so'z qaysi?",
    options: [
      { id: '6a', text: "Kichik", emoji: "🤏", isCorrect: true },
      { id: '6b', text: "Uzun", emoji: "📏", isCorrect: false },
      { id: '6c', text: "Yumshoq", emoji: "🧸", isCorrect: false },
    ],
    explanation: "«Katta»ning ziddi — «kichik».",
  },

  // 4. Gap tuzish (Q7 & Q8)
  {
    id: 7,
    area: 'gap_tuzish',
    title: "7-savol. So‘zlardan to‘g‘ri gap tuzish",
    instruction: "Qaysi qatordagi so‘zlar to‘g‘ri va mazmunli gap hosil qilgan?",
    audioText: "Qaysi gap to'g'ri va mazmunli tuzilgan?",
    options: [
      { id: '7a', text: "Bola darsga bordi kitob bilan.", emoji: "❓", isCorrect: false },
      { id: '7b', text: "Jasur qiziqarli kitob o‘qiyapti.", emoji: "📖", isCorrect: true },
      { id: '7c', text: "Maktabda o‘quvchi ketdi kelib.", emoji: "❓", isCorrect: false },
    ],
    explanation: "«Jasur qiziqarli kitob o‘qiyapti» jumlasi mantiqiy va grammatik jihatdan to‘liq.",
  },
  {
    id: 8,
    area: 'gap_tuzish',
    title: "8-savol. Tushirib qoldirilgan so‘z",
    instruction: "«Quyosh osmonda charaqlab ...» gapini qaysi so‘z bilan tugatish to‘g‘ri?",
    audioText: "Quyosh osmonda charaqlab nima qilyapti?",
    options: [
      { id: '8a', text: "o‘tiribdi", emoji: "🪑", isCorrect: false },
      { id: '8b', text: "suzmoqda", emoji: "🏊", isCorrect: false },
      { id: '8c', text: "porlamoqda", emoji: "☀️", isCorrect: true },
    ],
    explanation: "Quyosh osmonda charaqlab porlaydi.",
  },

  // 5. Bog‘lanishli nutq (Q9 & Q10)
  {
    id: 9,
    area: 'boglanishli_nutq',
    title: "9-savol. Voqealar ketma-ketligi",
    instruction: "Ertalab turgan bola birinchi nima qilishi kerak?",
    audioText: "Ertalab uyqudan uyg'ongan bola birinchi navbatda nima qiladi?",
    options: [
      { id: '9a', text: "Yuz-qo‘lini yuvadi va tishini tozalaydi", emoji: "🪥", isCorrect: true },
      { id: '9b', text: "Ko‘chada koptok o‘ynaydi", emoji: "⚽", isCorrect: false },
      { id: '9c', text: "Kechki uyquga yotadi", emoji: "🛌", isCorrect: false },
    ],
    explanation: "Ertalab uyqudan turgach birinchi bo‘lib yuvinish va gigiyena qoidalariga amal qilinadi.",
  },
  {
    id: 10,
    area: 'boglanishli_nutq',
    title: "10-savol. Sabab-oqibat bog‘liqligi",
    instruction: "«Osmonda qora bulutlar yig‘ildi va chaqmoq chaqdi, chunki ...»",
    audioText: "Osmonda qora bulutlar yig'ilib chaqmoq chaqdi, keyin nima bo'ladi?",
    options: [
      { id: '10a', text: "tez orada qattiq yomg‘ir yog‘adi", emoji: "🌧️", isCorrect: true },
      { id: '10b', text: "qorbo‘ron o‘ynash vaqti keldi", emoji: "⛄", isCorrect: false },
      { id: '10c', text: "oftobda quyosh ko‘zoynagi kerak", emoji: "🕶️", isCorrect: false },
    ],
    explanation: "Qora bulut va chaqmoqdan so‘ng yomg‘ir yog‘ishi mantiqiy xulosadir.",
  },
];

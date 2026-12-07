/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Self-contained 4-language (Uzbek, Russian, English, Cyrillic Karakalpak)
 * speech normalization, TTS prosody profiles, and Gemini AI logoped prompts.
 */

import {
  UzbekIntonationProfile,
  resolveUzbekIntonation,
  normalizeUzbekSpeechText,
  buildUzbekTtsStyle,
  UZBEK_LOCALE,
  UZBEK_TTS_VOICE_NAME,
  UZBEK_LIVE_SYSTEM_INSTRUCTION,
  UZBEK_TRANSCRIBE_SYSTEM_PROMPT,
} from './uzbek-speech.util.ts';

export type AppLanguage = 'uz' | 'ru' | 'en' | 'kaa';
export type SpeechIntonationProfile = UzbekIntonationProfile;

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['uz', 'ru', 'en', 'kaa'] as const;

export const LANGUAGE_LOCALE_MAP: Record<AppLanguage, string> = {
  uz: UZBEK_LOCALE,
  ru: 'ru-RU',
  en: 'en-US',
  kaa: 'kaa-UZ',
};

export const LANGUAGE_VOICE_MAP: Record<AppLanguage, string> = {
  uz: UZBEK_TTS_VOICE_NAME,
  ru: 'Kore',
  en: 'Kore',
  kaa: 'Kore',
};

export function resolveAppLanguage(lang?: unknown, locale?: unknown): AppLanguage {
  const candidates = [lang, locale];
  for (const raw of candidates) {
    if (typeof raw !== 'string') continue;
    const norm = raw.trim().toLowerCase();
    if (!norm) continue;
    if (norm === 'ru' || norm.startsWith('ru-') || norm === 'russian') return 'ru';
    if (norm === 'en' || norm.startsWith('en-') || norm === 'english') return 'en';
    if (
      norm === 'kaa' ||
      norm.startsWith('kaa-') ||
      norm === 'kk' ||
      norm === 'qr' ||
      norm === 'karakalpak' ||
      norm === 'qaraqalpaq'
    ) {
      return 'kaa';
    }
    if (norm === 'uz' || norm.startsWith('uz-') || norm === 'uzbek') return 'uz';
  }
  return 'uz';
}

export function resolveSpeechIntonation(profile?: string): SpeechIntonationProfile {
  return resolveUzbekIntonation(profile);
}

export function normalizeSpeechText(rawText: string, lang: AppLanguage): string {
  if (!rawText) return '';
  if (lang === 'uz') {
    return normalizeUzbekSpeechText(rawText);
  }

  let text = rawText
    .replace(/[*_#`~]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Separate short hyphenated syllable chains so TTS articulates each syllable cleanly
  if (/^[\p{L}]{1,5}(\s*-\s*[\p{L}]{1,5})+$/u.test(text)) {
    text = text.replace(/\s*-\s*/g, ', ');
  }

  return text;
}

const GENERIC_INTONATION_DIRECTIVES: Record<SpeechIntonationProfile, string> = {
  phoneme:
    'Logopedic phoneme demonstration: crystal-clear, slightly elongated target sound articulation with steady pitch so a child can hear and imitate it easily.',
  syllable:
    'Rhythmic syllable-building intonation: crisp, evenly articulated syllables with clear brief breaks between syllables.',
  word:
    'Clear single-word speech-therapy pronunciation with authentic native word stress and crisp consonant release.',
  sentence:
    'Natural child-friendly sentence prosody with smooth phrasing and warm declarative closure.',
  story:
    'Warm, expressive children’s storyteller intonation: lively, soothing narrative melody with natural breathing pauses.',
  instruction:
    'Friendly primary-school speech-therapist guidance: welcoming, encouraging tone with clear unhurried rhythm.',
  diagnostic:
    'Balanced, neutral speech-assessment delivery with even intonation across choices so no answer is emphasized.',
  warmup:
    'Calm, rhythmic speech warm-up coaching tone synchronized with breathing and lip-gymnastics exercises.',
  celebration:
    'Joyful, warm child-friendly encouragement and praise with an uplifting smiling pitch contour.',
};

export function buildMultilangTtsStyle(
  rate: number = 0.85,
  intonation: SpeechIntonationProfile = 'instruction',
  lang: AppLanguage = 'uz',
  targetSound?: string
): string {
  if (lang === 'uz') {
    return buildUzbekTtsStyle(rate, intonation, UZBEK_LOCALE, targetSound);
  }

  const paceNote =
    rate <= 0.78
      ? 'very slow, deliberate speech-therapy pacing'
      : rate <= 0.92
      ? 'slightly slow, crystal-clear child-friendly pacing'
      : 'natural, warm, articulate conversational pacing';

  const intonationNote =
    GENERIC_INTONATION_DIRECTIVES[intonation] || GENERIC_INTONATION_DIRECTIVES.instruction;
  const cleanTargetSound = targetSound?.trim().slice(0, 6);
  const soundNote = cleanTargetSound
    ? ` Give extra crisp, accurate native articulation to the target sound "${cleanTargetSound}" whenever it appears.`
    : '';

  if (lang === 'ru') {
    return (
      `Locale: ru-RU (Russian). Native Russian female primary-school speech therapist (логопед) speaking pure standard Russian with 100% authentic Moscow/standard Russian pronunciation and stress. ` +
      `Articulate all Russian clinical speech groups clearly: sonorants (Р, Рь, Л, Ль), sibilants (С, Сь, З, Зь, Ц), hushing consonants (Ш, Ж, Ч, Щ), velars (К, Г, Х), hard/soft consonant distinctions, and the central vowel Ы. ` +
      `${intonationNote}${soundNote} Pace: ${paceNote}. Read ONLY the exact Russian text provided without adding extra words.`
    );
  }

  if (lang === 'en') {
    return (
      `Locale: en-US (English). Native American English female primary-school speech-language pathologist speaking clear, warm, natural English for children ages 6 to 10. ` +
      `Articulate English SLP "Late 8+" phonemes accurately: interdental TH (/θ/ think and /ð/ this), bunched/retroflex R (/ɹ/), light and final dark L (/l/ in ball, milk), crisp sibilants & affricates (S, Z, SH /ʃ/, ZH /ʒ/, CH /tʃ/, J /dʒ/), velar nasal NG (/ŋ/), and clear W (/w/) vs V (/v/). ` +
      `${intonationNote}${soundNote} Pace: ${paceNote}. Read ONLY the exact English text provided without adding extra words.`
    );
  }

  // Cyrillic Karakalpak ('kaa')
  return (
    `Locale: kaa-UZ (Karakalpak — Republic of Karakalpakstan, strictly Cyrillic script). Native Karakalpak female primary-school speech therapist speaking pure literary Karakalpak (Қарақалпақ әдебий тили) with authentic Karakalpak Turkic prosody and vowel harmony. ` +
    `Articulate all 16 Karakalpak clinical phonemes distinctly: sonorants Р, Л; sibilants С, З, Ш, Ж, Ч; uvular/glottal Қ, Ғ, Х, Ҳ; velar nasal Ң; and specific Karakalpak vowels Ә, Ө, Ү, Ы. ` +
    `${intonationNote}${soundNote} Pace: ${paceNote}. Read ONLY the exact Karakalpak Cyrillic text provided without adding extra words.`
  );
}

export function getLiveSystemInstruction(lang: AppLanguage): string {
  switch (lang) {
    case 'ru':
      return (
        'Локализация: ru-RU (Русский язык). Вы — добрый, весёлый детский логопед платформы «Notiq-Kids». ' +
        'ПРАВИЛА ОБЩЕНИЯ:\n' +
        '1. Говорите исключительно на чистом литературном русском языке с правильным ударением и чёткой логопедической дикцией.\n' +
        '2. Помогайте ребёнку отрабатывать все 4 группы сложных русских звуков: сонорные (Р, Рь, Л, Ль), свистящие (С, Сь, З, Зь, Ц), шипящие (Ш, Ж, Ч, Щ) и заднеязычные с гласным Ы (К, Г, Х, Ы).\n' +
        '3. Говорите короткими, понятными и тёплыми фразами, немного медленнее обычного.\n' +
        '4. Искренне хвалите ребёнка («Молодец!», «Отлично получилось!», «Умница!») и мягко предлагайте повторить звук вместе.'
      );
    case 'en':
      return (
        'Locale: en-US (English). You are a warm, cheerful primary-school speech-language pathologist on the "Notiq-Kids" platform. ' +
        'CONVERSATION RULES:\n' +
        '1. Speak strictly in clear, friendly, child-appropriate English with natural articulation and gentle pacing.\n' +
        '2. Help the child practice English SLP "Late 8+" sound groups: interdental TH (/θ/, /ð/), bunched R (/ɹ/), light & dark L (/l/), sibilants & affricates (S, Z, SH, ZH, CH, J), and nasal/lip sounds (NG, W, V).\n' +
        '3. Keep replies short, encouraging, and easy for a 6–10 year old child to follow.\n' +
        '4. Celebrate every effort warmly ("Great job!", "Awesome try!", "You nailed it!") and invite them to practice one more sound together.'
      );
    case 'kaa':
      return (
        'Локализация: kaa-UZ (Қарақалпақ тили, тек кирилл әлипбеси). Сиз «Notiq-Kids» балалар нутқын раўажландырыў платформасының меҳрибан, қуўанышлы логопед муғаллимисиз. ' +
        'СӨЙЛЕСИЎ ҚАҒЫЙДАЛАРЫ:\n' +
        '1. Тек таза қарақалпақ әдебий тилинде кирилл әлипбесинде сөйлең ҳәм жазың (латын ҳәриплерин қолламаң).\n' +
        '2. Балаларға 5 артикуляциялық топардағы 16 қарақалпақ дыбысын үйретиң: сонорлар (Р, Л), ысқырық-шыжылдақ (С, З, Ш, Ж, Ч), терең тил арты ҳәм көмей (Қ, Ғ, Х, Ҳ), мурын дыбысы (Ң) ҳәм өзине тән унлылар (Ә, Ө, Ү, Ы).\n' +
        '3. Қысқа, түсиникли, дона-дона ҳәм бираз әсте сөйлең.\n' +
        '4. Баланы ҳәр бир ҳәрекети ушын шын кеўилден мақтаң («Бәрекелла!», «Жақсы айттың!», «Азамат!») ҳәм бирге тәкирарлаўға шақырың.'
      );
    case 'uz':
    default:
      return UZBEK_LIVE_SYSTEM_INSTRUCTION;
  }
}

export function getTranscribeSystemPrompt(lang: AppLanguage): string {
  switch (lang) {
    case 'ru':
      return (
        'Локализация: ru-RU. В этой аудиозаписи говорит ребёнок младшего школьного возраста на русском языке.\n' +
        '1. Точно расшифруй сказанное на грамотном русском языке.\n' +
        '2. Дай краткий, доброжелательный логопедический разбор: какие звуки из 4 групп (сонорные Р/Рь/Л/Ль, свистящие С/Сь/З/Зь/Ц, шипящие Ш/Ж/Ч/Щ, заднеязычные К/Г/Х и гласный Ы) прозвучали чётко, а над какими полезно ещё поработать.\n' +
        '3. Заверши тёплой похвалой («Молодец!», «Отличная попытка!»). Отвечай только на русском языке.'
      );
    case 'en':
      return (
        'Locale: en-US. This audio contains a primary-school child speaking in English.\n' +
        '1. Accurately transcribe what the child said in clean English.\n' +
        '2. Give a short, child-friendly speech-therapy summary noting which English SLP sounds (TH, R, light/dark L, S, Z, SH, ZH, CH, J, NG, W, V) sounded crisp and which ones can improve with playful practice.\n' +
        '3. End with warm encouragement ("Great job!", "Keep shining!"). Reply strictly in English.'
      );
    case 'kaa':
      return (
        'Локализация: kaa-UZ (Қарақалпақ тили, тек кирилл). Бул аудиожазбада баслаўыш класс баласы қарақалпақ тилинде сөйлемекте.\n' +
        '1. Баланың айтқан гәпин таза қарақалпақ кирилл имласында (қ, ғ, ң, ә, ө, ү, ҳ, ы) анық жазып бер.\n' +
        '2. Қысқа ҳәм түсиникли логопедиялық таллаў бер: қайсы дыбыслар (Р, Л, С, З, Ш, Ж, Ч, Қ, Ғ, Х, Ҳ, Ң, Ә, Ө, Ү, Ы) анық шықты ҳәм қайсыларында қосымша шынығыў пайдалы болады.\n' +
        '3. Балаға меҳрибан мақтаў («Бәрекелла!», «Жақсы ҳәрекет!») менен жуўмақла. Жуўап тек қарақалпақ тилинде (кирилл) болсын.'
      );
    case 'uz':
    default:
      return UZBEK_TRANSCRIBE_SYSTEM_PROMPT;
  }
}

export function getChatSystemInstruction(lang: AppLanguage): string {
  switch (lang) {
    case 'ru':
      return (
        'Вы — дружелюбный, заботливый и опытный ИИ-логопед платформы «Notiq-Kids» («Умный Логопед»). ' +
        'Наш девиз: «Слушай. Повторяй. Говори. Развивайся!». ' +
        'Основные задачи:\n' +
        '1. Отвечайте исключительно на грамотном, тёплом русском языке.\n' +
        '2. Помогайте детям с правильным произношением, словесными играми, скороговорками и артикуляционной гимнастикой.\n' +
        '3. Давайте родителям и логопедам практические рекомендации по развитию речи ребёнка.\n' +
        '4. Если спрашивают о конкретной группе или звуке (сонорные Р, Рь, Л, Ль; свистящие С, Сь, З, Зь, Ц; шипящие Ш, Ж, Ч, Щ; заднеязычные К, Г, Х и гласный Ы), пошагово и просто объясните артикуляционные упражнения.'
      );
    case 'en':
      return (
        'You are a friendly, caring, and knowledgeable AI speech therapist ("Smart Speech Tutor") on the "Notiq-Kids" learning platform. ' +
        'Our motto: "Listen. Repeat. Speak. Grow!". ' +
        'Your core goals:\n' +
        '1. Respond strictly in clear, warm, natural English.\n' +
        '2. Teach children clear pronunciation, fun word games, tongue twisters, and mouth/tongue warm-up exercises.\n' +
        '3. Give parents and speech therapists practical, evidence-based tips for child speech development.\n' +
        '4. When asked about a target English sound (TH /θ/ & /ð/, R /ɹ/, light & dark L, S, Z, SH, ZH, CH, J, NG, W, V), explain simple step-by-step articulation exercises.'
      );
    case 'kaa':
      return (
        'Сиз «Notiq-Kids» тәлим платформасының меҳрибан, билимдан жасалма интеллект логопед муғаллимисиз («Ақыллы Нәтиқ Устаз»). ' +
        'Уранымыз: «Есит. Тәкирарла. Сөйле. Раўажлан!». ' +
        'Тийкарғы ўазыйпаларыңыз:\n' +
        '1. Тек таза қарақалпақ әдебий тилинде кирилл әлипбесинде (қ, ғ, ң, ә, ө, ү, ҳ, ы) жуўап бериң — латын ҳәриплерин қолламаң.\n' +
        '2. Балаларға дурыс айтылыў, қызықлы сөз ойынлары, жаңылтпашлар ҳәм логопедиялық шынығыўлар үйретиң.\n' +
        '3. Ата-аналар ҳәм логопедлерге баланың нутқын раўажландырыў бойынша әмелий мәсләҳәтлер бериң.\n' +
        '4. Егер белгили бир дыбыс ямаса топар (Р, Л; С, З, Ш, Ж, Ч; Қ, Ғ, Х, Ҳ; Ң; Ә, Ө, Ү, Ы) ҳаққында соралса, артикуляциялық шынығыўларды басқышпа-басқыш әпиўайы түсиндириң.'
      );
    case 'uz':
    default:
      return (
        "Siz 'Notiq-Kids' ta'lim platformasining ona tili oʻzbek boʻlgan doʻstona, mehribon va bilimdon sun'iy intellekt logoped ustozisiz ('Aqlli Notiq Ustoz'). " +
        "Shiorimiz: 'Eshit. Takrorla. Gapir. Rivojlan!' va 'Har bir bolaning ovozi — muhim!'. " +
        "Asosiy vazifalaringiz:\n" +
        "1. Faqat sof, adabiy oʻzbek tilida (oʻ, gʻ, sh, ch, ng, q, x, h imlo qoidalariga rioya qilib) javob bering.\n" +
        "2. Bolalarga toʻgʻri talaffuz, qiziqarli soʻz oʻyinlari, tez aytishlar va logopedik mashqlar oʻrgating.\n" +
        "3. Ota-onalar va logopedlarga bolaning nutqini rivojlantirish boʻyicha ilmiy va amaliy maslahatlar bering.\n" +
        "4. Agar foydalanuvchi ma'lum bir tovush (masalan: R, L, Sh, S, Ch, Q) haqida soʻrasa, unga artikulyatsion mashqlarni bosqichma-bosqich sodda tushuntiring."
      );
  }
}

export const MASTERY_MANDATORY_SLOGANS: Record<AppLanguage, string> = {
  uz: 'Tabriklaymiz, sen haqiqiy notiqsan!',
  ru: 'Поздравляем, ты настоящий оратор!',
  en: 'Congratulations, you are a true speaker!',
  kaa: 'Қутлықлаймыз, сен ҳақыйқый шешенсең!',
};

const MASTERY_SLOGAN_CHECKS: Record<AppLanguage, string> = {
  uz: 'tabriklaymiz, sen haqiqiy notiqsan',
  ru: 'поздравляем, ты настоящий оратор',
  en: 'congratulations, you are a true speaker',
  kaa: 'қутлықлаймыз, сен ҳақыйқый шешенсең',
};

export function ensureMandatoryMasterySlogan(rawText: string, lang: AppLanguage): string {
  const slogan = MASTERY_MANDATORY_SLOGANS[lang];
  const cleaned = rawText
    .replace(/[*_#`~"]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return slogan;
  const normalizedCheck = cleaned.toLowerCase().replace(/['’‘ʻʼ]/g, '');
  if (normalizedCheck.includes(MASTERY_SLOGAN_CHECKS[lang])) {
    return cleaned;
  }
  return `${slogan} ${cleaned}`;
}

export const MASTERY_SOUND_TRAITS_BY_LANG: Record<
  AppLanguage,
  Record<string, { label: string; trait: string }>
> = {
  uz: {
    R: { label: 'R', trait: 'jarangli, dadil va aniq «R» tovushi (raketa, arava, barakalla kabi soʻzlarda)' },
    L: { label: 'L', trait: 'mayin, ravon va ohangdor «L» tovushi (lola, olma, bulut kabi soʻzlarda)' },
    S: { label: 'S', trait: 'tiniq, yorqin va sof «S» tovushi (savat, soat, osmon kabi soʻzlarda)' },
    SH: { label: 'SH', trait: 'yumshoq, chiroyli va tiniq «SH» tovushi (shar, quyosh, shamol kabi soʻzlarda)' },
    CH: { label: 'CH', trait: 'chaqqon, aniq va shoʻx «CH» tovushi (choynak, qushcha, olcha kabi soʻzlarda)' },
    Q: { label: 'Q', trait: 'chuqur, salobatli va jarangdor «Q» tovushi (quyosh, qalam, qaldirgʻoch kabi soʻzlarda)' },
  },
  ru: {
    'Р': { label: 'Р', trait: 'звонкий, чёткий и раскатистый твёрдый звук «Р» (ракета, радуга, тигр)' },
    'Рь': { label: 'Рь', trait: 'мягкий, звонкий и лёгкий звук «Рь» (река, рябина, фонарь)' },
    'Л': { label: 'Л', trait: 'плавный, чистый твёрдый звук «Л» (лампа, лодка, стол)' },
    'Ль': { label: 'Ль', trait: 'нежный, мелодичный мягкий звук «Ль» (лимон, лиса, апельсин)' },
    'С': { label: 'С', trait: 'чистый и свежий свистящий звук «С» (солнце, самолёт, автобус)' },
    'Сь': { label: 'Сь', trait: 'мягкий и звонкий свистящий звук «Сь» (синица, семечко, гусь)' },
    'З': { label: 'З', trait: 'звонкий твёрдый свистящий звук «З» (зебра, зонтик, арбуз)' },
    'Зь': { label: 'Зь', trait: 'мягкий и певучий свистящий звук «Зь» (зима, зелень, магазин)' },
    'Ц': { label: 'Ц', trait: 'чёткий и быстрый составной звук «Ц» (цветок, цыплёнок, солнце)' },
    'Ш': { label: 'Ш', trait: 'тёплый, уверенный твёрдый шипящий звук «Ш» (шарик, шапка, малыш)' },
    'Ж': { label: 'Ж', trait: 'звонкий, бархатный звук «Ж» (жук, жираф, ёжик)' },
    'Ч': { label: 'Ч', trait: 'мягкий, бодрый и ясный звук «Ч» (чайник, часы, мяч)' },
    'Щ': { label: 'Щ', trait: 'мягкий, долгий и чистый звук «Щ» (щука, щётка, щенок)' },
    'К': { label: 'К', trait: 'чёткий заднеязычный звук «К» (кот, корабль, замок)' },
    'Г': { label: 'Г', trait: 'звонкий глубокий звук «Г» (гриб, груша, радуга)' },
    'Х': { label: 'Х', trait: 'мягкий тёплый заднеязычный звук «Х» (хлеб, хомяк, петух)' },
    'Ы': { label: 'Ы', trait: 'глубокий и чистый гласный звук «Ы» (сыр, мышка, лыжи)' },
  },
  en: {
    TH: { label: 'TH', trait: 'clear interdental "TH" (/θ/ think & /ð/ this)' },
    R: { label: 'R', trait: 'strong, smooth English bunched "R" (/ɹ/ in rocket, rabbit, star)' },
    L: { label: 'L', trait: 'clear light and dark "L" (/l/ in lion, lemon, ball, milk)' },
    S: { label: 'S', trait: 'crisp behind-the-teeth "S" (/s/ in sun, star, bus)' },
    Z: { label: 'Z', trait: 'bright buzzing "Z" (/z/ in zebra, puzzle, buzz)' },
    SH: { label: 'SH', trait: 'smooth rounded "SH" (/ʃ/ in ship, shell, fish)' },
    ZH: { label: 'ZH', trait: 'velvety voiced "ZH" (/ʒ/ in measure, treasure, beige)' },
    CH: { label: 'CH', trait: 'crisp playful "CH" (/tʃ/ in chair, cherry, peach)' },
    J: { label: 'J', trait: 'bouncy voiced "J" (/dʒ/ in jump, giraffe, bridge)' },
    NG: { label: 'NG', trait: 'resonant velar nasal "NG" (/ŋ/ in sing, ring, morning)' },
    W: { label: 'W', trait: 'smooth rounded-lip "W" (/w/ in water, whale, flower)' },
    V: { label: 'V', trait: 'vibrant voiced "V" (/v/ in violin, river, five)' },
  },
  kaa: {
    'Р': { label: 'Р', trait: 'жараңлы, анық ҳәм батыл «Р» дыбысы (ракета, қарбыз, қар)' },
    'Л': { label: 'Л', trait: 'майын, раўан «Л» дыбысы (лала, алма, көл)' },
    'С': { label: 'С', trait: 'таза, анық ысқырық «С» дыбысы (саат, суў, аспан)' },
    'З': { label: 'З', trait: 'жараңлы ысқырық «З» дыбысы (зебра, өзен, жүзим)' },
    'Ш': { label: 'Ш', trait: 'жумсақ, анық шыжылдақ «Ш» дыбысы (шар, қуяш, ағаш)' },
    'Ж': { label: 'Ж', trait: 'жараңлы шыжылдақ «Ж» дыбысы (жулдыз, жаңбыр, әже)' },
    'Ч': { label: 'Ч', trait: 'қысқа, анық «Ч» дыбысы (чемпион, почта, мяч)' },
    'Қ': { label: 'Қ', trait: 'терең, салмақлы «Қ» дыбысы (қарлығаш, қалам, аққуў)' },
    'Ғ': { label: 'Ғ', trait: 'терең, жараңлы «Ғ» дыбысы (ғаз, ағаш, бағман)' },
    'Х': { label: 'Х', trait: 'қатты тил арты «Х» дыбысы (хат, хораз, пахта)' },
    'Ҳ': { label: 'Ҳ', trait: 'жумсақ, еркин көмей «Ҳ» дыбысы (ҳаўа, бәҳәр, меҳрибан)' },
    'Ң': { label: 'Ң', trait: 'майын мурын «Ң» дыбысы (таң, қоңыраў, теңиз)' },
    'Ә': { label: 'Ә', trait: 'жиңишке ашық «Ә» унлысы (әке, әже, сәбиз, бәҳәр)' },
    'Ө': { label: 'Ө', trait: 'жиңишке еринлик «Ө» унлысы (өзен, өрик, көл, сөз)' },
    'Ү': { label: 'Ү', trait: 'жиңишке еринлик «Ү» унлысы (үй, үлкен, гүл, күн)' },
    'Ы': { label: 'Ы', trait: 'жуўан анық «Ы» унлысы (ыссы, балық, алтын, қыс)' },
  },
};

export function buildMasteryCongratsPrompt(params: {
  lang: AppLanguage;
  soundLabel: string;
  soundTrait: string;
  cleanName: string;
  cleanSoundTitle: string;
  allSix: boolean;
}): string {
  const { lang, soundLabel, soundTrait, cleanName, cleanSoundTitle, allSix } = params;
  const slogan = MASTERY_MANDATORY_SLOGANS[lang];

  if (lang === 'ru') {
    return (
      'Ты — добрый, радостный детский логопед платформы «Notiq-Kids».\n' +
      `Ребёнок ${cleanName ? `(${cleanName})` : ''} только что успешно прошёл все 8 этапов (8/8) по звуку «${soundLabel}» (${cleanSoundTitle || soundTrait}) и получил звание «Мастер Речи»` +
      (allSix ? ', а также покорил все 17 звуков и стал Высшим Мастером Речи' : '') +
      '.\n\n' +
      'Задача: напиши тёплое, вдохновляющее поздравление на русском языке из 2–3 коротких предложений для озвучивания.\n' +
      'СТРОГИЕ ПРАВИЛА:\n' +
      `1. В тексте ОБЯЗАТЕЛЬНО должна быть дословно фраза: "${slogan}"\n` +
      `2. Кратко похвали красивый звук «${soundLabel}» (${soundTrait}).\n` +
      (cleanName ? `3. Тепло упомяни имя ребёнка (${cleanName}).\n` : '') +
      '4. Пиши только чистым русским текстом без эмодзи, кавычек, звёздочек и списков.\n' +
      '5. Длина 22–40 слов, чтобы ребёнку было приятно слушать.'
    );
  }

  if (lang === 'en') {
    return (
      'You are a warm, joyful primary-school speech therapist on the "Notiq-Kids" platform.\n' +
      `A child ${cleanName ? `(${cleanName})` : ''} just completed all 8 stages (8/8) for the "${soundLabel}" sound (${cleanSoundTitle || soundTrait}) and earned the "Master Speaker" digital badge` +
      (allSix ? ' and conquered all 12 English sounds to become a Grand Master Speaker' : '') +
      '.\n\n' +
      'Task: write a heartfelt, uplifting 2–3 short-sentence spoken congratulation in English.\n' +
      'STRICT RULES:\n' +
      `1. The text MUST contain this exact sentence verbatim: "${slogan}"\n` +
      `2. Briefly praise their mastery of the "${soundLabel}" sound (${soundTrait}).\n` +
      (cleanName ? `3. Warmly address the child by name (${cleanName}).\n` : '') +
      '4. Output plain spoken English only — no emojis, markdown, asterisks, quotes, or bullet points.\n' +
      '5. Keep total length around 24–42 words so the child beams with pride.'
    );
  }

  if (lang === 'kaa') {
    return (
      'Сен «Notiq-Kids» балалар нутқын раўажландырыў платформасының меҳрибан, қуўанышлы қарақалпақ логопед муғаллимисең.\n' +
      `Бала ${cleanName ? `(${cleanName})` : ''} ҳәзир ғана «${soundLabel}» дыбысы (${cleanSoundTitle || soundTrait}) бойынша барлық 8 басқышты (8/8) табыслы жуўмақлап, «Шешен Уста» белгисин қолға киргизди` +
      (allSix ? ' ҳәм барлық 16 дыбысты толық меңгерип Жоқары Шешен Уста болды' : '') +
      '.\n\n' +
      'Ўазыйпа: Балаға даўыслап оқып берилетуғын 2–3 қысқа гәптен ибарат шын кеўилден қуўандыратуғын қарақалпақша (кирилл) қутлықлаў жаз.\n' +
      'ҚАТАҢ ҚАҒЫЙДАЛАР:\n' +
      `1. Текст ишинде дәл мына гәп сөзбе-сөз болыўы ШӘРТ: "${slogan}"\n` +
      `2. Дәл «${soundLabel}» дыбысының гөззал өзгешелигин (${soundTrait}) қысқаша мақтап өт.\n` +
      (cleanName ? `3. Баланың атын (${cleanName}) жыллы тилге ал.\n` : '') +
      '4. Тек таза қарақалпақ әдебий тилинде кирилл әлипбесинде (қ, ғ, ң, ә, ө, ү, ҳ, ы) жаз. Эмодзи, тырнақша, жулдызша ямаса дизим қоспа.\n' +
      '5. Улыўма узынлығы 22–40 сөз әтирапында болсын.'
    );
  }

  return (
    "Sen 'Notiq-Kids' bolalar nutqini rivojlantirish platformasining mehribon, quvnoq oʻzbek logoped ustozisan.\n" +
    `Bola ${cleanName ? `(${cleanName})` : ''} hozirgina «${soundLabel}» tovushi (${cleanSoundTitle || soundTrait}) boʻyicha barcha 8 bosqichni (8/8) muvaffaqiyatli yakunlab, 'Notiq Ustasi' unvoni va raqamli nishonini qoʻlga kiritdi` +
    (allSix ? ' hamda barcha 6 ta tovushni toʻliq zabt etib Oliy Notiq Ustasi boʻldi' : '') +
    '.\n\n' +
    "Vazifa: Bolaga ovozli oʻqib beriladigan 2–3 qisqa jumladan iborat samimiy, ruhlantiruvchi oʻzbekcha tabrik yoz.\n" +
    "QAT'IY QOIDALAR:\n" +
    `1. Matn ichida aynan mana shu jumla soʻzma-soʻz boʻlishi SHART: "${slogan}"\n` +
    `2. Aynan «${soundLabel}» tovushining goʻzal xususiyatini (${soundTrait}) qisqacha maqtab oʻt.\n` +
    (cleanName ? `3. Bolaning ismini (${cleanName}) iliq tilga ol.\n` : '') +
    "4. Faqat sof oʻzbek adabiy tilida (oʻ, gʻ, sh, ch, ng, ʼ) yoz. Emoji, qoʻshtirnoq, yulduzcha, raqamli roʻyxat yoki izoh qoʻshma — faqat tayyor ogʻzaki tabrik matnini qaytar.\n" +
    "5. Umumiy uzunligi 25–42 soʻz atrofida boʻlsin, bola eshitib quvonsin."
  );
}

export interface EvalLanguageStrings {
  noSpeechToken: string;
  transcribePrompt: string;
  evaluationPrompt: string;
  defaultPraise: string;
  defaultTip: string;
  defaultClarityGood: string;
  defaultClarityLow: string;
  defaultPronGood: string;
  defaultPronLow: string;
  quotaError: string;
  ttsError: string;
  missingTextError: string;
}

export function getPronunciationEvalConfig(params: {
  lang: AppLanguage;
  cleanTarget: string;
  cleanSound: string;
  cleanLevel: string;
  rawTranscript: string;
  noSpeechHeard: boolean;
  acousticSummary?: Record<string, any> | null;
}): EvalLanguageStrings {
  const { lang, cleanTarget, cleanSound, cleanLevel, rawTranscript, noSpeechHeard, acousticSummary } = params;
  const avgClarity = Math.round(Number(acousticSummary?.averageClarity) || 0);
  const peakVol = Math.round(Number(acousticSummary?.peakVolume) || 0);
  const activeRatio = Math.round(Number(acousticSummary?.activeSpeechRatio) || 0);

  if (lang === 'ru') {
    const acousticContext = acousticSummary
      ? `Акустические данные: средняя чёткость ${avgClarity}%, пиковая громкость ${peakVol}%, доля активной речи ${activeRatio}%.`
      : '';
    return {
      noSpeechToken: 'НЕ_СЛЫШНО',
      transcribePrompt:
        'Локализация: ru-RU. В этой аудиозаписи ученик младших классов выполняет логопедическое упражнение на русском языке. ' +
        `Целевое слово или фраза: "${cleanTarget}". ` +
        (cleanSound ? `Отрабатываемый звук: "${cleanSound}". ` : '') +
        'Запиши точно только то русское слово или звук, который реально произнёс ребёнок (без лишних пояснений). ' +
        'Если понятной речи не слышно, напиши только "НЕ_СЛЫШНО".',
      evaluationPrompt:
        'Ты — добрый, бережный детский логопед платформы «Notiq-Kids», говорящий на русском языке.\n' +
        `Целевое слово/фраза: "${cleanTarget}"\n` +
        (cleanSound ? `Целевой звук: "${cleanSound}"\n` : '') +
        (cleanLevel ? `Этап упражнения: "${cleanLevel}"\n` : '') +
        `Распознанная речь ребёнка: "${noSpeechHeard ? '(речь не расслышана)' : rawTranscript}"\n` +
        `${acousticContext}\n\n` +
        'Задача: оцени речь ребёнка по двум критериям — 1) ЧЁТКОСТЬ (громкость, плавность, разборчивость) и 2) ПРАВИЛЬНОЕ ПРОИЗНОШЕНИЕ (точность целевого звука и слова) и напиши тёплую русскую голосовую обратную связь.\n' +
        '- Если речи не слышно: clarityScore и pronunciationScore <= 15, isSuccess=false, мягко попроси говорить ближе к микрофону.\n' +
        '- Если слово/звук произнесены правильно или очень близко: pronunciationScore 70..100, isSuccess=true.\n' +
        '- Если частично верно: pronunciationScore 40..69, isSuccess=false, дай простой артикуляционный совет.\n' +
        '- spokenFeedbackText: 2–3 коротких тёплых предложения на живом русском языке без эмодзи и цифр.\n' +
        '- Все текстовые поля ответа должны быть строго на русском языке.',
      defaultPraise: 'Отличная попытка!',
      defaultTip: 'Попробуй произнести звук спокойно, чётко и не торопясь.',
      defaultClarityGood: 'Твой голос прозвучал чисто и разборчиво.',
      defaultClarityLow: 'Постарайся говорить чуть громче и ближе к микрофону.',
      defaultPronGood: `Слово «${cleanTarget}» прозвучало очень правильно!`,
      defaultPronLow: `Давай ещё раз спокойно повторим звуки в слове «${cleanTarget}».`,
      quotaError: 'Лимит голоса Gemini временно заполнен. Попробуйте снова чуть позже.',
      ttsError: 'Не удалось создать русскую озвучку. Попробуйте ещё раз.',
      missingTextError: 'Текст для озвучивания не указан.',
    };
  }

  if (lang === 'en') {
    const acousticContext = acousticSummary
      ? `Acoustic metrics: average clarity ${avgClarity}%, peak volume ${peakVol}%, active speech ratio ${activeRatio}%.`
      : '';
    return {
      noSpeechToken: 'UNHEARD',
      transcribePrompt:
        'Locale: en-US. A primary-school child is practicing English speech pronunciation in this recording. ' +
        `Target word or phrase: "${cleanTarget}". ` +
        (cleanSound ? `Target sound: "${cleanSound}". ` : '') +
        'Transcribe strictly what the child actually spoke in English with no extra commentary. ' +
        'If no intelligible speech is heard, reply strictly with "UNHEARD".',
      evaluationPrompt:
        'You are a warm, encouraging primary-school speech-language pathologist on the "Notiq-Kids" platform speaking English.\n' +
        `Target word/phrase: "${cleanTarget}"\n` +
        (cleanSound ? `Target sound: "${cleanSound}"\n` : '') +
        (cleanLevel ? `Exercise stage: "${cleanLevel}"\n` : '') +
        `Heard child transcript: "${noSpeechHeard ? '(no clear speech heard)' : rawTranscript}"\n` +
        `${acousticContext}\n\n` +
        'Task: evaluate the child’s speech on 1) CLARITY (volume, steadiness, crispness) and 2) ACCURATE PRONUNCIATION (target sound & word match), plus write a warm spoken English feedback message.\n' +
        '- If no speech heard: clarityScore and pronunciationScore <= 15, isSuccess=false, kindly invite them to speak closer and clearer.\n' +
        '- If accurate or very close: pronunciationScore 70..100, isSuccess=true.\n' +
        '- If partially matched: pronunciationScore 40..69, isSuccess=false, give a simple mouth/tongue articulation tip.\n' +
        '- spokenFeedbackText: 2–3 short friendly English sentences with no emojis or numbers.\n' +
        '- All text fields in the JSON must be strictly in English.',
      defaultPraise: 'Great effort!',
      defaultTip: 'Try saying the sound slowly and clearly one more time.',
      defaultClarityGood: 'Your voice sounded clear and steady.',
      defaultClarityLow: 'Try speaking a little louder and closer to the microphone.',
      defaultPronGood: `You pronounced "${cleanTarget}" clearly and accurately!`,
      defaultPronLow: `Let us practice the sounds in "${cleanTarget}" slowly together.`,
      quotaError: 'Gemini voice quota is temporarily full. Please try again shortly.',
      ttsError: 'Could not generate English voice audio. Please try again.',
      missingTextError: 'No text was provided for speech synthesis.',
    };
  }

  if (lang === 'kaa') {
    const acousticContext = acousticSummary
      ? `Акустикалық өлшемлер: орташа анықлық ${avgClarity}%, ең жоқары даўыс күши ${peakVol}%, белсенди нутқ үлеси ${activeRatio}%.`
      : '';
    return {
      noSpeechToken: 'ЕСТИЛМЕДИ',
      transcribePrompt:
        'Локализация: kaa-UZ (Қарақалпақ тили, кирилл). Бул аудиода баслаўыш класс баласы қарақалпақ тилинде айтылыў шынығыўын орынламақта. ' +
        `Мақсетли сөз ямаса гәп: "${cleanTarget}". ` +
        (cleanSound ? `Шынығылып атырған дыбыс: "${cleanSound}". ` : '') +
        'Тек баланың ҳақыйқатта айтқан қарақалпақша сөзин ямаса дыбысын кирилл әлипбесинде анық жазып бер (артықша түсиндирмесиз). ' +
        'Егер түсиникли нутқ естилмесе, тек "ЕСТИЛМЕДИ" деп жаз.',
      evaluationPrompt:
        'Сен «Notiq-Kids» платформасының меҳрибан қарақалпақ логопед муғаллимисең.\n' +
        `Мақсетли сөз/гәп: "${cleanTarget}"\n` +
        (cleanSound ? `Мақсетли дыбыс: "${cleanSound}"\n` : '') +
        (cleanLevel ? `Шынығыў басқышы: "${cleanLevel}"\n` : '') +
        `Баладан естилген транскрипция: "${noSpeechHeard ? '(анық нутқ естилмеди)' : rawTranscript}"\n` +
        `${acousticContext}\n\n` +
        'Ўазыйпа: Баланың нутқын еки тийкарғы өлшем бойынша — 1) АНЫҚЛЫҚ (даўыс бәлентлиги, раўанлығы) ҳәм 2) ДУРЫС АЙТЫЛЫЎ (мақсетли дыбыс ҳәм сөздиң дурыс айтылыўы) бойынша баҳала ҳәм қысқа қарақалпақша (кирилл) аудио-жуўап текстин жаз.\n' +
        '- Егер нутқ естилмеген болса: clarityScore ҳәм pronunciationScore 15 тен аспасын, isSuccess=false болсын.\n' +
        '- Егер дурыс ямаса жүдә жақын айтқан болса: pronunciationScore 70..100, isSuccess=true болсын.\n' +
        '- Егер қысман сәйкес болса: pronunciationScore 40..69, isSuccess=false болсын ҳәм әпиўайы артикуляциялық мәсләҳәт бер.\n' +
        '- spokenFeedbackText: 2–3 қысқа гәптен ибарат тәбийғый қарақалпақша (кирилл) текст, эмодзисиз.\n' +
        '- Барлық текст майданлары таза қарақалпақ кирилл әлипбесинде (қ, ғ, ң, ә, ө, ү, ҳ) болсын.',
      defaultPraise: 'Жақсы ҳәрекет!',
      defaultTip: 'Дыбысты асықпай, дона-дона айтып көриң.',
      defaultClarityGood: 'Даўысыңыз анық ҳәм раўан естилди.',
      defaultClarityLow: 'Даўысыңызды бираз бәлентирек ҳәм микрофонға жақынырақ айтың.',
      defaultPronGood: `«${cleanTarget}» сөзин жүдә дурыс айттыңыз!`,
      defaultPronLow: `«${cleanTarget}» сөзиндеги дыбысларды және бир мәрте әсте тәкирарлап көриң.`,
      quotaError: 'Gemini даўыс лимити ўақытша толды. Бираздан соң қайта урынып көриң.',
      ttsError: 'Қарақалпақша даўыс жаратыўда қәтелик жүз берди.',
      missingTextError: 'Оқылатуғын текст киргизилмеди.',
    };
  }

  const acousticContext = acousticSummary
    ? `Akustik o‘lchovlar: o‘rtacha tiniqlik ${avgClarity}%, eng yuqori ovoz kuchi ${peakVol}%, faol nutq ulushi ${activeRatio}%.`
    : '';
  return {
    noSpeechToken: 'ESHITILMADI',
    transcribePrompt:
      "Lokalizatsiya: uz-UZ. Ushbu audioda boshlang‘ich sinf bolasi o‘zbek tilida talaffuz mashqi bajarmoqda. " +
      `Maqsadli so‘z yoki ibora: "${cleanTarget}". ` +
      (cleanSound ? `Mashq qilinayotgan tovush: "${cleanSound}". ` : '') +
      "Faqat bolaning haqiqatda aytgan o‘zbekcha so‘zini yoki tovushini aniq yozib ber (ortiqcha izohsiz). " +
      "Agar hech qanday tushunarli nutq yoki tovush eshitilmasa, faqat 'ESHITILMADI' deb yoz.",
    evaluationPrompt:
      "Sen 'Notiq-Kids' platformasining ona tili oʻzbek boʻlgan mehribon, kamsitmaydigan bolalar logoped ustozisan.\n" +
      `Maqsadli soʻz/ibora: "${cleanTarget}"\n` +
      (cleanSound ? `Maqsadli tovush: "${cleanSound}"\n` : '') +
      (cleanLevel ? `Mashq darajasi: "${cleanLevel}"\n` : '') +
      `Boladan eshitilgan transkripsiya: "${noSpeechHeard ? '(aniq nutq eshitilmadi)' : rawTranscript}"\n` +
      `${acousticContext}\n\n` +
      "Vazifa: Bolaning nutqini ikki asosiy mezon boʻyicha — 1) TINIQLIK (ovoz balandligi, ravonligi, dona-dona eshitilishi) va 2) TOʻGʻRI TALAFFUZ (maqsadli tovush va soʻzning toʻgʻri aytilishi) boʻyicha bahola hamda bolaga aytib beriladigan qisqa oʻzbekcha audio-aloqa matnini yoz.\n" +
      "- Agar nutq eshitilmagan boʻlsa: clarityScore va pronunciationScore 15 dan oshmasin, isSuccess=false boʻlsin, muloyimlik bilan mikrofonga yaqinroq va balandroq aytishni soʻra.\n" +
      "- Agar bola maqsadli soʻz/tovushga yaqin yoki toʻgʻri aytgan boʻlsa: pronunciationScore 70..100, isSuccess=true boʻlsin.\n" +
      "- Agar qisman mos boʻlsa: pronunciationScore 40..69, isSuccess=false boʻlsin va aniq, sodda artikulyatsion maslahat ber.\n" +
      "- spokenFeedbackText 2–3 qisqa jumladan iborat, tabiiy jonli ogʻzaki oʻzbek tilida (hech qanday raqamli belgi yoki emojisiz) boʻlsin: avval iliq maqtov, soʻng tiniqlik va toʻgʻri talaffuz boʻyicha qisqa fikr hamda maslahat.\n" +
      "- Barcha matnlar sof oʻzbek adabiy tilida (oʻ, gʻ, sh, ch, ng, tutuq belgisi) boʻlsin.",
    defaultPraise: 'Yaxshi harakat!',
    defaultTip: 'Tovushni shoshilmasdan, dona-dona talaffuz qilib ko‘ring.',
    defaultClarityGood: 'Ovozingiz tiniq va aniq eshitildi.',
    defaultClarityLow: 'Ovozingizni biroz balandroq va dona-dona chiqarishga harakat qiling.',
    defaultPronGood: `«${cleanTarget}» so‘zini to‘g‘ri talaffuz qildingiz.`,
    defaultPronLow: `«${cleanTarget}» so‘zidagi tovushlarni yana bir bor sekin takrorlab ko‘ring.`,
    quotaError: 'Gemini ovoz limiti vaqtincha to‘ldi. Birozdan so‘ng qayta urinib ko‘ring.',
    ttsError: 'Gemini TTS audio qaytarmadi. Iltimos, qayta urinib ko‘ring.',
    missingTextError: 'Matn kiritilmadi',
  };
}

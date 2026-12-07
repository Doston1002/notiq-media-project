import { Story } from '../../types';

/**
 * 1-sinf uchun qo‘shimcha 23 ta interaktiv hikoya.
 * Mavjud 5 ta 1-sinf hikoyasi (SH, S, Z, L, CH) bilan birga har bir tovushda 4 tadan = 28 ta hikoya bo‘ladi.
 */
export const GRADE_1_EXTRA_STORIES: Story[] = [
  // ===================== 1-SINF: R TOVUSHI (4 ta) =====================
  {
    id: 'g1-r-1',
    title: 'Ramazon va qizil arava',
    targetSound: 'R',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🚜',
    summary: 'Ramazon bobosiga qizil aravachada pishgan pomidor va sabzilarni tashishda yordam beradi.',
    text: `Erta tongda quyosh charaqlab chiqdi. Ramazon bobosi bilan birga kichik tomorqaga bordi.

Tomorqada qizil pomidor va shirin qovunlar pishgan edi. Ramazon o‘zining kichkina qizil aravasini olib keldi.

U bobosi uzgan pomidorlarni ehtiyotlab aravaga terdi. Keyin aravani sekin surib, oshxona eshigigacha olib bordi.

Bobosi Ramazonning boshini silab: «Barakalla, chaqqon yordamchim!» dedi. Ramazon bundan juda xursand bo‘ldi.`,
    targetWords: ['Ramazon', 'arava', 'tomorqa', 'pomidor', 'terdi', 'surib', 'barakalla', 'xursand'],
    vocabulary: [
      { word: 'Arava', meaning: 'Yuk tashish uchun g‘ildirakli kichik vosita', soundHighlight: 'O‘rtasida R' },
      { word: 'Tomorqa', meaning: 'Uy yonidagi sabzavot va meva ekiladigan yer', soundHighlight: 'O‘rtasida R' },
      { word: 'Charaqlash', meaning: 'Quyoshning yorqin nur sochishi', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ramazon bobosi bilan qayerga bordi?',
        options: ['Daryo bo‘yiga', 'Kichik tomorqaga', 'Bozorga'],
        correctIndex: 1,
        explanation: 'Ramazon erta tongda bobosi bilan uy yonidagi kichik tomorqaga bordi.',
      },
      {
        id: 2,
        question: 'Ramazon pomidorlarni nimada tashidi?',
        options: ['Qizil aravada', 'Katta qopda', 'Paqirda'],
        correctIndex: 0,
        explanation: 'Ramazon bobosi uzgan pomidorlarni kichkina qizil aravasida tashidi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ramazon erta tongda bobosi bilan tomorqaga chiqdi', emoji: '🌅' },
      { id: 2, order: 2, text: 'Qizil pomidorlarni aravachaga terib chiqdi', emoji: '🍅' },
      { id: 3, order: 3, text: 'Aravani surib oshxona eshigigacha olib bordi', emoji: '🚜' },
      { id: 4, order: 4, text: 'Bobosi Ramazonni maqtab rahmat aytdi', emoji: '😊' },
    ],
    speakingPrompt: '«Ramazon», «arava», «pomidor» va «barakalla» so‘zlarida R tovushini aniq aytib, 2 ta gap tuzing.',
    moral: 'Kattalarga yordam berish har bir odobli bolaga yarashadi.',
  },
  {
    id: 'g1-r-2',
    title: 'Ra’noning rangli qalamlari',
    targetSound: 'R',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🖍️',
    summary: 'Ra’no yangi rangli qalamlari bilan bahor rasmini chizib, do‘sti bilan bo‘lishadi.',
    text: `Ra’noga onasi yangi rangli qalamlar qutisini sovg‘a qildi. Qutida qizil, sariq, yashil va ko‘k qalamlar bor edi.

Ra’no oq qog‘ozga chiroyli archa, sariq quyosh va qizil atirgul chizdi. Shu payt uning yoniga qo‘shni bola Murod keldi.

Murodning qizil qalami sinib qolgan edi. Ra’no ikkilanmay o‘zining qizil qalamini Murodga uzatdi.

Ikkovlon birga ajoyib rasm chizishdi va uni devorga osib qo‘yishdi.`,
    targetWords: ['Ra’no', 'rangli', 'qizil', 'sariq', 'archa', 'atirgul', 'Murod', 'rasm'],
    vocabulary: [
      { word: 'Rangli', meaning: 'Turli bo‘yoq va tuslarga ega', soundHighlight: 'Boshida R' },
      { word: 'Atirgul', meaning: 'Xushbo‘y hidli chiroyli gul', soundHighlight: 'O‘rtasida R' },
      { word: 'Ikkilanmay', meaning: 'Darhol, o‘ylab o‘tirmasdan', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Onasi Ra’noga nima sovg‘a qildi?',
        options: ['Yangi rangli qalamlar qutisini', 'Koptok', 'Qo‘g‘irchoq'],
        correctIndex: 0,
        explanation: 'Onasi Ra’noga yangi rangli qalamlar qutisini sovg‘a qildi.',
      },
      {
        id: 2,
        question: 'Ra’no qo‘shni bola Murodga qanday yordam berdi?',
        options: ['Qog‘oz berdi', 'O‘zining qizil qalamini berib turdi', 'Kitob o‘qib berdi'],
        correctIndex: 1,
        explanation: 'Murodning qizil qalami singani uchun Ra’no o‘z qalamini unga uzatdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Onasi Ra’noga rangli qalamlar sovg‘a qildi', emoji: '🎁' },
      { id: 2, order: 2, text: 'Ra’no qog‘ozga archa va atirgul rasmini chizdi', emoji: '🖍️' },
      { id: 3, order: 3, text: 'Qalami singan Murodga qizil qalamini berib turdi', emoji: '🤝' },
      { id: 4, order: 4, text: 'Bolalar chizgan rasmlarini devorga osishdi', emoji: '🖼️' },
    ],
    speakingPrompt: '«Ra’no», «rangli», «Murod» va «rasm» so‘zlarini aniq talaffuz qilib, hikoyani qisqacha ayting.',
    moral: 'Do‘stlar bilan bor narsani bo‘lishish o‘yin va ijodni yanada quvonchli qiladi.',
  },
  {
    id: 'g1-r-3',
    title: 'Bahorgi yomg‘ir va kamalak',
    targetSound: 'R',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🌈',
    summary: 'Abror derazadan bahorgi yomg‘ir yog‘ishini va osmonda rang-barang kamalak chiqishini kuzatadi.',
    text: `Tushdan keyin osmonda kulrang bulutlar to‘plandi. Ko‘p o‘tmay mayin bahorgi yomg‘ir yog‘a boshladi.

Abror deraza yonida turib, yomg‘ir tomchilarining barglarga tushishini tomosha qildi. Hovlidagi daraxtlar yomg‘irdan keyin yanada yashnab ketdi.

Bir ozdan so‘ng bulutlar tarqalib, quyosh nuri porladi. Osmonda yetti rangli go‘zal kamalak paydo bo‘ldi.

Abror quvonib onasini chaqirdi va ular birgalikda rangli kamalakni tomosha qilishdi.`,
    targetWords: ['Abror', 'bahorgi', 'yomg‘ir', 'deraza', 'daraxtlar', 'porladi', 'rangli', 'bulutlar'],
    vocabulary: [
      { word: 'Porlash', meaning: 'Yorqin nur taratib ko‘rinish', soundHighlight: 'O‘rtasida R' },
      { word: 'Kamalak', meaning: 'Yomg‘irdan keyin osmonda chiqadigan yetti rangli yoy', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Yashnash', meaning: 'O‘simliklarning toza va ko‘rkam bo‘lib ochilishi', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Abror yomg‘irni qayerdan tomosha qildi?',
        options: ['Ko‘chadan', 'Deraza yonidan', 'Bog‘dan'],
        correctIndex: 1,
        explanation: 'Abror uy ichidan, deraza yonida turib yomg‘irni tomosha qildi.',
      },
      {
        id: 2,
        question: 'Yomg‘irdan so‘ng quyosh chiqqach osmonda nima paydo bo‘ldi?',
        options: ['Yetti rangli kamalak', 'Qor', 'Yulduzlar'],
        correctIndex: 0,
        explanation: 'Quyosh nuri porlashi bilan osmonda yetti rangli go‘zal kamalak chiqdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Osmonda kulrang bulutlar to‘planib yomg‘ir yog‘di', emoji: '🌧️' },
      { id: 2, order: 2, text: 'Abror derazadan yomg‘ir tomchilarini kuzatdi', emoji: '🪟' },
      { id: 3, order: 3, text: 'Bulutlar tarqab quyosh yana porladi', emoji: '☀️' },
      { id: 4, order: 4, text: 'Abror onasi bilan yetti rangli kamalakni ko‘rdi', emoji: '🌈' },
    ],
    speakingPrompt: '«Abror», «yomg‘ir», «deraza» va «rangli» so‘zlarida R tovushini tiniq aytib bering.',
    moral: 'Tabiat hodisalarini diqqat bilan kuzatish bolaning dunyoqarashini boyitadi.',
  },
  {
    id: 'g1-r-4',
    title: 'Anor bog‘idagi parvoz',
    targetSound: 'R',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🪁',
    summary: 'Bahriddin akasi bilan qog‘oz varrak yasab, anor bog‘i yonidagi maydonda uchiradi.',
    text: `Kuzning shamolli kuni edi. Bahriddin akasi Farrux bilan qog‘ozdan yengil varrak yasadi.

Varrakning dumi qizil va sariq lentalar bilan bezatildi. Ular anor bog‘i chetidagi keng maydonga chiqishdi.

Bahriddin varrak ipini ushlab yugurdi. Shamol varrakni tezda yuqoriga ko‘tardi. Varrak osmonda qushdek parvoz qildi.

Bolalar varrakning baland uchishini ko‘rib qarsak chalib quvonishdi.`,
    targetWords: ['Bahriddin', 'Farrux', 'varrak', 'anor', 'sariq', 'parvoz', 'qarsak', 'yuqoriga'],
    vocabulary: [
      { word: 'Varrak', meaning: 'Shamol yordamida ip bilan uchiriladigan qog‘oz o‘yinchoq', soundHighlight: 'O‘rtasida R' },
      { word: 'Anor', meaning: 'Ichida qizil shirador donachalari bor foydali meva', soundHighlight: 'Oxirida R' },
      { word: 'Qarsak', meaning: 'Quvonchdan ikki kaftni bir-biriga urish', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bahriddin akasi Farrux bilan nima yasadi?',
        options: ['Qog‘oz kema', 'Yengil qog‘oz varrak', 'Yog‘och mashina'],
        correctIndex: 1,
        explanation: 'Bahriddin akasi bilan qog‘ozdan yengil varrak yasadi.',
      },
      {
        id: 2,
        question: 'Varrakni osmonga nima ko‘tardi?',
        options: ['Shamol', 'Yomg‘ir', 'Qush'],
        correctIndex: 0,
        explanation: 'Kuzning shamoli varrakni tezda yuqoriga ko‘tardi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Bahriddin va Farrux qog‘ozdan varrak yasashdi', emoji: '✂️' },
      { id: 2, order: 2, text: 'Varrak dumini rangli lentalar bilan bezashdi', emoji: '🎀' },
      { id: 3, order: 3, text: 'Anor bog‘i yonidagi keng maydonga chiqishdi', emoji: '🌿' },
      { id: 4, order: 4, text: 'Varrak shamolda baland osmonga parvoz qildi', emoji: '🪁' },
    ],
    speakingPrompt: '«Bahriddin», «varrak», «anor» va «parvoz» so‘zlarini dona-dona aytib, varrak uchirish haqida gapiring.',
    moral: 'O‘z qo‘li bilan yasagan o‘yinchoq bilan o‘ynash bolaga alohida zavq beradi.',
  },

  // ===================== 1-SINF: L TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g1-l-2',
    title: 'Alisher va sariq limon',
    targetSound: 'L',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍋',
    summary: 'Alisher buvisi bilan issiqxonada o‘sgan limon daraxtini parvarish qiladi va choyga limon soladi.',
    text: `Alisherning bobosi hovlidagi issiqxonada limon ko‘chati o‘stirgan. Barglari yashil, mevalari esa sariq va xushbo‘y edi.

Alisher har kuni limon daraxtiga iliq suv quyishda bobosiga ko‘maklashardi. Bir kuni eng katta sariq limon pishib yetildi.

Buvisi undan ikki tilim kesib, issiq ko‘k choyga soldi. Xona ichi ajoyib limon hidi bilan to‘ldi.

Alisher choy ichib: «Limonli choy juda foydali va mazali ekan!» dedi.`,
    targetWords: ['Alisher', 'limon', 'yashil', 'iliq', 'tilim', 'limonli', 'foydali', 'mazali'],
    vocabulary: [
      { word: 'Limon', meaning: 'Nordon ta’mli, darmondoriga boy sariq meva', soundHighlight: 'Boshida L' },
      { word: 'Tilim', meaning: 'Pichoq bilan yupqa kesilgan meva bo‘lagi', soundHighlight: 'O‘rtasida L' },
      { word: 'Foydali', meaning: 'Sog‘liq uchun yaxshi ta’sir qiladigan', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bobosi issiqxonada qanday meva o‘stirgan edi?',
        options: ['Olma', 'Limon', 'Banan'],
        correctIndex: 1,
        explanation: 'Alisherning bobosi issiqxonada limon daraxti o‘stirgan edi.',
      },
      {
        id: 2,
        question: 'Buvisi pishgan limondan qanday foydalandi?',
        options: ['Ikki tilim kesib issiq choyga soldi', 'Muzlatgichga yashirdi', 'Qo‘shniga berdi'],
        correctIndex: 0,
        explanation: 'Buvisi limondan ikki tilim kesib, issiq ko‘k choyga soldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Alisher bobosi bilan issiqxonaga kirdi', emoji: '🏡' },
      { id: 2, order: 2, text: 'Limon ko‘chatiga iliq suv quyib parvarish qildi', emoji: '💧' },
      { id: 3, order: 3, text: 'Eng katta sariq limon pishib yetildi', emoji: '🍋' },
      { id: 4, order: 4, text: 'Buvisi choyga limon solib hammaga ulashdi', emoji: '🍵' },
    ],
    speakingPrompt: '«Alisher», «limon», «iliq» va «mazali» so‘zlarida L tovushini aniq aytib, 2 ta gap tuzing.',
    moral: 'O‘simliklarga mehr bilan qaralsa, ular bizga foydali hosil beradi.',
  },
  {
    id: 'g1-l-3',
    title: 'Laylo va uchta olma',
    targetSound: 'L',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍎',
    summary: 'Laylo bog‘dan tergan uchta qizil olmani ukasi va do‘sti bilan teng bo‘lishadi.',
    text: `Laylo bog‘dagi olma daraxti tagida uchta qip-qizil olma topdi. Olmalar juda chiroyli va pishgan edi.

Laylo olmalarni toza suvda yuvdi. Birinchi olmani kichik ukasi Bilolga berdi. Ikkinchi olmani dugonasi Malika bilan bo‘lishdi.

Uchinchi olmani esa o‘zi mazza qilib yedi. Bolalar birgalikda kulishib, bog‘da quvnoq o‘ynashdi.

Onasi Layloning saxiy ishini ko‘rib, uni mehr bilan quchoqladi.`,
    targetWords: ['Laylo', 'olma', 'Bilol', 'Malika', 'bo‘lishdi', 'kulishib', 'quchoqladi', 'bolalar'],
    vocabulary: [
      { word: 'Saxiy', meaning: 'Boshqalar bilan bajonidil bo‘lishadigan, qo‘li ochiq', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Bo‘lishish', meaning: 'Bor narsani boshqalarga ham ulashish', soundHighlight: 'O‘rtasida L' },
      { word: 'Dugona', meaning: 'Yaqin qiz o‘rtoq', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Laylo olma daraxti tagidan nechta olma topdi?',
        options: ['Bitta', 'Uchta', 'O‘nta'],
        correctIndex: 1,
        explanation: 'Laylo olma daraxti tagidan uchta qip-qizil olma topdi.',
      },
      {
        id: 2,
        question: 'Laylo olmalarni kimlar bilan bo‘lishdi?',
        options: ['Ukasi Bilol va dugonasi Malika bilan', 'Hech kim bilan', 'Faqat mushukcha bilan'],
        correctIndex: 0,
        explanation: 'Laylo birinchi olmani ukasi Bilolga, ikkinchisini dugonasi Malikaga berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Laylo bog‘dan uchta qizil olma topdi', emoji: '🍎' },
      { id: 2, order: 2, text: 'Olmalarni toza suvda yaxshilab yuvdi', emoji: '🚰' },
      { id: 3, order: 3, text: 'Bilol va Malika bilan olmalarni bo‘lishdi', emoji: '👧' },
      { id: 4, order: 4, text: 'Onasi Layloning saxiyligidan xursand bo‘ldi', emoji: '💛' },
    ],
    speakingPrompt: '«Laylo», «olma», «Bilol» va «Malika» so‘zlarini ravon aytib, bo‘lishish haqida gapiring.',
    moral: 'Yaxshi narsani yaqinlar bilan bo‘lishish quvonchni ikki baravar oshiradi.',
  },
  {
    id: 'g1-l-4',
    title: 'Lampa nuri va ertak kitob',
    targetSound: 'L',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '💡',
    summary: 'Dilshod kechqurun stol lampasini yoqib, onasi bilan qiziqarli ertak kitobini o‘qiydi.',
    text: `Kech kirib, xona qorong‘ilashdi. Dilshod dars stoliga o‘tirdi va kichik stol lampasini yoqdi.

Lampa yumshoq va yorug‘ nur sochdi. Dilshod javondan rasmli ertak kitobini oldi. Kitobda tulki, laylak va olmaxon haqida qiziqarli hikoyalar bor edi.

Onasi Dilshodning yoniga o‘tirib, har bir so‘zni sekin va ravon o‘qishda yordam berdi.

Dilshod ertakni tugatgach, lampani o‘chirdi va shirin uyquga ketdi.`,
    targetWords: ['lampa', 'Dilshod', 'stoli', 'rasmli', 'tulki', 'laylak', 'olmaxon', 'qiziqarli'],
    vocabulary: [
      { word: 'Lampa', meaning: 'Xonani yoki dars stolini yoritadigan chiroq', soundHighlight: 'Boshida L' },
      { word: 'Ravon', meaning: 'Tutilmasdan, tekis va tushunarli o‘qish', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Olmaxon', meaning: 'Daraxtda yashaydigan, yong‘oq sevuvchi chaqqon hayvon', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Dilshod kechqurun o‘qish uchun nimani yoqdi?',
        options: ['Televizorni', 'Kichik stol lampasini', 'Fonarni'],
        correctIndex: 1,
        explanation: 'Xona qorong‘ilashgach, Dilshod kichik stol lampasini yoqdi.',
      },
      {
        id: 2,
        question: 'Ertak kitobida qaysi hayvonlar haqida yozilgan edi?',
        options: ['Tulki, laylak va olmaxon', 'Fil va jirafa', 'Ayiq va sher'],
        correctIndex: 0,
        explanation: 'Kitobda tulki, laylak va olmaxon haqida qiziqarli hikoyalar bor edi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Kech kirib, Dilshod stol lampasini yoqdi', emoji: '💡' },
      { id: 2, order: 2, text: 'Javondan rasmli ertak kitobini olib keldi', emoji: '📚' },
      { id: 3, order: 3, text: 'Onasi bilan birga ertakni ravon o‘qidi', emoji: '👩‍👦' },
      { id: 4, order: 4, text: 'Lampani o‘chirib shirin uyquga ketdi', emoji: '🌙' },
    ],
    speakingPrompt: '«Lampa», «Dilshod», «tulki» va «olmaxon» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Uxlashdan oldin kitob o‘qish foydali odat bo‘lib, nutq va xayolotni boyitadi.',
  },

  // ===================== 1-SINF: SH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g1-sh-2',
    title: 'Shokirning shirin shokoladi',
    targetSound: 'SH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍫',
    summary: 'Shokir maktabdan qaytgach, olgan shirin shokoladini kichik singlisi Shahlobeka bilan bo‘lishadi.',
    text: `Shokir bugun 1-sinfda darslarga juda yaxshi javob berdi. Ustozi uning daftariga yulduzcha qo‘ydi.

Uyga qaytayotib, otasi Shokirga kichkina shirin shokolad olib berdi. Shokir uyga kirishi bilan singlisi Shahlobekani chaqirdi.

«Shahlobeka, mana senga ham yarmi!» deb shokoladni teng ikkiga bo‘ldi. Singlisi quvonib akasiga rahmat aytdi.

Ular shokoladni issiq choy bilan yeb, shodon o‘ynashdi.`,
    targetWords: ['Shokir', 'yaxshi', 'shirin', 'shokolad', 'Shahlobeka', 'bo‘lishdi', 'shodon', 'o‘ynashdi'],
    vocabulary: [
      { word: 'Shodon', meaning: 'Juda quvnoq, kayfiyati yaxshi', soundHighlight: 'Boshida SH' },
      { word: 'Yulduzcha', meaning: 'Yaxshi o‘qigani uchun qo‘yiladigan rag‘bat belgisi', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Shokolad', meaning: 'Kakaodan tayyorlanadigan shirinlik', soundHighlight: 'Boshida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ustozi Shokirning daftariga nima qo‘ydi?',
        options: ['Yulduzcha', 'Gul rasmi', 'Soat'],
        correctIndex: 0,
        explanation: 'Shokir darsga yaxshi javob bergani uchun ustozi daftariga yulduzcha qo‘ydi.',
      },
      {
        id: 2,
        question: 'Shokir shokoladni nima qildi?',
        options: ['Barchasini o‘zi yedi', 'Singlisi Shahlobeka bilan teng ikkiga bo‘ldi', 'Sumkasida unutdi'],
        correctIndex: 1,
        explanation: 'Shokir shokoladni singlisi Shahlobeka bilan teng ikkiga bo‘lishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shokir maktabda darsga yaxshi javob berdi', emoji: '⭐' },
      { id: 2, order: 2, text: 'Otasi unga kichkina shokolad olib berdi', emoji: '🍫' },
      { id: 3, order: 3, text: 'Shokir shokoladni singlisi bilan teng bo‘ldi', emoji: '👧' },
      { id: 4, order: 4, text: 'Aka-singil birga shodon o‘ynashdi', emoji: '😊' },
    ],
    speakingPrompt: '«Shokir», «Shahlobeka», «shirin» va «shodon» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Aka-singillar bir-biriga mehribon bo‘lsa, uyda doim quvonch bo‘ladi.',
  },
  {
    id: 'g1-sh-3',
    title: 'Shaxlo va oq sharlar',
    targetSound: 'SH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🎈',
    summary: 'Shaxlo tug‘ilgan kunida rangli havo sharlarini uchirib, do‘stlari bilan qiziqarli o‘yin o‘ynaydi.',
    text: `Bugun Shaxloning tug‘ilgan kuni! Xona oq, pushti va sariq havo sharlari bilan bezatilgan edi.

Shaxloning do‘stlari Shamshod va Mashhura mehmonga kelishdi. Ular birgalikda sharni yerga tushirmaslik o‘yinini o‘ynashdi.

Shaxlo sharni tepaga otdi, Shamshod esa chaqqonlik bilan ilib oldi. Hamma shosha-pisha kulib, qarsak chaldi.

O‘yindan so‘ng ular mazali tort yeb, Shaxloga eng yaxshi tilaklarni aytishdi.`,
    targetWords: ['Shaxlo', 'sharlar', 'Shamshod', 'Mashhura', 'tushirmaslik', 'shosha-pisha', 'yaxshi', 'kelishdi'],
    vocabulary: [
      { word: 'Shar', meaning: 'Havo to‘ldirib uchiriladigan yengil bayram o‘yinchog‘i', soundHighlight: 'Boshida SH' },
      { word: 'Shosha-pisha', meaning: 'Tez-tez, hayajon bilan', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Tilak', meaning: 'Kimgadir aytiladigan yaxshi niyat', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shaxloning xonasi nimalar bilan bezatilgan edi?',
        options: ['Oq, pushti va sariq havo sharlari bilan', 'Faqat gullar bilan', 'Qog‘oz qushlar bilan'],
        correctIndex: 0,
        explanation: 'Tug‘ilgan kun uchun xona rangli havo sharlari bilan bezatilgan edi.',
      },
      {
        id: 2,
        question: 'Bolalar sharlar bilan qanday o‘yin o‘ynashdi?',
        options: ['Bekinmachoq', 'Sharni yerga tushirmaslik o‘yinini', 'Yugurish'],
        correctIndex: 1,
        explanation: 'Shaxlo, Shamshod va Mashhura sharni yerga tushirmaslik o‘yinini o‘ynashdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Tug‘ilgan kun uchun xona sharlar bilan bezatildi', emoji: '🎈' },
      { id: 2, order: 2, text: 'Shamshod va Mashhura mehmonga kelishdi', emoji: '🎉' },
      { id: 3, order: 3, text: 'Bolalar sharni yerga tushirmaslik o‘yinini o‘ynashdi', emoji: '🙌' },
      { id: 4, order: 4, text: 'Do‘stlar tort yeb Shaxloga yaxshi tilaklar aytishdi', emoji: '🎂' },
    ],
    speakingPrompt: '«Shaxlo», «Shamshod», «shar» va «yaxshi» so‘zlarida SH tovushini aniq talaffuz qiling.',
    moral: 'Do‘stlar bilan ahil o‘ynash bayram kunini yanada esda qolarli qiladi.',
  },
  {
    id: 'g1-sh-4',
    title: 'Shamol va shishgan yelkan',
    targetSound: 'SH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '⛵',
    summary: 'Sherzod qog‘oz qayiqcha yasab, ariqchadagi tiniq suvda shamol yordamida suzdiradi.',
    text: `Sherzod oq qog‘ozdan chiroyli qayiqcha yasadi. Qayiqchaning o‘rtasiga kichik qog‘oz yelkan ham o‘rnatdi.

U hovli chetidagi ariqcha bo‘yiga bordi. Ariqchada tiniq suv shildirab oqardi. Sherzod qayiqchasini ehtiyotlab suvga qo‘ydi.

Mayin shabada esib, qayiqcha yelkanini shishirdi. Qayiqcha suv yuzida tez suzib ketdi!

Sherzod ariqcha bo‘ylab yugurib, o‘zining chaqqon qayiqchasini kuzatib bordi.`,
    targetWords: ['Sherzod', 'shildirab', 'shabada', 'shishirdi', 'qayiqcha', 'yosh', 'shoshilib'],
    vocabulary: [
      { word: 'Shildirash', meaning: 'Ariqdagi suvning yoqimli oqish tovushi', soundHighlight: 'Boshida SH' },
      { word: 'Shishmoq', meaning: 'Shamol tegib yelkanning kengayishi', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Yelkan', meaning: 'Qayiqni shamol kuchi bilan yurgizadigan mato yoki qog‘oz', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sherzod oq qog‘ozdan nima yasadi?',
        options: ['Samolyot', 'Yelkanli qayiqcha', 'Qalpoq'],
        correctIndex: 1,
        explanation: 'Sherzod oq qog‘ozdan kichik yelkanli qayiqcha yasadi.',
      },
      {
        id: 2,
        question: 'Qayiqchaning suzishiga nima yordam berdi?',
        options: ['Mayin shabada va ariqcha suvi', 'Mushukcha', 'Qor'],
        correctIndex: 0,
        explanation: 'Mayin shabada yelkanini shishirib, qayiqchani suv yuzida suzdirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sherzod oq qog‘ozdan yelkanli qayiqcha yasadi', emoji: '📄' },
      { id: 2, order: 2, text: 'Shildirab oqayotgan ariqcha bo‘yiga bordi', emoji: '💧' },
      { id: 3, order: 3, text: 'Shabada yelkanini shishirib qayiqchani yurgizdi', emoji: '⛵' },
      { id: 4, order: 4, text: 'Sherzod ariqcha bo‘ylab yugurib qayiqchani kuzatdi', emoji: '🏃' },
    ],
    speakingPrompt: '«Sherzod», «shildirab», «shabada» va «shishirdi» so‘zlarida SH tovushini aniq aytib bering.',
    moral: 'Oddiy qog‘ozdan ham ajoyib o‘yin yaratish mumkin, muhimi — ijodkorlik.',
  },

  // ===================== 1-SINF: S TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g1-s-2',
    title: 'Sabina va oq savatcha',
    targetSound: 'S',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🧺',
    summary: 'Sabina onasi bilan bog‘dan qulupnay terib, oq savatchasini to‘ldiradi.',
    text: `Quyoshli yakshanba kuni Sabina qo‘liga kichkina oq savatchasini oldi. U onasi bilan qulupnay egatiga bordi.

Yashil barglar orasida qizil, shirin qulupnaylar ko‘rinib turardi. Sabina qulupnaylarni ezib yubormasdan, sekin savatchaga soldi.

Qulupnay terib bo‘lgach, Sabina ularni salqin suvda yaxshilab yuvdi. Onasi qulupnaydan mazali sharbat tayyorladi.

Sabina stakanini ko‘tarib: «O‘zimiz tergan meva yanada shirin bo‘lar ekan!» dedi.`,
    targetWords: ['Sabina', 'savatcha', 'sekin', 'soldi', 'salqin', 'suv', 'stakan', 'egat'],
    vocabulary: [
      { word: 'Savatcha', meaning: 'Meva yoki sabzavot solinadigan to‘qima idish', soundHighlight: 'Boshida S' },
      { word: 'Sekin', meaning: 'Shoshilmasdan, ehtiyotkorlik bilan', soundHighlight: 'Boshida S' },
      { word: 'Stakan', meaning: 'Suv yoki sharbat ichiladigan shisha idish', soundHighlight: 'Boshida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sabina onasi bilan bog‘dan qanday meva terdi?',
        options: ['Uzum', 'Qizil qulupnay', 'Gilos'],
        correctIndex: 1,
        explanation: 'Sabina onasi bilan egatdan qizil va shirin qulupnay terdi.',
      },
      {
        id: 2,
        question: 'Onasi yuvilgan qulupnaydan nima tayyorladi?',
        options: ['Mazali sharbat', 'Non', 'Sho‘rva'],
        correctIndex: 0,
        explanation: 'Onasi qulupnaydan mazali sharbat tayyorladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sabina oq savatchasini olib bog‘ga chiqdi', emoji: '🧺' },
      { id: 2, order: 2, text: 'Egatdan qizil qulupnaylarni sekin terdi', emoji: '🍓' },
      { id: 3, order: 3, text: 'Mevalarni salqin suvda tozalab yuvdi', emoji: '💧' },
      { id: 4, order: 4, text: 'Onasi tayyorlagan mazali sharbatni ichdi', emoji: '🥤' },
    ],
    speakingPrompt: '«Sabina», «savatcha», «sekin» va «salqin» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'O‘z mehnati bilan terilgan meva ham mazali, ham qadrli bo‘ladi.',
  },
  {
    id: 'g1-s-3',
    title: 'Sanjar va samolyotcha',
    targetSound: 'S',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '✈️',
    summary: 'Sanjar daftar varag‘idan oq samolyotcha yasab, hovlida uning qanday uchishini sinab ko‘radi.',
    text: `Sanjar kattalashganda uchuvchi bo‘lishni orzu qiladi. Bugun u akasidan qog‘oz samolyotcha yasashni o‘rgandi.

U oq qog‘ozni tekis bukladi va qanotlarini simmetrik qilib sozladi. Sanjar samolyotchani hovliga olib chiqdi.

Bir, ikki, uch — Sanjar samolyotchani sekin osmonga uchirdi. Oq samolyotcha silliq uchib, bog‘dagi skameyka yoniga qo‘ndi.

Sanjar quvonib: «Mening samolyotcham eng uzoqqa uchdi!» deb qichqirdi.`,
    targetWords: ['Sanjar', 'samolyotcha', 'sozladi', 'sekin', 'silliq', 'skameyka', 'osmonga'],
    vocabulary: [
      { word: 'Samolyotcha', meaning: 'Qog‘ozdan yasalgan kichik samolyot', soundHighlight: 'Boshida S' },
      { word: 'Silliq', meaning: 'Ravon, tebranmasdan tekis uchish', soundHighlight: 'Boshida S' },
      { word: 'Skameyka', meaning: 'Bog‘ yoki hovlidagi o‘rindiq', soundHighlight: 'Boshida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sanjar katta bo‘lganda kim bo‘lishni orzu qiladi?',
        options: ['Shifokor', 'Uchuvchi', 'Rassom'],
        correctIndex: 1,
        explanation: 'Sanjar kattalashganda uchuvchi bo‘lishni orzu qiladi.',
      },
      {
        id: 2,
        question: 'Oq samolyotcha uchib qayerga qo‘ndi?',
        options: ['Skameyka yoniga', 'Tom ustiga', 'Suv ichiga'],
        correctIndex: 0,
        explanation: 'Oq samolyotcha silliq uchib, bog‘dagi skameyka yoniga qo‘ndi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sanjar akasidan samolyotcha yasashni o‘rgandi', emoji: '📄' },
      { id: 2, order: 2, text: 'Qog‘oz qanotlarini tekis qilib sozladi', emoji: '✈️' },
      { id: 3, order: 3, text: 'Hovliga chiqib samolyotchani osmonga uchirdi', emoji: '🌤️' },
      { id: 4, order: 4, text: 'Samolyotcha silliq uchib skameyka yoniga qo‘ndi', emoji: '🎉' },
    ],
    speakingPrompt: '«Sanjar», «samolyotcha», «silliq» va «skameyka» so‘zlarini aniq aytib bering.',
    moral: 'Katta orzular bolalikdagi kichik qiziqish va urinishlardan boshlanadi.',
  },
  {
    id: 'g1-s-4',
    title: 'Soat va uyg‘oq xo‘roz',
    targetSound: 'S',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '⏰',
    summary: 'Suhrob maktabga kechikmaslik uchun kichkina budilnik soatini sozlab qo‘yadi va vaqtida uyg‘onadi.',
    text: `Suhrob har kuni ertalab maktabga vaqtida borishni istardi. Otasi unga sariq rangli kichik soat olib berdi.

Kechqurun Suhrob soat qo‘ng‘irog‘ini yettiga sozlab qo‘ydi. Ertalab soat «jiring-jiring» deb ovoz chiqardi. Shu payt hovlida xo‘roz ham qichqirdi.

Suhrob darhol o‘rnidan turdi, yuz-qo‘lini sovuq suvda yuvdi va nonushta qildi. U maktab sumkasini olib, sinfdoshlari bilan salomlashib darsga kirdi.

Suhrob endi hech qachon darsga kechikmaydi!`,
    targetWords: ['Suhrob', 'soat', 'sariq', 'sozlab', 'sovuq', 'suv', 'sumka', 'sinfdoshlari'],
    vocabulary: [
      { word: 'Sozlash', meaning: 'Soat vaqtini kerakli daqiqaga to‘g‘rilab qo‘yish', soundHighlight: 'Boshida S' },
      { word: 'Sumka', meaning: 'Kitob va daftarlar solinadigan maktab jild', soundHighlight: 'Boshida S' },
      { word: 'Nonushta', meaning: 'Ertalabki ovqatlanish', soundHighlight: 'O‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Otasi Suhrobga nima olib berdi?',
        options: ['Sariq rangli kichik soat', 'Yangi velosiped', 'Koptok'],
        correctIndex: 0,
        explanation: 'Otasi Suhrobga maktabga vaqtida uyg‘onishi uchun sariq kichik soat olib berdi.',
      },
      {
        id: 2,
        question: 'Suhrob uyg‘ongach avval nima qildi?',
        options: ['O‘yin o‘ynadi', 'Yuz-qo‘lini yuvdi va nonushta qildi', 'Yana uxlab qoldi'],
        correctIndex: 1,
        explanation: 'Suhrob darhol turib yuz-qo‘lini yuvdi va nonushta qilib maktabga yo‘l oldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Suhrob kechqurun soat qo‘ng‘irog‘ini sozlab qo‘ydi', emoji: '⏰' },
      { id: 2, order: 2, text: 'Ertalab soat jiringlab Suhrobni uyg‘otdi', emoji: '🌅' },
      { id: 3, order: 3, text: 'Yuz-qo‘lini yuvib, mazali nonushta qildi', emoji: '🍞' },
      { id: 4, order: 4, text: 'Maktabga kechikmasdan vaqtida yetib bordi', emoji: '🎒' },
    ],
    speakingPrompt: '«Suhrob», «soat», «sumka» va «salom» so‘zlarida S tovushini tiniq chiqarib gapiring.',
    moral: 'Kun tartibiga rioya qilish bolani intizomli va serg‘ayrat qiladi.',
  },

  // ===================== 1-SINF: Z TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g1-z-2',
    title: 'Zokir va uzum bog‘i',
    targetSound: 'Z',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍇',
    summary: 'Zokir bobosi bilan uzumzorda shirin kishmish uzumlarini terib, qo‘shnilarga ulashadi.',
    text: `Kuzning iliq kunida Zokir bobosining uzumzoriga bordi. Ishkomlarda sariq va qora uzum boshlari osilib turardi.

Bobosi Zokirga eng shirin kishmish uzumidan uzib berdi. Zokir uzumni yuvib totib ko‘rdi: «Juda mazali ekan!»

Ular ikki katta laganni toza uzum bilan to‘ldirishdi. Zokir bir laganni qo‘shni buviga olib chiqib berdi.

Qo‘shni buvi Zokirga duo qilib, uning odobli bola ekanini aytdi.`,
    targetWords: ['Zokir', 'uzumzor', 'uzum', 'uzib', 'mazali', 'toza', 'kuz'],
    vocabulary: [
      { word: 'Uzumzor', meaning: 'Ko‘plab uzum toklari ekilgan bog‘', soundHighlight: 'O‘rtasida Z' },
      { word: 'Mazali', meaning: 'Ta’mi juda shirin va yoqimli', soundHighlight: 'O‘rtasida Z' },
      { word: 'Ishkom', meaning: 'Uzum toklari chiqib o‘sadigan yog‘och tayanch', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zokir bobosi bilan qayerga bordi?',
        options: ['Uzumzorga', 'O‘rmonga', 'Daryo bo‘yiga'],
        correctIndex: 0,
        explanation: 'Zokir kuz kunida bobosining uzumzoriga bordi.',
      },
      {
        id: 2,
        question: 'Zokir bir lagan uzumni kimga olib chiqib berdi?',
        options: ['Sinfdoshiga', 'Qo‘shni buviga', 'Do‘konga'],
        correctIndex: 1,
        explanation: 'Zokir bir lagan shirin uzumni qo‘shni buviga olib chiqib berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zokir bobosi bilan uzumzorga kirdi', emoji: '🍇' },
      { id: 2, order: 2, text: 'Shirin kishmish uzumidan totib ko‘rdi', emoji: '😋' },
      { id: 3, order: 3, text: 'Ikki katta laganni uzum bilan to‘ldirishdi', emoji: '🍽️' },
      { id: 4, order: 4, text: 'Zokir qo‘shni buviga uzum olib chiqib berdi', emoji: '👵' },
    ],
    speakingPrompt: '«Zokir», «uzumzor», «uzum» va «mazali» so‘zlarida Z tovushini jaranglatib ayting.',
    moral: 'Qo‘shnilarni yo‘qlash va ularga hosildan ulashish go‘zal o‘zbekona odatdir.',
  },
  {
    id: 'g1-z-3',
    title: 'Zilola va muzqaymoq',
    targetSound: 'Z',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍦',
    summary: 'Zilola yozning issiq kunida onasi bilan sayr qilib, muzqaymoqni shoshilmasdan yeyishni o‘rganadi.',
    text: `Yoz kuni havo juda issiq edi. Zilola onasi bilan shahar bog‘ida sayr qilib yurardi.

Bog‘dagi kichik do‘konchadan onasi Zilolaga oq qaymoqli muzqaymoq olib berdi. Zilola juda quvonib uni tez yemoqchi bo‘ldi.

Onasi muloyim dedi: «Zilolaxon, muzqaymoq juda muzdek. Tomog‘ing og‘rimasligi uchun sekin va oz-ozdan yegin».

Zilola onasining so‘ziga kirdi. U salqin soyada o‘tirib, muzqaymoqni shoshilmasdan mazza qilib yedi.`,
    targetWords: ['Zilola', 'yoz', 'muzqaymoq', 'muzdek', 'oz-ozdan', 'mazza', 'tez'],
    vocabulary: [
      { word: 'Muzqaymoq', meaning: 'Sut va qaymoqdan tayyorlanadigan sovuq shirinlik', soundHighlight: 'O‘rtasida Z' },
      { word: 'Muzdek', meaning: 'Muz kabi juda sovuq', soundHighlight: 'O‘rtasida Z' },
      { word: 'Oz-ozdan', meaning: 'Kichik bo‘laklab, shoshilmasdan', soundHighlight: 'O‘rtasida Z' },
    ],
    questions: [
      {
        id: 1,
        question: 'Onasi Zilolaga bog‘da nima olib berdi?',
        options: ['Qaymoqli muzqaymoq', 'Olma', 'Sharbat'],
        correctIndex: 0,
        explanation: 'Onasi Zilolaga bog‘dagi do‘konchadan qaymoqli muzqaymoq olib berdi.',
      },
      {
        id: 2,
        question: 'Onasi muzqaymoqni qanday yeyishni maslahat berdi?',
        options: ['Juda tez yeyishni', 'Tomog‘i og‘rimasligi uchun sekin va oz-ozdan yeyishni', 'Yugurib yeyishni'],
        correctIndex: 1,
        explanation: 'Onasi muzqaymoq sovuq bo‘lgani uchun sekin va oz-ozdan yeyishni maslahat berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zilola issiq yoz kunida onasi bilan bog‘ga bordi', emoji: '☀️' },
      { id: 2, order: 2, text: 'Onasi unga oq qaymoqli muzqaymoq olib berdi', emoji: '🍦' },
      { id: 3, order: 3, text: 'Onasi muzqaymoqni oz-ozdan yeyishni tushuntirdi', emoji: '👩' },
      { id: 4, order: 4, text: 'Zilola salqin soyada shoshilmasdan muzqaymoq yedi', emoji: '🌳' },
    ],
    speakingPrompt: '«Zilola», «yoz», «muzqaymoq» va «oz-ozdan» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Sog‘liqni asrash uchun ota-onaning foydali maslahatlariga quloq solish kerak.',
  },
  {
    id: 'g1-z-4',
    title: 'Zebra va hayvonot bog‘i',
    targetSound: 'Z',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🦓',
    summary: 'Aziz va singlisi hayvonot bog‘ida chiziqli zebrani ko‘rib, uning oq-qora naqshlariga hayron qolishadi.',
    text: `Dam olish kuni Aziz otasi bilan hayvonot bog‘iga bordi. U yerda ko‘plab qiziqarli hayvonlar bor edi.

Azizga eng ko‘p yoqqan hayvon chiziqli zebra bo‘ldi. Zebraning tanasi xuddi oq va qora chiziqli chiroyli ko‘ylak kiygandek ko‘rinardi.

Zebra yashil o‘tlarni mazza qilib chaynardi. Otasi aytdiki, har bir zebraning chiziqlari bir-biridan farq qiladi, xuddi barmoq izidek!

Aziz uyga kelgach, daftariga oq-qora zebra rasmini chizib qo‘ydi.`,
    targetWords: ['Aziz', 'zebra', 'chiziqli', 'qiziqarli', 'mazza', 'izidek', 'chizib'],
    vocabulary: [
      { word: 'Zebra', meaning: 'Tanasi oq-qora yo‘l-yo‘l chiziqli yovvoyi ot turi', soundHighlight: 'Boshida Z' },
      { word: 'Chiziqli', meaning: 'Yo‘l-yo‘l naqshlari bor', soundHighlight: 'O‘rtasida Z' },
      { word: 'Iz', meaning: 'Barmoq yoki oyoq bosilganda qoladigan belgi', soundHighlight: 'Oxirida Z' },
    ],
    questions: [
      {
        id: 1,
        question: 'Azizga hayvonot bog‘ida qaysi hayvon eng ko‘p yoqdi?',
        options: ['Chiziqli zebra', 'Timsoh', 'Tuya'],
        correctIndex: 0,
        explanation: 'Azizga tanasi oq-qora chiziqli zebra eng ko‘p yoqdi.',
      },
      {
        id: 2,
        question: 'Otasi zebraning chiziqlari haqida qanday qiziq fakt aytdi?',
        options: ['Har bir zebraning chiziqlari barmoq izidek o‘ziga xos bo‘ladi', 'Chiziqlar qishda o‘chib ketadi', 'Hamma zebralar bir xil bo‘ladi'],
        correctIndex: 0,
        explanation: 'Otasi har bir zebraning chiziqlari xuddi barmoq izidek bir-biridan farq qilishini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Aziz otasi bilan hayvonot bog‘iga bordi', emoji: '🎟️' },
      { id: 2, order: 2, text: 'Oq-qora chiziqli zebrani yaqindan ko‘rdi', emoji: '🦓' },
      { id: 3, order: 3, text: 'Otasi zebra chiziqlari haqida qiziq ma’lumot berdi', emoji: '👨' },
      { id: 4, order: 4, text: 'Aziz uyga kelib daftariga zebra rasmini chizdi', emoji: '✏️' },
    ],
    speakingPrompt: '«Aziz», «zebra», «chiziqli» va «chizib» so‘zlarida Z tovushini aniq aytib bering.',
    moral: 'Hayvonot olamini o‘rganish bolalarda tabiatga bo‘lgan qiziqishni oshiradi.',
  },

  // ===================== 1-SINF: CH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g1-ch-2',
    title: 'Chiroqcha va qorong‘i bog‘',
    targetSound: 'CH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🏮',
    summary: 'Chaman bobosi bilan kechqurun hovlida kichkina fonar-chiroqcha yoqib, adashgan jo‘jani topadi.',
    text: `Kechqurun hovli qorong‘i bo‘lib qoldi. Kichkina sariq jo‘ja uyasini topolmay «chip-chip» deb chiyillardi.

Chaman darhol kichik qo‘l chiroqchasini oldi va bobosi bilan bog‘ga chiqdi. Chiroqcha yorug‘ida ular buta tagida o‘tirgan jo‘jani ko‘rib qolishdi.

Chaman jo‘jani ehtiyotlab qo‘liga oldi va issiq katakka olib bordi. Ona tovuq jo‘jasini ko‘rib quvonib qanotini yozdi.

Chaman kichkina jonzotga yordam berganidan mamnun bo‘lib uyga kirdi.`,
    targetWords: ['Chaman', 'chiroqcha', 'chip-chip', 'chiyillardi', 'chiqdi', 'kichkina', 'kechqurun'],
    vocabulary: [
      { word: 'Chiroqcha', meaning: 'Yo‘lni yoritadigan kichik fonar', soundHighlight: 'Boshida va o‘rtasida CH' },
      { word: 'Chiyillash', meaning: 'Jo‘ja yoki qushchaning ingichka ovoz chiqarishi', soundHighlight: 'Boshida CH' },
      { word: 'Katak', meaning: 'Tovuq va jo‘jalar yashaydigan kichik uycha', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Kechqurun hovlida nima adashib qolgan edi?',
        options: ['Kichkina sariq jo‘ja', 'Kuchukcha', 'Mushuk'],
        correctIndex: 0,
        explanation: 'Kichkina sariq jo‘ja qorong‘ida uyasini topolmay chiyillab qolgan edi.',
      },
      {
        id: 2,
        question: 'Chaman jo‘jani topishda nimadan foydalandi?',
        options: ['Qo‘l chiroqchasidan', 'Soatdan', 'Koptokdan'],
        correctIndex: 0,
        explanation: 'Chaman kichik qo‘l chiroqchasini yoqib, buta tagidan jo‘jani topdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Kechqurun kichkina jo‘ja uyasidan adashib qoldi', emoji: '🐥' },
      { id: 2, order: 2, text: 'Chaman chiroqcha olib bobosi bilan bog‘ga chiqdi', emoji: '🏮' },
      { id: 3, order: 3, text: 'Buta tagidan qo‘rqqan jo‘jani topib olishdi', emoji: '🌿' },
      { id: 4, order: 4, text: 'Jo‘jani ona tovuq yoniga, issiq katakka qo‘yishdi', emoji: '🐔' },
    ],
    speakingPrompt: '«Chaman», «chiroqcha», «chip-chip» va «chiqdi» so‘zlarida CH tovushini aniq ayting.',
    moral: 'Kichik jonzotlarni himoya qilish va ularga g‘amxo‘rlik qilish oliyjanoblikdir.',
  },
  {
    id: 'g1-ch-3',
    title: 'Chana va birinchi qor',
    targetSound: 'CH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🛷',
    summary: 'Davron va do‘sti Chori birinchi qor yog‘ganda tepalikda chana uchib xursand bo‘lishadi.',
    text: `Kecha kechasi oppoq qor yog‘di. Ertalab Chori issiq qalpoqcha va qo‘lqopchasini kiyib ko‘chaga chiqdi.

U o‘zining yog‘och chanasini tortib, kichik tepalikka bordi. U yerda o‘rtog‘i Davron kutib turardi.

Chori chanaga o‘tirdi, Davron esa uni sekin itardi. Chana qor ustida sirpanib pastga uchib tushdi! Keyin ular navbat almashishdi.

Yonoqlari qizargan bolalar quvnoq kayfiyatda issiq choy ichish uchun uyga qaytishdi.`,
    targetWords: ['Chori', 'chana', 'kecha', 'qalpoqcha', 'qo‘lqopcha', 'chiqdi', 'choy'],
    vocabulary: [
      { word: 'Chana', meaning: 'Qor ustida sirpanib uchiladigan qishki o‘yin vositasi', soundHighlight: 'Boshida CH' },
      { word: 'Qalpoqcha', meaning: 'Boshni sovuqdan asraydigan kichik kiyim', soundHighlight: 'Oxirida CH' },
      { word: 'Navbat', meaning: 'Birin-ketin tartib bilan harakat qilish', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chori ko‘chaga chiqishdan oldin nimalar kiydi?',
        options: ['Issiq qalpoqcha va qo‘lqopcha', 'Yengil ko‘ylak', 'Shlyapa'],
        correctIndex: 0,
        explanation: 'Chori sovqotmaslik uchun issiq qalpoqcha va qo‘lqopchasini kiyib chiqdi.',
      },
      {
        id: 2,
        question: 'Chori va Davron chanada qanday uchishdi?',
        options: ['Navbat almashib, ahillik bilan', 'Urishib', 'Faqat bir kishi uchdi'],
        correctIndex: 0,
        explanation: 'Avval Chori uchdi, keyin ular navbat almashib birga o‘ynashdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Kecha kechasi hamma yoqqa oppoq qor yog‘di', emoji: '❄️' },
      { id: 2, order: 2, text: 'Chori issiq kiyinib chanasini tepalikka olib chiqdi', emoji: '🛷' },
      { id: 3, order: 3, text: 'Davron bilan navbat almashib qorda chana uchishdi', emoji: '⛄' },
      { id: 4, order: 4, text: 'Bolalar xursand bo‘lib issiq choy ichgani qaytishdi', emoji: '🍵' },
    ],
    speakingPrompt: '«Chori», «chana», «qalpoqcha» va «choy» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Do‘stlar bilan navbat saqlab o‘ynash o‘yinni ahil va xavfsiz qiladi.',
  },
  {
    id: 'g1-ch-4',
    title: 'Chuchvara pishirish kuni',
    targetSound: 'CH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🥟',
    summary: 'Chinora buvisi bilan oshxonada kichkina chuchvaralar tugishni o‘rganadi.',
    text: `Yakshanba kuni Chinoraning buvisi tushlikka chuchvara pishirmoqchi bo‘ldi. Chinora qo‘llarini sovunlab yuvib, oshxonaga kirdi.

Buvisi xamirni yupqa yoyib, kichik kvadratlarga kesdi. «Qara, Chinorajon, o‘rtasiga qiymani qo‘yib, chetlarini chimchilab yopamiz», deb ko‘rsatdi.

Chinoraning birinchi chuchvarasi biroz katta chiqdi, lekin uchinchisi juda chiroyli bo‘ldi!

Tushlikda butun oila Chinora yordam bergan mazali chuchvarani maqtab yeyishdi.`,
    targetWords: ['Chinora', 'chuchvara', 'kichik', 'chetlarini', 'chimchilab', 'uchinchisi', 'chiroyli'],
    vocabulary: [
      { word: 'Chuchvara', meaning: 'Ichiga qiyma solib tugiladigan milliy xamir taom', soundHighlight: 'Boshida va o‘rtasida CH' },
      { word: 'Chimchilash', meaning: 'Barmoq uchlari bilan xamir chetini yopishtirish', soundHighlight: 'Boshida va o‘rtasida CH' },
      { word: 'Tushlik', meaning: 'Kunduzgi asosiy ovqatlanish vaqti', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chinora oshxonaga kirishdan oldin nima qildi?',
        options: ['Qo‘llarini sovunlab yuvdi', 'Televizor yoqdi', 'Rasm chizdi'],
        correctIndex: 0,
        explanation: 'Chinora ovqat tayyorlashdan oldin qo‘llarini sovunlab toza yuvdi.',
      },
      {
        id: 2,
        question: 'Chinoraning nechinchisi chuchvarasi juda chiroyli chiqdi?',
        options: ['Birinchisi', 'Uchinchisi', 'Hech qaysisi'],
        correctIndex: 1,
        explanation: 'Birinchisi biroz katta chiqdi, lekin mashq qilib uchinchisini juda chiroyli tugdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chinora qo‘llarini yuvib buvisiga yordamga kirdi', emoji: '🧼' },
      { id: 2, order: 2, text: 'Buvisi xamir yoyib chuchvara tugishni ko‘rsatdi', emoji: '👵' },
      { id: 3, order: 3, text: 'Chinora chiroyli chuchvaralar tugishni o‘rgandi', emoji: '🥟' },
      { id: 4, order: 4, text: 'Oilasi mazali tushlikda Chinorani maqtashdi', emoji: '🍽️' },
    ],
    speakingPrompt: '«Chinora», «chuchvara», «chimchilab» va «chiroyli» so‘zlarini ravon aytib bering.',
    moral: 'Boshida qiyin tuyulgan ish ham harakat va mashq bilan osonlashadi.',
  },

  // ===================== 1-SINF: Q TOVUSHI (4 ta) =====================
  {
    id: 'g1-q-1',
    title: 'Qobil va qizil qalpoq',
    targetSound: 'Q',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🧢',
    summary: 'Qobil quyoshli kunda qizil qalpog‘ini kiyib, bog‘da qiziqarli qushlarni kuzatadi.',
    text: `Quyosh baland ko‘tarilib, havo qiziy boshladi. Qobil bog‘ga chiqishdan oldin qizil qalpog‘ini kiyib oldi.

U bog‘dagi qayrag‘och daraxti ostida o‘tirdi. Shoxda qora qaldirg‘och va kichkina chumchuq qo‘nib turardi.

Qobil qo‘lidagi non uvoqlarini yo‘lakka sochdi. Qushlar qo‘rqmasdan pastga tushib, don cho‘qishdi.

Qobil quyoshdan himoya qilgan qalpog‘i va yangi qush do‘stlaridan juda xursand bo‘ldi.`,
    targetWords: ['Qobil', 'quyosh', 'qizil', 'qalpoq', 'qayrag‘och', 'qaldirg‘och', 'qushlar', 'qo‘rqmasdan'],
    vocabulary: [
      { word: 'Qalpoq', meaning: 'Boshni quyosh yoki sovuqdan asraydigan kiyim', soundHighlight: 'Boshida va oxirida Q' },
      { word: 'Qayrag‘och', meaning: 'Keng soyali, mustahkam daraxt turi', soundHighlight: 'Boshida Q' },
      { word: 'Cho‘qish', meaning: 'Qushlarning tumshug‘i bilan don terib yeyishi', soundHighlight: 'O‘rtasida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qobil bog‘ga chiqishdan oldin boshiga nima kiydi?',
        options: ['Qizil qalpog‘ini', 'Oq sharf', 'Ko‘zoynak'],
        correctIndex: 0,
        explanation: 'Havo qiziy boshlagani uchun Qobil qizil qalpog‘ini kiyib oldi.',
      },
      {
        id: 2,
        question: 'Qobil qushlarga nima berdi?',
        options: ['Suv', 'Non uvoqlarini', 'Olma'],
        correctIndex: 1,
        explanation: 'Qobil qo‘lidagi non uvoqlarini yo‘lakka sochdi va qushlar ularni cho‘qidi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Quyoshli kunda Qobil qizil qalpog‘ini kiydi', emoji: '🧢' },
      { id: 2, order: 2, text: 'Bog‘dagi qayrag‘och daraxti ostiga bordi', emoji: '🌳' },
      { id: 3, order: 3, text: 'Qushlar uchun yo‘lakka non uvoqlari sochdi', emoji: '🍞' },
      { id: 4, order: 4, text: 'Qushlar pastga tushib don cho‘qishdi', emoji: '🐦' },
    ],
    speakingPrompt: '«Qobil», «qalpoq», «quyosh» va «qushlar» so‘zlarida Q tovushini chuqur va aniq ayting.',
    moral: 'Issiq kunda bosh kiyim kiyish sog‘liqni asraydi, qushlarga mehribonlik esa qalbni quvontiradi.',
  },
  {
    id: 'g1-q-2',
    title: 'Quyoncha va qovun polizi',
    targetSound: 'Q',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍈',
    summary: 'Oq quyoncha polizda shirin qovun pishganini ko‘rib, uni qo‘shni qarg‘a bilan baham ko‘radi.',
    text: `Keng dala chetida kichkina oq quyoncha yashardi. Uning quloqlari uzun, ko‘zlari esa qop-qora edi.

Bir kuni quyoncha polizda katta sariq qovun pishganini ko‘rdi. Qovunning xushbo‘y hidi butun dalaga taralgan edi.

Shu payt tepadan qora qarg‘a uchib kelib: «Qar-qar, qanday shirin qovun!» dedi. Quyoncha qarg‘ani ham mehmon qildi.

Ikkovlon shirin qovun yeb, qalin do‘st bo‘lib qolishdi.`,
    targetWords: ['quyoncha', 'quloqlari', 'qora', 'qovun', 'qarg‘a', 'qalin', 'qanday'],
    vocabulary: [
      { word: 'Qovun', meaning: 'Yozda pishadigan juda shirin va xushbo‘y poliz mevasi', soundHighlight: 'Boshida Q' },
      { word: 'Qalin do‘st', meaning: 'Bir-biriga juda sodiq va yaqin o‘rtoqlar', soundHighlight: 'Boshida Q' },
      { word: 'Taralish', meaning: 'Yoqimli hidning atrofga yoyilishi', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Oq quyoncha polizda nimani ko‘rib qoldi?',
        options: ['Katta sariq qovunni', 'Qizil olmani', 'Kichik qo‘ziqorinni'],
        correctIndex: 0,
        explanation: 'Quyoncha polizda xushbo‘y sariq qovun pishganini ko‘rdi.',
      },
      {
        id: 2,
        question: 'Quyoncha qovun bilan kimni mehmon qildi?',
        options: ['Tulkini', 'Qora qarg‘ani', 'Bo‘rini'],
        correctIndex: 1,
        explanation: 'Quyoncha uchib kelgan qora qarg‘ani shirin qovun bilan mehmon qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Oq quyoncha dala chetida sayr qilib yurdi', emoji: '🐇' },
      { id: 2, order: 2, text: 'Polizda pishgan katta sariq qovunni topdi', emoji: '🍈' },
      { id: 3, order: 3, text: 'Qora qarg‘a uchib kelib qovunni maqtadi', emoji: '🐦‍⬛' },
      { id: 4, order: 4, text: 'Ular birga qovun yeb qalin do‘st bo‘lishdi', emoji: '🤝' },
    ],
    speakingPrompt: '«Quyoncha», «qovun», «qarg‘a» va «qalin» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Saxovat va mehmondo‘stlik yangi do‘stlar orttirishga yordam beradi.',
  },
  {
    id: 'g1-q-3',
    title: 'Qayiqcha va qirg‘oq toshlari',
    targetSound: 'Q',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🪨',
    summary: 'Qamariddin daryo qirg‘og‘ida silliq rangli toshlar terib, kichik naqsh yasaydi.',
    text: `Qamariddin dam olish kuni otasi bilan daryo qirg‘og‘iga bordi. Suv tiniq va qirg‘oqda juda ko‘p silliq toshlar bor edi.

Qamariddin oq, kulrang va qora toshchalarni qutichaga terdi. U toshchalarni qum ustiga qo‘yib, chiroyli qayiqcha shaklini yasadi.

Otasi Qamariddinning ishini rasmga oldi va: «Qanday aqlli va ijodkor bolasan!» dedi.

Ular daryo bo‘yidan toza havo olib, quvnoq kayfiyatda uyga qaytishdi.`,
    targetWords: ['Qamariddin', 'qirg‘oq', 'qora', 'quticha', 'qum', 'qayiqcha', 'aqlli', 'qaytishdi'],
    vocabulary: [
      { word: 'Qirg‘oq', meaning: 'Daryo yoki ko‘lning suvga tutash cheti', soundHighlight: 'Boshida va oxirida Q' },
      { word: 'Quticha', meaning: 'Kichik buyumlar solinadigan quti', soundHighlight: 'Boshida Q' },
      { word: 'Qum', meaning: 'Suv bo‘yida uchraydigan mayda donachalar', soundHighlight: 'Boshida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qamariddin daryo qirg‘og‘ida nimalarni terdi?',
        options: ['Silliq oq, kulrang va qora toshchalarni', 'Gullarni', 'Barglarni'],
        correctIndex: 0,
        explanation: 'Qamariddin qirg‘oqdan silliq rangli toshchalarni qutichaga terdi.',
      },
      {
        id: 2,
        question: 'U tergan toshchalardan qum ustida nima yasadi?',
        options: ['Uy', 'Chiroyli qayiqcha shaklini', 'Mashina'],
        correctIndex: 1,
        explanation: 'Qamariddin toshchalarni terib qum ustida qayiqcha shaklini yasadi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qamariddin otasi bilan daryo qirg‘og‘iga bordi', emoji: '🏞️' },
      { id: 2, order: 2, text: 'Qirg‘oqdan silliq rangli toshchalarni terdi', emoji: '🪨' },
      { id: 3, order: 3, text: 'Qum ustida toshlardan qayiqcha shaklini yasadi', emoji: '⛵' },
      { id: 4, order: 4, text: 'Otasi chiroyli ishni maqtab rasmga oldi', emoji: '📸' },
    ],
    speakingPrompt: '«Qamariddin», «qirg‘oq», «qum» va «qayiqcha» so‘zlarida Q tovushini aniq aytib bering.',
    moral: 'Tabiatdagi oddiy narsalardan ham go‘zal ijodiy shakllar yaratish mumkin.',
  },
  {
    id: 'g1-q-4',
    title: 'Qishki qorbola bayrami',
    targetSound: 'Q',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '⛄',
    summary: 'Qunduzoy va ukasi hovlida qalin qordan kulib turgan qorbola yasab, unga sabzidan burun qo‘yishadi.',
    text: `Qish kelib, hovlini qalin oppoq qor qopladi. Qunduzoy kichik ukasi bilan qorbola yasashga chiqdi.

Ular uchta dumaloq qor koptogini ustma-ust qo‘yishdi. Qorbolaning ko‘zlari uchun ikkita kichik ko‘mir qadashdi, burniga esa qizil sabzi qo‘yishdi.

Boshiga eski qalpoq kiygizilgach, qorbola xuddi kulib turgandek bo‘ldi!

Bolalar qorbola atrofida quvnoq raqsga tushib, qish faslidan zavqlanishdi.`,
    targetWords: ['qish', 'qalin', 'qor', 'qopladi', 'Qunduzoy', 'qorbola', 'qadashdi', 'qalpoq'],
    vocabulary: [
      { word: 'Qorbola', meaning: 'Qordan dumaloqlab yasaladigan o‘yinchoq haykal', soundHighlight: 'Boshida Q' },
      { word: 'Qalin', meaning: 'Juda ko‘p va zich qatlam bo‘lib yog‘gan', soundHighlight: 'Boshida Q' },
      { word: 'Qadash', meaning: 'Biror narsani ehtiyotlab o‘rnatib qo‘yish', soundHighlight: 'Boshida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qunduzoy ukasi bilan qorbolaning burniga nima qo‘ydi?',
        options: ['Qizil sabzi', 'Olma', 'Tayoqcha'],
        correctIndex: 0,
        explanation: 'Bolalar qorbolaning burniga qizil sabzi qo‘yishdi.',
      },
      {
        id: 2,
        question: 'Qorbolaning boshiga nima kiygizishdi?',
        options: ['Eski qalpoq', 'Savat', 'Qog‘oz'],
        correctIndex: 0,
        explanation: 'Bolalar qorbolaning boshiga eski qalpoq kiygizishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qishda hovlini qalin oppoq qor qopladi', emoji: '❄️' },
      { id: 2, order: 2, text: 'Qunduzoy va ukasi uchta qor koptogini birlashtirdi', emoji: '⚪' },
      { id: 3, order: 3, text: 'Qorbolaga ko‘mir ko‘z, sabzi burun va qalpoq qo‘yishdi', emoji: '⛄' },
      { id: 4, order: 4, text: 'Bolalar qorbola atrofida quvonib o‘ynashdi', emoji: '🎶' },
    ],
    speakingPrompt: '«Qish», «qalin», «qorbola» va «Qunduzoy» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Birgalikda qilingan qishki o‘yinlar ham sog‘liqqa foydali, ham juda quvonchlidir.',
  },
];

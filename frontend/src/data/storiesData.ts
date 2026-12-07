import { Story } from '../types';
import { GRADE_1_EXTRA_STORIES } from './stories/grade1Stories';
import { GRADE_2_EXTRA_STORIES } from './stories/grade2Stories';
import { GRADE_3_EXTRA_STORIES } from './stories/grade3Stories';
import { GRADE_4_EXTRA_STORIES } from './stories/grade4Stories';

const GRADE_ORDER: Story['grade'][] = ['1-sinf', '2-sinf', '3-sinf', '4-sinf'];
const SOUND_ORDER = ['R', 'L', 'SH', 'S', 'Z', 'CH', 'Q'];

const BASE_STORIES: Story[] = [
  // =========================================================================
  // 1-SINF (5 ta mavjud hikoya: SH, S, Z, L, CH) — Qisqa va sodda jumlalar (3 daqiqa)
  // =========================================================================
  {
    id: 'story-2',
    title: 'Shirin va Shohrux bog‘da',
    targetSound: 'SH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🍑',
    summary: 'Shirin va Shohrux shinam bog‘da shirin mevalarni terib, qushlarning shitirlashini eshitishadi.',
    text: `Quyosh nur sochgan issiq yoz kuni edi. Shirin va uning akasi Shohrux bobosining shinam bog‘iga bordilar.

Bog‘da shaftoli va shirin olchalar g‘arq pishgan edi. Shohrux baland shoxdagi eng shirin shaftolini uzib, Shirinbekaga berdi. Shirin xursand bo‘lib: «Rahmat, shirin ekan!» dedi.

Shu payt shabada esib, yashil barglar ohista shitirladi: «Sh-sh-sh...». Shirin shosha-pisha osmonga qaradi. Daraxt shoxida chiroyli shaqshaq qush o‘tirardi.

Ular savatni to‘ldirib, buvisi uchun shirin murabbo tayyorlashga shoshildilar.`,
    targetWords: ['Shirin', 'Shohrux', 'shinam', 'shaftoli', 'shox', 'shabada', 'shitirladi', 'shaqshaq'],
    vocabulary: [
      { word: 'Shinam', meaning: 'Qulay, ozoda va ko‘rkam joy', soundHighlight: 'Boshida SH' },
      { word: 'Shaftoli', meaning: 'Mayin tukli, shirin mazali meva', soundHighlight: 'Boshida SH' },
      { word: 'Shabada', meaning: 'Yengil, yoqimli va salqin shamol', soundHighlight: 'Boshida SH' },
      { word: 'Shitirlash', meaning: 'Barglarning shamolda tebranishidan chiqadigan mayin ovoz', soundHighlight: 'Boshida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shohrux singlisiga qanday mevani uzib berdi?',
        options: ['Nok', 'Eng shirin shaftolini', 'Anor'],
        correctIndex: 1,
        explanation: 'Shohrux shoxdagi eng shirin shaftolini uzib berdi.',
      },
      {
        id: 2,
        question: 'Shabada esganda barglar qanday ovoz chiqardi?',
        options: ['Qars-qurs', '«Sh-sh-sh...» deb shitirladi', 'Jarangladi'],
        correctIndex: 1,
        explanation: 'Barglar «Sh-sh-sh...» deb mayin shitirladi.',
      },
      {
        id: 3,
        question: 'Bolalar tergan mevalardan buvisi nima tayyorlamoqchi edi?',
        options: ['Shirin murabbo', 'Osh', 'Muzqaymoq'],
        correctIndex: 0,
        explanation: 'Ular savatni to‘ldirib, buvisi uchun shirin murabbo tayyorlashga shoshildilar.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shirin va Shohrux bobosining shinam bog‘iga keldilar', emoji: '🏡' },
      { id: 2, order: 2, text: 'Shohrux shirin shaftolini uzib singlisiga berdi', emoji: '🍑' },
      { id: 3, order: 3, text: 'Shabada esib, daraxt barglari shitirladi', emoji: '🍃' },
      { id: 4, order: 4, text: 'Bolalar mevalarni to‘ldirib uyga shoshildilar', emoji: '🧺' },
    ],
    speakingPrompt: '«Shirin», «Shohrux», «shaftoli» va «shabada» so‘zlarini qatnashtirib, 2 ta gap tuzib ovozingizni yozib oling.',
    moral: 'Mehnatsevarlik va yaqinlarga g‘amxo‘rlik qilish oilaga totuvlik olib keladi.',
  },
  {
    id: 'story-5',
    title: 'Sardor va sariq mushukcha',
    targetSound: 'S',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🐱',
    summary: 'Sardor hovlida kichkina sariq mushukchani uchratib qoladi va unga issiq sut berib do‘stlashadi.',
    text: `Erta tongda salqin shamol esardi. Sardor maktabga tayyorlanib, hovliga chiqdi.

Sardor darvoza yonida kichkina sariq mushukchani ko‘rib qoldi. Mushukcha sekin «miyov» deb ovoz chiqardi. U juda och qolgan edi.

Sardor uyga kirib, onasidan kichik kosada issiq sut so‘radi. U sutni mushukchaning oldiga qo‘ydi. Sariq mushukcha sutni mazza qilib ichdi va Sardorga suykalib rahmat aytgandek bo‘ldi.

Endi Sardor har kuni ertalab kichkina do‘stiga salom berib, unga g‘amxo‘rlik qiladi.`,
    targetWords: ['Sardor', 'salqin', 'sariq', 'sekin', 'sut', 'so‘radi', 'suykalib', 'salom'],
    vocabulary: [
      { word: 'Salqin', meaning: 'Issiq emas, yoqimli sovuqroq havo', soundHighlight: 'Boshida S' },
      { word: 'Suykalish', meaning: 'Mushukning mehr ko‘rsatib yaqinlashishi', soundHighlight: 'Boshida S' },
      { word: 'Kosa', meaning: 'Suyuq taom yoki sut quyiladigan idish', soundHighlight: 'O‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sardor darvoza yonida nimani ko‘rib qoldi?',
        options: ['Katta itni', 'Kichkina sariq mushukchani', 'Oq quyonni'],
        correctIndex: 1,
        explanation: 'Sardor darvoza yonida och qolgan kichkina sariq mushukchani ko‘rib qoldi.',
      },
      {
        id: 2,
        question: 'Sardor mushukchaga nima olib chiqib berdi?',
        options: ['Kichik kosada issiq sut', 'Sovuq suv', 'Qattiq non'],
        correctIndex: 0,
        explanation: 'Sardor onasidan kichik kosada issiq sut so‘rab olib chiqdi.',
      },
      {
        id: 3,
        question: 'Sut ichib olgan mushukcha nima qildi?',
        options: ['Qochib ketdi', 'Uxlab qoldi', 'Sardorga suykalib do‘stlashdi'],
        correctIndex: 2,
        explanation: 'Mushukcha sutni ichib, Sardorga suykalib minnatdorchilik bildirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sardor salqin tongda hovliga chiqdi', emoji: '🌅' },
      { id: 2, order: 2, text: 'Darvoza yonida sariq mushukchani ko‘rdi', emoji: '🐱' },
      { id: 3, order: 3, text: 'Onasidan so‘rab kosada issiq sut olib keldi', emoji: '🥛' },
      { id: 4, order: 4, text: 'Mushukcha sut ichib, Sardorning do‘stiga aylandi', emoji: '💛' },
    ],
    speakingPrompt: '«Sardor», «sariq», «sut» va «salom» so‘zlarini aniq talaffuz qilib, mushukcha haqida 2 ta gap aytib bering.',
    moral: 'Uy hayvonlariga mehr ko‘rsatish bolaning qalbini yumshoq va rahmdil qiladi.',
  },
  {
    id: 'story-6',
    title: 'Zarina va zumrad kapalak',
    targetSound: 'Z',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🦋',
    summary: 'Zarina gulzorda chiroyli zumrad kapalakni ko‘radi va unga ozor bermasdan tomosha qiladi.',
    text: `Bahor kelib, bog‘da go‘zal gullar ochildi. Zarina buvisining gulzoriga suv quyishga chiqdi.

Gulzor ustida qanotlari yaltiroq zumrad kapalak uchib yurardi. U avval qizil atirgulga, keyin esa zangori qo‘ng‘iroqgulga qo‘ndi.

Zarina kapalakni ushlamoqchi bo‘ldi, lekin buvisi: «Zarinajon, kapalakning qanoti juda nozik, unga ozor bermay uzoqdan tomosha qil», dedi.

Zarina buvisining so‘ziga quloq soldi. Zumrad kapalak esa uning atrofida aylanib, go‘zal raqsga tushdi.`,
    targetWords: ['Zarina', 'gulzor', 'zumrad', 'zangori', 'nozik', 'ozor', 'uzoqdan', 'go‘zal'],
    vocabulary: [
      { word: 'Zumrad', meaning: 'Yorqin yashil rangli qimmatbaho tosh va rang nomi', soundHighlight: 'Boshida Z' },
      { word: 'Gulzor', meaning: 'Turli gullar ekilgan chiroyli joy', soundHighlight: 'O‘rtasida Z' },
      { word: 'Nozik', meaning: 'Juda yupqa, tez shikastlanadigan', soundHighlight: 'O‘rtasida Z' },
      { word: 'Zangori', meaning: 'Tiniq moviy, osmon rangida', soundHighlight: 'Boshida Z' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zarina gulzorda qanday kapalakni ko‘rdi?',
        options: ['Qora kapalakni', 'Qanotlari yaltiroq zumrad kapalakni', 'Sariq ariqchani'],
        correctIndex: 1,
        explanation: 'Gulzor ustida qanotlari yaltiroq zumrad kapalak uchib yurardi.',
      },
      {
        id: 2,
        question: 'Buvisi Zarinaga qanday maslahat berdi?',
        options: ['Kapalakni qutiga solishni', 'Unga ozor bermay uzoqdan tomosha qilishni', 'Uni haydab yuborishni'],
        correctIndex: 1,
        explanation: 'Buvisi kapalakning qanoti nozik ekanini aytib, ozor bermaslikni uqtirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zarina buvisining gulzoriga suv quyishga chiqdi', emoji: '🌻' },
      { id: 2, order: 2, text: 'Gullar ustida yaltiroq zumrad kapalakni ko‘rdi', emoji: '🦋' },
      { id: 3, order: 3, text: 'Buvisi kapalak qanoti nozik ekanini tushuntirdi', emoji: '👵' },
      { id: 4, order: 4, text: 'Kapalak Zarina atrofida chiroyli uchib aylandi', emoji: '✨' },
    ],
    speakingPrompt: '«Zarina», «zumrad», «gulzor» va «go‘zal» so‘zlarida Z tovushini jaranglatib, hikoyani qisqacha aytib bering.',
    moral: 'Tabiatdagi eng kichik jonzotga ham ehtiyotkorlik bilan munosabatda bo‘lish kerak.',
  },
  {
    id: 'story-7',
    title: 'Lolaning kichik kuchukchasi',
    targetSound: 'L',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🐶',
    summary: 'Lola kichkina Ola ismli kuchukchasi bilan koptok o‘ynaydi va uni tozalikka o‘rgatadi.',
    text: `Lolaning Ola ismli kichkina kuchukchasi bor. Uning quloqlari yumshoq, ko‘zlari esa kulib turadi.

Dam olish kuni Lola hovlida Ola bilan koptok o‘ynadi. Lola koptokni olisroqqa otdi. Ola esa yugurib borib, koptokni tishlab olib keldi.

O‘yindan so‘ng Olaning panjalari loy bo‘lib qoldi. Lola iliq suv olib kelib, kuchukchaning panjalarini yuvdi va yumshoq sochiq bilan artdi.

Toza va quvnoq Ola Lolaning yonida xotirjam dam oldi.`,
    targetWords: ['Lola', 'Ola', 'quloqlari', 'kulib', 'olisroqqa', 'loy', 'iliq', 'olib'],
    vocabulary: [
      { word: 'Olis', meaning: 'Uzoq masofa', soundHighlight: 'O‘rtasida L' },
      { word: 'Iliq', meaning: 'Juda issiq ham, sovuq ham bo‘lmagan yoqimli harorat', soundHighlight: 'O‘rtasida L' },
      { word: 'Panja', meaning: 'Hayvonlarning oyoq uchi', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Lolaning kuchukchasining ismi nima edi?',
        options: ['Boyka', 'Ola', 'Oqpanja'],
        correctIndex: 1,
        explanation: 'Lolaning kichkina kuchukchasining ismi Ola edi.',
      },
      {
        id: 2,
        question: 'Lola va Ola hovlida nima o‘ynashdi?',
        options: ['Koptok', 'Bekinmachoq', 'Shaxmat'],
        correctIndex: 0,
        explanation: 'Lola koptokni otdi, Ola esa uni yugurib olib keldi.',
      },
      {
        id: 3,
        question: 'O‘yindan keyin Lola nima qildi?',
        options: ['Uxlab qoldi', 'Olaning loy panjalarini iliq suvda yuvdi', 'Koptokni yashirdi'],
        correctIndex: 1,
        explanation: 'Lola iliq suv olib kelib, kuchukchaning panjalarini tozalab yuvdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Lola dam olish kuni Ola bilan hovliga chiqdi', emoji: '🏡' },
      { id: 2, order: 2, text: 'Ola otilgan koptokni yugurib olib keldi', emoji: '⚽' },
      { id: 3, order: 3, text: 'Lola kuchukchaning loy panjalarini iliq suvda yuvdi', emoji: '🫧' },
      { id: 4, order: 4, text: 'Toza va quvnoq Ola Lolaning yonida dam oldi', emoji: '🐶' },
    ],
    speakingPrompt: '«Lola», «Ola», «iliq» va «loy» so‘zlarida L tovushini aniq chiqarib, 2–3 ta gap aytib bering.',
    moral: 'O‘yindan so‘ng ozodalikka rioya qilish ham o‘zimizga, ham do‘stlarimizga foydali.',
  },
  {
    id: 'story-8',
    title: 'Chumoli va chaqqon chigirtka',
    targetSound: 'CH',
    grade: '1-sinf',
    durationMinutes: 3,
    emojiCover: '🐜',
    summary: 'Kichkina chumoli yozda tinmay don yig‘adi va sovuq tushganda och qolgan chigirtkaga yordam beradi.',
    text: `Issiq yoz kunida kichkina chumoli bug‘doy donini uyasiga tashib yurardi. U juda chaqqon va mehnatkash edi.

Yashil o‘t ustida o‘tirgan chigirtka esa kun bo‘yi qo‘shiq aytib, sakrab o‘ynardi. U chumoliga: «Chumoli, buncha shoshasan? Kel, birga o‘ynaymiz!» dedi.

Chumoli kulib javob berdi: «Kuz va qish yaqin, oldindan don jamg‘arish kerak».

Kuz kelib yomg‘ir yog‘gach, chigirtka sovqotib qoldi. Mehribon chumoli uni issiq uyasiga chaqirib, choy va don bilan mehmon qildi. Chigirtka endi mehnatning qadrini tushundi.`,
    targetWords: ['chumoli', 'chaqqon', 'chigirtka', 'kichkina', 'buncha', 'chaqirib', 'choy'],
    vocabulary: [
      { word: 'Chaqqon', meaning: 'Tez, epchil va harakatchan', soundHighlight: 'Boshida CH' },
      { word: 'Chumoli', meaning: 'Juda mehnatsevar kichkina hasharot', soundHighlight: 'Boshida CH' },
      { word: 'Chigirtka', meaning: 'Uzun oyoqli, baland sakraydigan yashil hasharot', soundHighlight: 'Boshida CH' },
      { word: 'Jamg‘arish', meaning: 'Kelajak uchun yig‘ib qo‘yish', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Yoz kunida kichkina chumoli nima bilan band edi?',
        options: ['Uxlab yotgan edi', 'Uyasiga bug‘doy doni tashiyotgan edi', 'Koptok o‘ynayotgan edi'],
        correctIndex: 1,
        explanation: 'Mehnatkash chumoli qishga tayyorgarlik ko‘rib, uyasiga don tashib yurardi.',
      },
      {
        id: 2,
        question: 'Kuzda sovqotib qolgan chigirtkaga chumoli nima qildi?',
        options: ['Uni uyasiga chaqirib choy va don berdi', 'Eshikni ochmadi', 'Ustidan kuldi'],
        correctIndex: 0,
        explanation: 'Mehribon chumoli chigirtkani issiq uyasiga chaqirib mehmon qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chaqqon chumoli yozda uyasiga don tashidi', emoji: '🐜' },
      { id: 2, order: 2, text: 'Chigirtka kun bo‘yi qo‘shiq aytib o‘ynadi', emoji: '🦗' },
      { id: 3, order: 3, text: 'Kuzda yomg‘ir yog‘ib, chigirtka sovqotib qoldi', emoji: '🌧️' },
      { id: 4, order: 4, text: 'Chumoli do‘stini uyasiga chaqirib mehmon qildi', emoji: '🍵' },
    ],
    speakingPrompt: '«Chumoli», «chaqqon», «chigirtka» va «choy» so‘zlarini dona-dona aytib, hikoyadan olgan xulosangizni so‘zlab bering.',
    moral: 'Vaqtida qilingan mehnat qiyin kunlarda asqotadi, saxovat esa do‘stlikni mustahkamlaydi.',
  },

  // =========================================================================
  // 2-SINF (5 ta hikoya: R, L, S, CH, Z) — O‘rtacha matn va dialoglar (4 daqiqa)
  // =========================================================================
  {
    id: 'story-1',
    title: 'Rasmlar kuni',
    targetSound: 'R',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🎨',
    summary: 'Rustam va uning singlisi Ra’no tabiat qo‘ynida rasmlar chizishadi va qiziqarli voqealarga guvoh bo‘lishadi.',
    text: `Bahor faslining quyoshli kuni edi. Rustam va Ra’no bog‘dagi katta daraxt soyasida o‘tirishardi.

Rustam yangi mo‘yqalam va qizil bo‘yoqlarni oldi. U qog‘ozga baland tog‘lar, yashil daraxtlar va qizil lola rasmini chizdi. Ra’no esa moviy osmonda parvoz qilayotgan chaqqon qaldirg‘ochlarni tasvirladi.

Shu payt daraxt shoxiga jajji qoravoy qushcha qo‘ndi. Qushcha xushovoz sayrashi bilan bolalarga minnatdorchilik bildirdi. Rustam qushchaga non uvoqlarini sochdi.

Bolalar bugungi rasmlar kunidan juda xursand bo‘lib, uyga qaytdilar.`,
    targetWords: ['Rustam', 'Ra’no', 'daraxt', 'qizil', 'qaldirg‘och', 'qoravoy', 'sayrashi', 'xursand'],
    vocabulary: [
      { word: 'Mo‘yqalam', meaning: 'Rasm chizish uchun ishlatiladigan cho‘tka', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Qaldirg‘och', meaning: 'Bahorda uchib keladigan tezkor xushovoz qush', soundHighlight: 'R tovushi o‘rtada' },
      { word: 'Minnatdorchilik', meaning: 'Yaxshilik uchun rahmat aytish tuyg‘usi', soundHighlight: 'R tovushi o‘rtada' },
      { word: 'Xursand', meaning: 'Kayfiyati a’lo, quvnoq holat', soundHighlight: 'R tovushi o‘rtada' },
    ],
    questions: [
      {
        id: 1,
        question: 'Rustam oq qog‘ozga qanday rasmlar chizdi?',
        options: ['Faqat mashina va samolyot', 'Baland tog‘lar, yashil daraxtlar va qizil lola', 'Dengiz va katta kemani'],
        correctIndex: 1,
        explanation: 'Hikoyada Rustam tog‘lar, daraxtlar va qizil lola rasmini chizgani bayon qilingan.',
      },
      {
        id: 2,
        question: 'Daraxt shoxiga qanday qushcha qo‘ndi?',
        options: ['Jajji qoravoy qushcha', 'Katta burgut', 'Oq kabutar'],
        correctIndex: 0,
        explanation: 'Daraxt shoxiga jajji qoravoy qushcha kelib qo‘ndi va sayradi.',
      },
      {
        id: 3,
        question: 'Ushbu hikoyada eng ko‘p qaysi tovushga urg‘u berilgan?',
        options: ['S tovushi', 'R tovushi', 'F tovushi'],
        correctIndex: 1,
        explanation: 'Rustam, Ra’no, daraxt, qoravoy, sayrashi so‘zlarida R tovushi faol qo‘llangan.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Rustam va Ra’no bog‘da daraxt soyasiga joylashdilar', emoji: '🌳' },
      { id: 2, order: 2, text: 'Bolalar qog‘ozga chiroyli tabiat rasmlarini chizishdi', emoji: '🎨' },
      { id: 3, order: 3, text: 'Daraxtga qushcha qo‘ndi va Rustam unga don berdi', emoji: '🐦' },
      { id: 4, order: 4, text: 'Bolalar quvnoq kayfiyatda uyga qaytishdi', emoji: '🏡' },
    ],
    speakingPrompt: 'Endi hikoyadan o‘zingizga yoqqan 3 ta gapni ovoz chiqarib ayting va ovozingizni yozib oling. Rustam va Ra’no so‘zlarini dona-dona ayting.',
    moral: 'Tabiatni sevish, qushlarga mehr ko‘rsatish va ijod bilan shug‘ullanish qalbga quvonch bag‘ishlaydi.',
  },
  {
    id: 'story-3',
    title: 'Lola va Oq Laylak',
    targetSound: 'L',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🌷',
    summary: 'Lola qishloq chetidagi dalada gulzor yaratadi va u yerga mehribon oq laylak uchib keladi.',
    text: `Lola bahorda hovlisiga lola va binafshalar ekdi. U har kuni ertalab gullarga loyqa bo‘lmagan toza suv quyardi.

Kunlardan bir kuni uzoq ellardan oq laylak uchib keldi. Laylak baland simyog‘och ustiga o‘ziga uya qurgandi. Lola laylakni ko‘rib juda quvondi. U laylakka qarab: «Xush kelibsan, saxiy laylak!» deb qo‘l siltadi.

Laylak qanotlarini keng yoyib, lolazor uzra ohista parvoz qildi. Qishloq bolalari Lola bilan birga laylakni tomosha qilishdi.

Lola gul parvarishlashni va qushlarni asrashni yaxshi ko‘rardi.`,
    targetWords: ['Lola', 'laylak', 'lola gullari', 'loyqa', 'ellardan', 'quvondi', 'siltadi', 'bolalari'],
    vocabulary: [
      { word: 'Laylak', meaning: 'Baland oyoqli, uzun tumshuqli ko‘chib yuruvchi qush', soundHighlight: 'Boshida va o‘rtasida L' },
      { word: 'Lola', meaning: 'Bahorda ochiladigan qizil, sariq rangli nafis gul', soundHighlight: 'Boshida va o‘rtasida L' },
      { word: 'Parvoz', meaning: 'Qanot qoqib havoda uchish', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Lolazor', meaning: 'Ko‘plab lolalar ochilgan keng maydon', soundHighlight: 'Boshida va o‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Lola hovlisiga qanday gullar ekkan edi?',
        options: ['Atirgul', 'Lola va binafshalar', 'Kaktus'],
        correctIndex: 1,
        explanation: 'Lola bahorda hovlisiga lola va binafshalar ekdi.',
      },
      {
        id: 2,
        question: 'Uzoq ellardan qanday qush uchib keldi?',
        options: ['Oq laylak', 'Qaldirg‘och', 'To‘tiqush'],
        correctIndex: 0,
        explanation: 'Uzoq ellardan oq laylak uchib kelib, uya qurdi.',
      },
      {
        id: 3,
        question: 'Laylak o‘z uyasini qayerga qurgandi?',
        options: ['Baland simyog‘och ustiga', 'Suv bo‘yiga', 'Kichik buta ichiga'],
        correctIndex: 0,
        explanation: 'Oq laylak baland simyog‘och ustiga o‘ziga uya qurgandi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Lola hovliga go‘zal lola gullarini ekdi', emoji: '🌷' },
      { id: 2, order: 2, text: 'Uzoqdan oq laylak uchib kelib uya soldi', emoji: '🪶' },
      { id: 3, order: 3, text: 'Lola qushga qarab quvondi va qo‘l siltadi', emoji: '👋' },
      { id: 4, order: 4, text: 'Laylak qanot yozib lolazor uzra parvoz qildi', emoji: '✨' },
    ],
    speakingPrompt: 'Lola va laylak haqida o‘z so‘zlaringiz bilan qisqacha so‘zlab bering. L tovushini tish orqasiga tekkizib aytishni unutmang!',
    moral: 'Jonivorlarga mehr berish va tabiat go‘zalligini asrash har bir bolaning burchidir.',
  },
  {
    id: 'story-9',
    title: 'Soatsoz boboning ustaxonasi',
    targetSound: 'S',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🕰️',
    summary: 'Salim bobosining soatsozlik ustaxonasiga borib, vaqtning qadri va sabrli mehnat sirini bilib oladi.',
    text: `Salimning bobosi — mahalladagi eng mohir soatsoz usta. Uning kichkina ustaxonasi devorlarida o‘nlab turli soatlar osilib turadi: «chiq-chiq, chiq-chiq».

Shanba kuni Salim bobosiga yordam berish uchun ustaxonaga keldi. Stol ustida sinib qolgan eski devor soati yotardi. Bobosi nozik qisqich bilan soat ichidagi mittigina tishli g‘ildirakni tozaladi.

Salim hayratlanib so‘radi: «Bobo, bitta kichik murvat tushib qolsa ham soat to‘xtab qoladimi?» Bobosi jilmayib dedi: «Ha, bolam, har bir kichik qism o‘z vazifasini aniq bajarsagina soat to‘g‘ri yuradi».

Bir soat o‘tib eski soat yana tiniq sado bilan yura boshladi. Salim vaqtga va sabrli mehnatga hurmat bilan qarashni o‘rgandi.`,
    targetWords: ['Salim', 'soatsoz', 'ustaxona', 'osilib', 'stol', 'sinib', 'so‘radi', 'sado', 'sabrli'],
    vocabulary: [
      { word: 'Soatsoz', meaning: 'Soatlarni tuzatadigan va yig‘adigan usta', soundHighlight: 'Boshida va o‘rtasida S' },
      { word: 'Ustaxona', meaning: 'Usta ishlaydigan maxsus xona', soundHighlight: 'O‘rtasida S' },
      { word: 'Sado', meaning: 'Chiqadigan tovush, ovoz', soundHighlight: 'Boshida S' },
      { word: 'Sabrli', meaning: 'Shoshilmasdan, qunt bilan ish bajaradigan', soundHighlight: 'Boshida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Salimning bobosi qanday kasb egasi edi?',
        options: ['Duradgor', 'Mohir soatsoz usta', 'Bog‘bon'],
        correctIndex: 1,
        explanation: 'Salimning bobosi mahalladagi eng mohir soatsoz usta edi.',
      },
      {
        id: 2,
        question: 'Bobosi stol ustida qanday soatni tuzatdi?',
        options: ['Qo‘l soatini', 'Sinib qolgan eski devor soatini', 'Qum soatini'],
        correctIndex: 1,
        explanation: 'Bobosi stol ustidagi sinib qolgan eski devor soatini tozalab tuzatdi.',
      },
      {
        id: 3,
        question: 'Bobosi Salimga qanday muhim fikrni tushuntirdi?',
        options: ['Soatni tez sindirish oson', 'Har bir kichik qism o‘z vazifasini bajarsa soat to‘g‘ri yuradi', 'Katta soatlar yaxshiroq'],
        correctIndex: 1,
        explanation: 'Bobosi har bir kichik qism o‘z vazifasini aniq bajarsagina soat to‘g‘ri yurishini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Salim shanba kuni bobosining ustaxonasiga bordi', emoji: '🚪' },
      { id: 2, order: 2, text: 'Bobosi eski devor soatining tishli g‘ildiragini tozaladi', emoji: '⚙️' },
      { id: 3, order: 3, text: 'Bobosi Salimga har bir qism muhimligini tushuntirdi', emoji: '👴' },
      { id: 4, order: 4, text: 'Tuzatilgan soat yana tiniq sado bilan yura boshladi', emoji: '🕰️' },
    ],
    speakingPrompt: '«Salim», «soatsoz», «ustaxona» va «sabrli» so‘zlarida S tovushini aniq aytib, boboning ustaxonasi haqida so‘zlab bering.',
    moral: 'Har bir ishda sabr, aniqlik va mas’uliyat muvaffaqiyat kalitidir.',
  },
  {
    id: 'story-10',
    title: 'Chiroyli choynak va mehmonlar',
    targetSound: 'CH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🫖',
    summary: 'Charos va bobosi chiroyli paxtagul choynakda ko‘k choy damlab, kutilmagan mehmonlarni kutib olishadi.',
    text: `Yakshanba kuni Charos buvisiga dasturxon tuzashda yordam berdi. Oq dasturxon ustiga chiroyli paxtagul naqshli choynak va piyolalar qo‘yildi.

Charos oshxonadan yangi pishirilgan kulcha non va shirin chak-chak olib chiqdi. Shu payt darvoza taqillab, qo‘shni mahalladan amakisi va jajji qizchasi Chamanoy kirib kelishdi.

«Xush kelibsiz, qani ichkariga kiring!» deb kutib oldi Charos. U mehmonlarga achchiq emas, xushbo‘y ko‘k choy quyib uzatdi.

Chamanoy bilan Charos birga rasm chizib, ertak kitobcha o‘qishdi. Mehmondo‘stlikdan hamma juda mamnun bo‘ldi.`,
    targetWords: ['Charos', 'chiroyli', 'choynak', 'kulcha', 'chak-chak', 'Chamanoy', 'choy', 'chizib', 'kitobcha'],
    vocabulary: [
      { word: 'Choynak', meaning: 'Choy damlanadigan sopol yoki chinni idish', soundHighlight: 'Boshida CH' },
      { word: 'Kulcha', meaning: 'Tandirda yopiladigan kichkina mazali non', soundHighlight: 'O‘rtasida CH' },
      { word: 'Xushbo‘y', meaning: 'Yoqimli hid taratadigan', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Mehmondo‘stlik', meaning: 'Mehmonlarni ochiq chehra bilan kutib olish odobi', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Charos buvisiga nima qilishda yordam berdi?',
        options: ['Dasturxon tuzashda', 'Bog‘ chopishda', 'Devor bo‘yashda'],
        correctIndex: 0,
        explanation: 'Charos yakshanba kuni buvisiga dasturxon tuzashda yordam berdi.',
      },
      {
        id: 2,
        question: 'Ularning uyiga kimlar mehmonga keldi?',
        options: ['Sinfdoshlari', 'Amakisi va uning qizchasi Chamanoy', 'Qo‘shni bobo'],
        correctIndex: 1,
        explanation: 'Qo‘shni mahalladan amakisi va jajji qizchasi Chamanoy mehmonga kelishdi.',
      },
      {
        id: 3,
        question: 'Charos va Chamanoy birga nima qilishdi?',
        options: ['Rasm chizib, ertak kitobcha o‘qishdi', 'Televizor ko‘rishdi', 'Ko‘chaga chiqib ketishdi'],
        correctIndex: 0,
        explanation: 'Qizaloqlar birga rasm chizib, qiziqarli ertak kitobcha o‘qishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Charos dasturxonga chiroyli choynak va kulcha qo‘ydi', emoji: '🫖' },
      { id: 2, order: 2, text: 'Amakisi va qizchasi Chamanoy mehmonga kelishdi', emoji: '👋' },
      { id: 3, order: 3, text: 'Charos mehmonlarga xushbo‘y ko‘k choy uzatdi', emoji: '🍵' },
      { id: 4, order: 4, text: 'Qizaloqlar birga rasm chizib kitobcha o‘qishdi', emoji: '📖' },
    ],
    speakingPrompt: '«Charos», «choynak», «kulcha» va «Chamanoy» so‘zlarida CH tovushini aniq talaffuz qilib, mehmondo‘stlik haqida 2–3 ta gap ayting.',
    moral: 'Ochiq chehra va shirin so‘z bilan mehmon kutish xalqimizning eng go‘zal fazilatidir.',
  },
  {
    id: 'story-11',
    title: 'Ziyrak quyoncha va sabzi bog‘i',
    targetSound: 'Z',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🐇',
    summary: 'Ziyrak quyoncha kuz kelishidan oldin do‘stlari bilan birga sabzi bog‘ini yig‘ishtirib olishga ulguradi.',
    text: `O‘rmon chetidagi keng maydonchada Ziyrak ismli oq quyoncha yashardi. U bahorda kichkina poliziga shirin sabzi va sholg‘om ekkan edi.

Kuz fasli yaqinlashib, ertalablari sovuq shudring tusha boshladi. Ziyrak osmonga qarab quyuq bulutlarni ko‘rdi: «Tez orada yomg‘ir yog‘adi, hosilni zudlik bilan yig‘ib olishimiz kerak!» dedi u.

Quyoncha do‘stlari — olmaxon va tipratikanni yordamga chaqirdi. Uchovlon birgalikda sabzilarni qazib, savatlarga chiroyli taxlab qo‘yishdi.

Kechqurun kuchli yomg‘ir boshlandi, lekin Ziyrak va uning do‘stlari issiq uyda mazali sabzili taom yeb, ahil do‘stlikdan quvonishdi.`,
    targetWords: ['Ziyrak', 'poliz', 'sabzi', 'kuz', 'tez', 'zudlik', 'qazib', 'mazali'],
    vocabulary: [
      { word: 'Ziyrak', meaning: 'Aqlli, tez fahmlaydigan, hushyor', soundHighlight: 'Boshida Z' },
      { word: 'Poliz', meaning: 'Sabzavot va poliz ekinlari ekiladigan yer', soundHighlight: 'Oxirida Z' },
      { word: 'Zudlik bilan', meaning: 'Juda tez, kechiktirmasdan', soundHighlight: 'Boshida Z' },
      { word: 'Shudring', meaning: 'Tongda o‘t-o‘lanlarda paydo bo‘ladigan mayda suv tomchilari', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ziyrak quyoncha poliziga nimalar ekkan edi?',
        options: ['Tarvuz va qovun', 'Shirin sabzi va sholg‘om', 'Faqat gul'],
        correctIndex: 1,
        explanation: 'Ziyrak bahorda poliziga shirin sabzi va sholg‘om ekkan edi.',
      },
      {
        id: 2,
        question: 'Quyoncha hosilni yig‘ishga kimlarni yordamga chaqirdi?',
        options: ['Olmaxon va tipratikanni', 'Ayiq va bo‘rini', 'Tulkini'],
        correctIndex: 0,
        explanation: 'Ziyrak do‘stlari — olmaxon va tipratikanni yordamga chaqirdi.',
      },
      {
        id: 3,
        question: 'Nima uchun Ziyrak hosilni tez yig‘ishga qaror qildi?',
        options: ['Uyqusi kelgani uchun', 'Osmondagi quyuq bulutlarni ko‘rib yomg‘ir yog‘ishini sezgani uchun', 'Savatlar bo‘sh turgani uchun'],
        correctIndex: 1,
        explanation: 'Ziyrak bulutlarni ko‘rib, tez orada kuchli yomg‘ir yog‘ishini oldindan fahmladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ziyrak quyoncha bahorda polizga sabzi ekdi', emoji: '🥕' },
      { id: 2, order: 2, text: 'Kuzda quyuq bulutlarni ko‘rib yomg‘irni sezdi', emoji: '☁️' },
      { id: 3, order: 3, text: 'Olmaxon va tipratikan bilan hosilni tez yig‘ib oldi', emoji: '🦔' },
      { id: 4, order: 4, text: 'Yomg‘ir paytida do‘stlar issiq uyda mazali taom yeyishdi', emoji: '🏠' },
    ],
    speakingPrompt: '«Ziyrak», «sabzi», «poliz» va «mazali» so‘zlarini aniq aytib, do‘stlarning birgalikdagi mehnati haqida so‘zlab bering.',
    moral: 'Oldindan o‘ylab ish qilish va do‘stlar bilan hamjihatlikda mehnat qilish har qanday yumushni yengillashtiradi.',
  },

  // =========================================================================
  // 3-SINF (5 ta hikoya: Q, R, SH, Z, L) — Syujet rivoji va xarakterlar (4-5 daqiqa)
  // =========================================================================
  {
    id: 'story-4',
    title: 'Qanotli do‘stlar',
    targetSound: 'Q',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🦅',
    summary: 'Qahramon va Qodir qish kunlarida qushlarga quticha yasab, ularni qor ostida qolishdan asrab qolishadi.',
    text: `Qish fasli kirdi. Atrofni qalin oq qor qopladi. Havo ancha sovuq edi.

Qahramon va uning o‘rtog‘i Qodir maktab hovlisidagi qayin daraxti yoniga bordilar. U yerda sovuqdan qaltirab turgan qarg‘a va mayna qushlarni ko‘rishdi. Qushlar qor tagidan ozuqa topolmay qiynalishayotgan edi.

«Keling, qushlarga yog‘ochdan qushxona qutichasi yasaymiz!» dedi Qahramon. Ular ustaxonada taxtalarni qirqib, mustahkam quti yasadilar. Ichiga quruq bug‘doy va tariq soldilar.

Qushlar quvonch bilan qutichaga qo‘nib, don cho‘qidilar. Qahramon va Qodir yaxshi ish qilganlaridan quvondilar.`,
    targetWords: ['Qish', 'qalin', 'qor', 'qopladi', 'Qahramon', 'Qodir', 'qayin', 'qarg‘a', 'quticha'],
    vocabulary: [
      { word: 'Quticha', meaning: 'Yog‘och yoki kartondan yasalgan kichik idish yoki qushxona', soundHighlight: 'Boshida Q' },
      { word: 'Qayin', meaning: 'Oq po‘stloqli manzarali daraxt', soundHighlight: 'Boshida Q' },
      { word: 'Qaltirash', meaning: 'Sovuqdan yoki hayajondan titrash', soundHighlight: 'Boshida Q' },
      { word: 'Tariq', meaning: 'Qushlar sevib yeydigan mayda don turi', soundHighlight: 'Oxirida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bolalar qushlar uchun nima yasadilar?',
        options: ['Qor odam', 'Yog‘ochdan qushxona qutichasi', 'Chana'],
        correctIndex: 1,
        explanation: 'Bolalar yog‘ochdan mustahkam qushxona qutichasi yasadilar.',
      },
      {
        id: 2,
        question: 'Qushlar nima sababdan qiynalishayotgan edi?',
        options: ['Qor tagidan ozuqa topa olmayotgan edi', 'Uya qura olmayotgan edi', 'Suv topa olmayotgan edi'],
        correctIndex: 0,
        explanation: 'Atrofni qalin qor qoplagani uchun qushlar qor tagidan ozuqa topolmay qiynalishayotgan edi.',
      },
      {
        id: 3,
        question: 'Qahramon va Qodir quticha ichiga nimalar solishdi?',
        options: ['Meva bo‘laklari', 'Quruq bug‘doy va tariq', 'Non va shakarchoy'],
        correctIndex: 1,
        explanation: 'Ular qushxona ichiga quruq bug‘doy va tariq donlarini solishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qishda atrofni qalin oq qor qopladi', emoji: '❄️' },
      { id: 2, order: 2, text: 'Qahramon va Qodir sovuqda qolgan qushlarni ko‘rdilar', emoji: '🐦' },
      { id: 3, order: 3, text: 'Ular qushlarga chiroyli yog‘och quticha yasadilar', emoji: '🪵' },
      { id: 4, order: 4, text: 'Qushlar quvonib dondan bahramand bo‘lishdi', emoji: '🌾' },
    ],
    speakingPrompt: 'Qish fasli va qushlarga yordam haqida 2–3 ta gap tuzib, ovozingizni yozib oling. Q tovushini chuqur til orqasidan chiqaring.',
    moral: 'Qiyin vaziyatda zaiflarga yordam qo‘lini cho‘zish insoniy fazilatdir.',
  },
  {
    id: 'story-12',
    title: 'Rahmatillo va sirli xarita',
    targetSound: 'R',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🗺️',
    summary: 'Rahmatillo maktab kutubxonasidagi eski kitob ichidan chizilgan xaritani topib, qiziqarli kashfiyot qiladi.',
    text: `Rahmatillo tarixiy hikoyalar va sayohat kitoblarini o‘qishni juda yaxshi ko‘rardi. Bir kuni u maktab kutubxonasidagi javondan eski bir geografiya kitobini oldi.

Kitob varaqlari orasidan sariq qog‘ozga chizilgan sirli xarita chiqdi. Xaritada maktab orqasidagi katta chinor daraxti va uning sharq tomonidagi uchta katta tosh ko‘rsatilgan edi.

Rahmatillo do‘sti Abror bilan birga tanaffusda o‘sha joyga bordi. Toshlar yonida chindan ham kichik temir quticha ko‘milib turardi. Ular qutichani ehtiyotkorlik bilan ochishdi.

Quticha ichida o‘n yil avval bitirgan o‘quvchilarning maktubi bor edi: «Kelajak avlod, bilim o‘rganing, daraxtlarni asrang va do‘stligingizni qadrlang!» Rahmatillo va Abror maktubni sinf burchagiga qo‘yishga qaror qilishdi.`,
    targetWords: ['Rahmatillo', 'tarixiy', 'sirli', 'xarita', 'chinor', 'sharq', 'Abror', 'temir', 'qadrlang'],
    vocabulary: [
      { word: 'Xarita', meaning: 'Yer yuzasining yoki biror hududning kichraytirilgan chizmasi', soundHighlight: 'O‘rtasida R' },
      { word: 'Sharq', meaning: 'Quyosh chiqadigan dunyo tomoni', soundHighlight: 'O‘rtasida R' },
      { word: 'Kashfiyot', meaning: 'Ilgari noma’lum bo‘lgan yangi narsani topish', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Qadrlash', meaning: 'Biror narsaning qimmatini bilib, uni asrash', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Rahmatillo sirli xaritani qayerdan topib oldi?',
        options: ['Sinf taxtasidan', 'Maktab kutubxonasidagi eski geografiya kitobi ichidan', 'Uyidagi sandiqdan'],
        correctIndex: 1,
        explanation: 'Sirli xarita maktab kutubxonasidagi eski geografiya kitobi varaqlari orasidan chiqdi.',
      },
      {
        id: 2,
        question: 'Xaritadagi belgilar bolalarni qayerga olib bordi?',
        options: ['Maktab orqasidagi chinor daraxti va uchta tosh yoniga', 'Daryo qirg‘og‘iga', 'Shahar markaziga'],
        correctIndex: 0,
        explanation: 'Xaritada maktab orqasidagi chinor daraxti va uning sharq tomonidagi uchta katta tosh ko‘rsatilgan edi.',
      },
      {
        id: 3,
        question: 'Temir quticha ichidan nima chiqdi?',
        options: ['Eski tangalar', 'O‘n yil avvalgi bitiruvchilarning ezgu tilakli maktubi', 'O‘yinchoq kompas'],
        correctIndex: 1,
        explanation: 'Qutichada o‘n yil avvalgi bitiruvchilarning kelajak avlodga yozgan maktubi bor edi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Rahmatillo eski geografiya kitobidan sirli xarita topdi', emoji: '🗺️' },
      { id: 2, order: 2, text: 'Abror bilan birga chinor daraxti va toshlarni izlab topdi', emoji: '🌳' },
      { id: 3, order: 3, text: 'Toshlar yonidan kichik temir quticha topib ochishdi', emoji: '📦' },
      { id: 4, order: 4, text: 'Bitiruvchilar maktubini o‘qib, sinf burchagiga qo‘yishdi', emoji: '✉️' },
    ],
    speakingPrompt: '«Rahmatillo», «xarita», «Abror», «chinor» va «sharq» so‘zlarida R tovushini aniq talaffuz qilib, hikoyani o‘z so‘zlaringiz bilan aytib bering.',
    moral: 'Kitobxonlik qiziquvchanlikni uyg‘otadi, avlodlar qoldirgan ezgu o‘gitlar esa kelajak yo‘lini yoritadi.',
  },
  {
    id: 'story-13',
    title: 'Shamol tegirmoni va shahar sayohati',
    targetSound: 'SH',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🌬️',
    summary: 'Shuhrat va Shoira ota-onasi bilan qadimiy shamol tegirmonini ko‘rib, tabiat kuchidan foydalanishni o‘rganishadi.',
    text: `Kuzgi ta’tilda Shuhrat va uning opasi Shoira ota-onasi bilan shahar chetidagi muzey-qishloqqa sayohatga borishdi.

Tepalik ustida bahaybat yog‘och shamol tegirmoni savlat to‘kib turardi. Kuchli shabada esishi bilan tegirmonning katta parraklari shuvillab aylana boshladi.

Muzey xodimi bolalarga tushuntirdi: «Qadimda odamlar shamol kuchidan foydalanib, bug‘doyni unga aylantirishgan. Bugun esa xuddi shu g‘oya asosida zamonaviy shamol elektr stansiyalari ishlaydi».

Shuhrat daftariga tegirmon rasmini chizib oldi. Shoira esa shaharga qaytgach, sinfdoshlariga tabiatning toza energiyasi haqida qiziqarli taqdimot tayyorladi.`,
    targetWords: ['Shuhrat', 'Shoira', 'shahar', 'shamol', 'shabada', 'shuvillab', 'tushuntirdi', 'ishlaydi'],
    vocabulary: [
      { word: 'Shamol tegirmoni', meaning: 'Shamol kuchi bilan aylanib don yanchadigan inshoot', soundHighlight: 'Boshida SH' },
      { word: 'Shuvillash', meaning: 'Kuchli shamol yoki parrak aylanishidan chiqadigan tovush', soundHighlight: 'Boshida SH' },
      { word: 'Savlat to‘kmoq', meaning: 'Mahobatli va viqorli ko‘rinib turmoq', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Taqdimot', meaning: 'Boshqalarga ma’lumotni tartibli qilib ko‘rsatib berish', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shuhrat va Shoira ta’tilda qayerga sayohat qilishdi?',
        options: ['Dengiz bo‘yiga', 'Shahar chetidagi muzey-qishloqqa', 'Hayvonot bog‘iga'],
        correctIndex: 1,
        explanation: 'Ular ota-onasi bilan shahar chetidagi muzey-qishloqqa sayohatga borishdi.',
      },
      {
        id: 2,
        question: 'Qadimda shamol tegirmonidan nima maqsadda foydalanilgan?',
        options: ['Bug‘doyni unga aylantirish uchun', 'Suv isitish uchun', 'Yomg‘ir chaqirish uchun'],
        correctIndex: 0,
        explanation: 'Qadimda odamlar shamol kuchi yordamida bug‘doyni unga aylantirishgan.',
      },
      {
        id: 3,
        question: 'Shaharga qaytgach Shoira nima qildi?',
        options: ['Sinfdoshlariga toza energiya haqida taqdimot tayyorladi', 'Tegirmon yasadi', 'Yana tepalikka qaytdi'],
        correctIndex: 0,
        explanation: 'Shoira sinfdoshlariga tabiatning toza energiyasi haqida qiziqarli taqdimot tayyorladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shuhrat va Shoira muzey-qishloqqa sayohatga chiqishdi', emoji: '🚌' },
      { id: 2, order: 2, text: 'Tepalikda aylanayotgan katta shamol tegirmonini ko‘rishdi', emoji: '🌬️' },
      { id: 3, order: 3, text: 'Muzey xodimi shamol energiyasi haqida so‘zlab berdi', emoji: '💡' },
      { id: 4, order: 4, text: 'Bolalar rasm chizib, sinf uchun taqdimot tayyorlashdi', emoji: '📊' },
    ],
    speakingPrompt: '«Shuhrat», «Shoira», «shamol», «shahar» va «shuvillab» so‘zlarini ravon aytib, shamol tegirmoni haqida 3 ta gap so‘zlang.',
    moral: 'Tabiat kuchlaridan oqilona foydalanish va o‘rgangan bilimni do‘stlar bilan bo‘lishish jamiyatga foyda keltiradi.',
  },
  {
    id: 'story-14',
    title: 'Zafar va zilol buloq siri',
    targetSound: 'Z',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '💧',
    summary: 'Zafar tog‘ etagidagi ifloslanib qolgan zilol buloqni do‘stlari bilan tozalab, uning yana shildirab oqishiga erishadi.',
    text: `Yozgi oromgohda Zafar do‘stlari bilan tog‘ etagidagi so‘qmoq bo‘ylab sayrga chiqdi. Ular avvallari tiniq va muzdek suvi bilan mashhur bo‘lgan zilol buloq yoniga kelishdi.

Biroq buloqning ko‘zi quruq shox-shabbalar va qoldiq qog‘ozlar bilan to‘silib qolgan edi. Suv zo‘rg‘a tomchilab oqardi.

«Agar buloqni hozir tozalasak, suvi yana avvalgidek toza va tez oqadi!» dedi Zafar. Bolalar qo‘lqop kiyib, chiqindilarni xaltaga yig‘ishdi va toshlar orasidagi loyni ehtiyotlab olishdi.

Oradan bir necha daqiqa o‘tmay, zilol suv yana shildirab, quyosh nurida kumushdek yaltirab oqa boshladi. Zafar va do‘stlari buloq yoniga «Suvni asrang!» degan yog‘och lavha o‘rnatishdi.`,
    targetWords: ['Zafar', 'zilol', 'muzdek', 'ko‘zi', 'zo‘rg‘a', 'toza', 'tez', 'tozalasak'],
    vocabulary: [
      { word: 'Zilol', meaning: 'Juda tiniq, musaffo va pokiza suv', soundHighlight: 'Boshida Z' },
      { word: 'So‘qmoq', meaning: 'Tog‘ yoki daladagi tor piyoda yo‘l', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Muzdek', meaning: 'Juda salqin va tetiklantiruvchi', soundHighlight: 'O‘rtasida Z' },
      { word: 'Lavha', meaning: 'Yozuv yoki eslatma tushirilgan taxtacha', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bolalar buloq yoniga kelganlarida nimani ko‘rishdi?',
        options: ['Buloq suvi qurib qolganini', 'Buloq ko‘zi shox-shabba va chiqindilar bilan to‘silib qolganini', 'Katta sharsharani'],
        correctIndex: 1,
        explanation: 'Buloqning ko‘zi quruq shox-shabbalar va qoldiq qog‘ozlar bilan to‘silib qolgan edi.',
      },
      {
        id: 2,
        question: 'Zafar va do‘stlari buloqni qanday qutqarishdi?',
        options: ['Qo‘lqop kiyib chiqindilarni yig‘ishdi va buloq ko‘zini tozalashdi', 'Ustiga qum sepishdi', 'Faqat tomosha qilib qaytishdi'],
        correctIndex: 0,
        explanation: 'Bolalar chiqindilarni xaltaga yig‘ib, toshlar orasini ehtiyotlab tozalashdi.',
      },
      {
        id: 3,
        question: 'Bolalar ketishdan oldin buloq yoniga nima o‘rnatishdi?',
        options: ['Chodir', '«Suvni asrang!» degan yog‘och lavha', 'Tosh devor'],
        correctIndex: 1,
        explanation: 'Ular boshqalar ham tabiatni asrashi uchun «Suvni asrang!» degan yog‘och lavha o‘rnatishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zafar do‘stlari bilan tog‘ etagidagi buloqqa bordi', emoji: '⛰️' },
      { id: 2, order: 2, text: 'Buloq ko‘zi chiqindilar bilan to‘silganini ko‘rishdi', emoji: '🍂' },
      { id: 3, order: 3, text: 'Bolalar buloq atrofini tozalab, suv yo‘lini ochishdi', emoji: '💧' },
      { id: 4, order: 4, text: 'Zilol suv yana oqa boshladi va lavha o‘rnatildi', emoji: '🪵' },
    ],
    speakingPrompt: '«Zafar», «zilol», «muzdek» va «toza» so‘zlarida Z tovushini tiniq aytib, suvni asrash haqida o‘z fikringizni so‘zlab bering.',
    moral: 'Tabiatni muhofaza qilish kichik, ammo halol va amaliy ishlardan boshlanadi.',
  },
  {
    id: 'story-15',
    title: 'Lochin va tog‘ cho‘qqisi',
    targetSound: 'L',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🦅',
    summary: 'Baland qoyada yashovchi yosh lochin qanot qoqishdan qo‘rqmay, qat’iyat bilan ilk bor osmonga parvoz qiladi.',
    text: `Baland tog‘ cho‘qqisidagi qoyada yosh lochin o‘z uyasida o‘tirardi. U pastdagi yashil vodiy, egri-bugri daryo va bulutlarga qarab havas qilardi.

Ona lochin unga dalda berdi: «Bolam, qanotlaring kuchli. Qo‘rqmasdan shamolga qarshi ochsang, osmon seni ko‘taradi!»

Yosh lochin avval biroz ikkilandi. Birinchi urinishda u qoyadan sal pastga sho‘ng‘idi, lekin darhol qanotlarini keng yoyib, havo oqimini tutib oldi.

Shu lahza lochin balandlikka ko‘tarildi va quyoshli osmon bo‘ylab erkin aylandi. U tushundiki, qo‘rquvni yengish uchun eng muhim narsa — birinchi dadil qadam ekan.`,
    targetWords: ['lochin', 'baland', 'yashil', 'bulutlar', 'dalda', 'kuchli', 'ikkilandi', 'lahza'],
    vocabulary: [
      { word: 'Lochin', meaning: 'Juda chaqqon, o‘tkir ko‘zli yirtqich qush', soundHighlight: 'Boshida L' },
      { word: 'Vodiy', meaning: 'Tog‘lar orasidagi keng va tekis yashil hudud', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Dalda', meaning: 'Ruhlantirish, ishonch berish so‘zi', soundHighlight: 'O‘rtasida L' },
      { word: 'Lahza', meaning: 'Juda qisqa vaqt oralig‘i, soniya', soundHighlight: 'Boshida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Yosh lochin qoyadan pastga qarab nimalarni ko‘rdi?',
        options: ['Katta shahar va ko‘priklarni', 'Yashil vodiy, daryo va bulutlarni', 'Qumli cho‘lni'],
        correctIndex: 1,
        explanation: 'Yosh lochin pastdagi yashil vodiy, egri-bugri daryo va bulutlarga havas bilan qaradi.',
      },
      {
        id: 2,
        question: 'Ona lochin bolasiga qanday dalda berdi?',
        options: ['Uydan chiqmaslikni aytdi', 'Qanotlari kuchli ekanini va shamolga ochishni aytdi', 'Ertaga uchishni maslahat berdi'],
        correctIndex: 1,
        explanation: 'Ona lochin unga qanotlari kuchli ekanini va shamolga qarshi ochsa osmon ko‘tarishini aytdi.',
      },
      {
        id: 3,
        question: 'Birinchi parvozdan keyin yosh lochin nimani tushundi?',
        options: ['Qo‘rquvni yengish uchun eng muhimi — birinchi dadil qadam', 'Uchish juda oson emas', 'Faqat pastda yurish yaxshi'],
        correctIndex: 0,
        explanation: 'Yosh lochin qo‘rquvni yengishda birinchi dadil qadam eng muhim ekanini anglab yetdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Yosh lochin baland qoyadan vodiyga havas bilan qaradi', emoji: '🏔️' },
      { id: 2, order: 2, text: 'Ona lochin unga ishonch va dalda berdi', emoji: '🦅' },
      { id: 3, order: 3, text: 'Yosh lochin qanotlarini keng yoyib havo oqimini tutdi', emoji: '💨' },
      { id: 4, order: 4, text: 'Quyoshli osmon bo‘ylab erkin parvoz qilib qo‘rquvni yengdi', emoji: '☀️' },
    ],
    speakingPrompt: '«Lochin», «baland», «dalda» va «lahza» so‘zlarida L tovushini yumshoq va aniq aytib, hikoyaning asosiy g‘oyasini so‘zlang.',
    moral: 'O‘ziga ishonch va dadil harakat har qanday qo‘rquvni yengishga yordam beradi.',
  },

  // =========================================================================
  // 4-SINF (5 ta hikoya: R, Q, S, CH, SH) — Teran mazmun, ilm va meros (5 daqiqa)
  // =========================================================================
  {
    id: 'story-16',
    title: 'Rasadxonadagi yulduzli kecha',
    targetSound: 'R',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🔭',
    summary: '4-sinf o‘quvchisi Ravshan bobosi bilan rasadxonaga borib, Mirzo Ulug‘bek merosi va yulduzlar xaritasini o‘rganadi.',
    text: `Kuzgi musaffo oqshomda Ravshan astronomiya to‘garagi rahbari bilan birga tepalikdagi zamonaviy rasadxonaga tashrif buyurdi.

Rasadxona gumbazi sekin ochilib, katta teleskop qorong‘i osmonga qaratildi. Ravshan navbati kelganda teleskop ko‘zidan qaradi va Oy yuzasidagi kraterlarni hamda yorqin sayyoralarni ilk bor yaqindan ko‘rdi.

Ustoz bolalarga buyuk alloma Mirzo Ulug‘bek haqida gapirib berdi: «Bundan olti asr ilgari Samarqandda barpo etilgan rasadxonada mingdan ortiq yulduzning aniq koordinatalari hisoblab chiqilgan».

Ravshan hayrat va faxr bilan uyiga qaytdi. U o‘z daftariga quyosh tizimi sayyoralari tartibini yozib, kelajakda koinot sirlarini o‘rganuvchi tadqiqotchi bo‘lishni niyat qildi.`,
    targetWords: ['Ravshan', 'rasadxona', 'rahbari', 'kraterlar', 'sayyoralar', 'Mirzo', 'Samarqand', 'tadqiqotchi'],
    vocabulary: [
      { word: 'Rasadxona', meaning: 'Osmon jismlari va yulduzlarni kuzatish uchun qurilgan ilmiy bino', soundHighlight: 'Boshida R' },
      { word: 'Krater', meaning: 'Oy yoki sayyora yuzasidagi doirasimon chuqurlik', soundHighlight: 'O‘rtasida va oxirida R' },
      { word: 'Alloma', meaning: 'Katta ilmiy kashfiyotlar qilgan donishmand olim', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Tadqiqotchi', meaning: 'Ilmiy izlanish va tajribalar olib boruvchi mutaxassis', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ravshan teleskop orqali nimalarni yaqindan ko‘rdi?',
        options: ['Faqat bulutlarni', 'Oy yuzasidagi kraterlar va yorqin sayyoralarni', 'Uzoqdagi tog‘larni'],
        correctIndex: 1,
        explanation: 'Ravshan teleskop orqali Oy yuzasidagi kraterlar va yorqin sayyoralarni ilk bor yaqindan ko‘rdi.',
      },
      {
        id: 2,
        question: 'Ustoz qaysi buyuk allomaning Samarqanddagi rasadxonasi haqida so‘zlab berdi?',
        options: ['Mirzo Ulug‘bek', 'Alisher Navoiy', 'Abu Ali ibn Sino'],
        correctIndex: 0,
        explanation: 'Ustoz buyuk astronom Mirzo Ulug‘bekning Samarqanddagi rasadxonasi va yulduzlar jadvali haqida so‘zlab berdi.',
      },
      {
        id: 3,
        question: 'Tashrifdan so‘ng Ravshan o‘z oldiga qanday maqsad qo‘ydi?',
        options: ['Rassom bo‘lishni', 'Koinot sirlarini o‘rganuvchi tadqiqotchi bo‘lishni', 'Futbolchi bo‘lishni'],
        correctIndex: 1,
        explanation: 'Ravshan quyosh tizimi sayyoralarini yozib, kelajakda koinot tadqiqotchisi bo‘lishni niyat qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ravshan to‘garak rahbari bilan rasadxonaga tashrif buyurdi', emoji: '🏛️' },
      { id: 2, order: 2, text: 'Teleskop orqali Oy kraterlari va sayyoralarni kuzatdi', emoji: '🔭' },
      { id: 3, order: 3, text: 'Ustoz Mirzo Ulug‘bekning ilmiy merosi haqida gapirdi', emoji: '🌟' },
      { id: 4, order: 4, text: 'Ravshan koinot tadqiqotchisi bo‘lishni niyat qildi', emoji: '📓' },
    ],
    speakingPrompt: '«Rasadxona», «Ravshan», «krater», «sayyora» va «Mirzo» so‘zlarida R tovushini aniq talaffuz qilib, yulduzlar va ilm haqida 3–4 ta gap ayting.',
    moral: 'Ajdodlarimizning buyuk ilmiy merosini bilish va ilmga intilish kelajakda yuksak marralarga yetaklaydi.',
  },
  {
    id: 'story-17',
    title: 'Qadimiy kutubxonaning kaliti',
    targetSound: 'Q',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '📜',
    summary: 'Qunduzoy va Qobil maktab arxividagi eskirgan qo‘lyozma daftarlarni tartibga keltirib, nodir maqollar to‘plamini topishadi.',
    text: `Maktabning qadimiy kutubxonasida ta’mirlash ishlari boshlandi. Kutubxonachi opa 4-sinfning eng faol o‘quvchilari Qunduzoy va Qobilni kitoblarni tartiblashga chaqirdi.

Eng yuqori qatordagi qalin muqovali quti ichida qirq yil muqaddam maktab ustozlari to‘plagan qo‘lyozma daftar saqlanayotgan edi. Daftar sahifalari sarg‘aygan, ammo yozuvlari nihoyatda husnixat bilan bitilgan edi.

Unda qishloq qariyalaridan yozib olingan qadimiy o‘zbek maqollari va topishmoqlar jamlangan ekan. Qunduzoy hayajon bilan o‘qidi: «Qunt bilan o‘qilgan kitob — aqlga qanot beradi».

Bolalar kutubxonachi opa bilan birgalikda barcha maqollarni toza sahifalarga ko‘chirib, maktab ko‘rgazmasi uchun chiroyli albom tayyorladilar.`,
    targetWords: ['qadimiy', 'Qunduzoy', 'Qobil', 'qalin', 'quti', 'qirq', 'qo‘lyozma', 'qariyalar', 'qunt', 'qanot'],
    vocabulary: [
      { word: 'Qo‘lyozma', meaning: 'Bosma emas, balki qo‘l bilan yozib yaratilgan kitob yoki daftar', soundHighlight: 'Boshida Q' },
      { word: 'Qunt', meaning: 'Ishga astoydil, diqqat va hafsala bilan yondashish', soundHighlight: 'Boshida Q' },
      { word: 'Husnixat', meaning: 'Chiroyli, tekis va tartibli yozuv uslubi', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Muqaddam', meaning: 'Oldin, avvalgi zamonda', soundHighlight: 'O‘rtasida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qunduzoy va Qobil kutubxonadagi qalin qutidan nimani topishdi?',
        options: ['Eski chizmalar to‘plamini', 'Qirq yil avval to‘plangan maqollar va topishmoqlar qo‘lyozmasini', 'Maktab qo‘ng‘irog‘ini'],
        correctIndex: 1,
        explanation: 'Quti ichida qirq yil muqaddam ustozlar to‘plagan qadimiy maqollar va topishmoqlar qo‘lyozmasi bor edi.',
      },
      {
        id: 2,
        question: 'Qo‘lyozma daftarda qaysi maqol yozilgan edi?',
        options: ['Qunt bilan o‘qilgan kitob — aqlga qanot beradi', 'Vaqt — oltindan qimmat', 'Do‘st boshga kulfat tushganda bilinadi'],
        correctIndex: 0,
        explanation: 'Qunduzoy daftardan «Qunt bilan o‘qilgan kitob — aqlga qanot beradi» maqolini o‘qidi.',
      },
      {
        id: 3,
        question: 'Bolalar topilgan nodir maqollarni qanday saqlab qolishdi?',
        options: ['Uyga olib ketishdi', 'Toza sahifalarga ko‘chirib maktab ko‘rgazmasi uchun albom tayyorlashdi', 'Qutini qayta berkitib qo‘yishdi'],
        correctIndex: 1,
        explanation: 'Ular maqollarni toza sahifalarga ko‘chirib, maktab ko‘rgazmasi uchun chiroyli albom yasadilar.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qunduzoy va Qobil kutubxonada kitoblarni tartiblashga yordam berishdi', emoji: '📚' },
      { id: 2, order: 2, text: 'Yuqori qatordagi qutidan eski qo‘lyozma daftarni topishdi', emoji: '📜' },
      { id: 3, order: 3, text: 'Daftardagi qadimiy maqol va topishmoqlarni o‘qib chiqishdi', emoji: '🔍' },
      { id: 4, order: 4, text: 'Maktab ko‘rgazmasi uchun chiroyli albom tayyorladilar', emoji: '🏅' },
    ],
    speakingPrompt: '«Qadimiy», «qo‘lyozma», «Qunduzoy», «Qobil» va «qunt» so‘zlarida Q tovushini aniq aytib, hikoyadan olgan taassurotingizni so‘zlab bering.',
    moral: 'Xalq og‘zaki ijodi va kitob merosini asrab-avaylash kelajak avlod oldidagi sharafli vazifadir.',
  },
  {
    id: 'story-18',
    title: 'Sayohat kundaligi va Samarqand minorasi',
    targetSound: 'S',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🕌',
    summary: 'Sarvar va Sevinch sinf bilan Samarqandga sayohat qilib, me’moriy obidalarning sirini kundalikka muhrlashadi.',
    text: `Bahorgi sayohat dasturi doirasida 4-sinf o‘quvchilari qadimiy Samarqand shahriga yo‘l oldilar. Sarvar va Sevinch har bir muhim taassurotni yozib borish uchun sayohat kundaligi tutishdi.

Registon maydoniga kirishlari bilan osmonga bo‘y cho‘zgan moviy gumbazlar va naqshinkor minoralar bolalarni maftun etdi. Quyosh nurida sirlangan sopol koshinlar turlanib jilvalanardi.

Gid tushuntirdi: «Ustalar bu koshinlarning rangini tabiiy minerallardan tayyorlashgan, shuning uchun ular yuzlab yillar o‘tsa ham o‘z sifatini yo‘qotmagan».

Sarvar kundaligiga minora naqshlarini chizdi, Sevinch esa «Samarqand — ochiq osmon ostidagi san’at muzeyi» deb sarlavha qo‘ydi. Bu safar bolalar xotirasida unutilmas iz qoldirdi.`,
    targetWords: ['Samarqand', 'Sarvar', 'Sevinch', 'sayohat', 'sopol', 'sirlangan', 'sifatini', 'san’at', 'sarlavha'],
    vocabulary: [
      { word: 'Sopol koshin', meaning: 'Binolarni bezash uchun ishlatiladigan rangli, sirlangan bezak g‘ishtchasi', soundHighlight: 'Boshida S' },
      { word: 'Sarlavha', meaning: 'Maqola, hikoya yoki yozuvning bosh nomi', soundHighlight: 'Boshida S' },
      { word: 'Gid', meaning: 'Sayyohlarga tarixiy joylar haqida ma’lumot beruvchi yo‘lboshchi', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Obida', meaning: 'Tarixiy va madaniy ahamiyatga ega qadimiy inshoot', soundHighlight: 'S tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sarvar va Sevinch sayohat davomida nima tutishdi?',
        options: ['Sayohat kundaligi', 'Faqat fotoapparat', 'Katta xarita'],
        correctIndex: 0,
        explanation: 'Ular har bir muhim taassurotni yozib borish uchun sayohat kundaligi tutishdi.',
      },
      {
        id: 2,
        question: 'Gid so‘zlariga ko‘ra, sopol koshinlar nega yuzlab yillar davomida rangini yo‘qotmagan?',
        options: ['Har yili qayta bo‘yalgani uchun', 'Ustalar ularning rangini tabiiy minerallardan tayyorlagani uchun', 'Ustiga shisha yopilgani uchun'],
        correctIndex: 1,
        explanation: 'Qadimiy ustalar koshinlar rangini tabiiy minerallardan tayyorlagani bois ular o‘z sifatini saqlab qolgan.',
      },
      {
        id: 3,
        question: 'Sevinch kundaligiga qanday sarlavha qo‘ydi?',
        options: ['«Mening ta’tilim»', '«Samarqand — ochiq osmon ostidagi san’at muzeyi»', '«Katta minora»'],
        correctIndex: 1,
        explanation: 'Sevinch kundaligiga «Samarqand — ochiq osmon ostidagi san’at muzeyi» deb sarlavha qo‘ydi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '4-sinf o‘quvchilari Samarqand shahriga sayohatga yo‘l oldilar', emoji: '🚆' },
      { id: 2, order: 2, text: 'Registon maydonidagi moviy gumbaz va minoralarni tomosha qilishdi', emoji: '🕌' },
      { id: 3, order: 3, text: 'Gid tabiiy mineral bo‘yoqli sopol koshinlar sirini aytib berdi', emoji: '🎨' },
      { id: 4, order: 4, text: 'Sarvar va Sevinch taassurotlarini sayohat kundaligiga yozishdi', emoji: '✍️' },
    ],
    speakingPrompt: '«Samarqand», «sayohat», «Sarvar», «Sevinch» va «san’at» so‘zlarida S tovushini tiniq chiqarib, tarixiy obidalar haqida so‘zlab bering.',
    moral: 'Vatanimizning boy tarixi va me’moriy san’atini o‘rganish inson qalbida g‘urur va mas’uliyat tuyg‘usini uyg‘otadi.',
  },
  {
    id: 'story-19',
    title: 'Chashma bo‘yidagi chinor',
    targetSound: 'CH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌳',
    summary: 'Qishloq chetidagi uch yuz yoshli chinor va salqin chashma tarixini eshitgan bolalar yangi ko‘chatlar ekishadi.',
    text: `Qishloq chetidagi salqin chashma bo‘yida bahaybat azim chinor daraxti o‘sadi. Uning keng shoxlari yozning jazirama kunlarida barcha yo‘lovchilarga salqin soya beradi.

Bir kuni mahalla oqsoqoli 4-sinf o‘quvchilarini chinor ostiga chorlab, hikoya aytib berdi: «Bu chinorni uch yuz yil avval bir dehqon bobo kelajak avlodlar salqinida dam olsin deya ekkan ekan».

Chingiz bobodan so‘radi: «Biz ham kelajak avlodlar uchun xuddi shunday bog‘ yarata olamizmi?» Oqsoqol mamnun jilmayib: «Albatta! Har bir ekilgan ko‘chat — kelajakka qoldirilgan yaxshilikdir», dedi.

Ertasi kuni Chingiz va sinfdoshlari chashma bo‘yiga o‘n besh tup yosh chinor va terak ko‘chatlarini ekib, navbatma-navbat sug‘orishga ahd qilishdi.`,
    targetWords: ['chashma', 'chinor', 'uch', 'chorlab', 'Chingiz', 'ko‘chat', 'cheti'],
    vocabulary: [
      { word: 'Chashma', meaning: 'Yer ostidan tabiiy ravishda qaynab chiqadigan buloq', soundHighlight: 'Boshida CH' },
      { word: 'Chinor', meaning: 'Uzoq umr ko‘radigan, keng soyali ulkan daraxt', soundHighlight: 'Boshida CH' },
      { word: 'Ko‘chat', meaning: 'Yangi ekish uchun tayyorlangan yosh nihol', soundHighlight: 'O‘rtasida CH' },
      { word: 'Ahd qilmoq', meaning: 'Biror ezgu ishni bajarishga qat’iy va’da bermoq', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chashma bo‘yidagi azim chinor necha yoshda edi?',
        options: ['Ellik yoshda', 'Uch yuz yoshda', 'O‘n yoshda'],
        correctIndex: 1,
        explanation: 'Oqsoqolning aytishicha, bu chinorni uch yuz yil avval bir dehqon bobo ekkan ekan.',
      },
      {
        id: 2,
        question: 'Oqsoqol ekilgan ko‘chatni nimaga o‘xshatdi?',
        options: ['Kelajakka qoldirilgan yaxshilikka', 'Oddiy bezakka', 'Katta uyga'],
        correctIndex: 0,
        explanation: 'Oqsoqol har bir ekilgan ko‘chat kelajakka qoldirilgan yaxshilik ekanini aytdi.',
      },
      {
        id: 3,
        question: 'Ertasi kuni Chingiz va sinfdoshlari nima qilishdi?',
        options: ['Chinor tagida o‘ynashdi', 'Chashma bo‘yiga o‘n besh tup yosh ko‘chat ekib parvarishlashga ahd qilishdi', 'Boshqa qishloqqa borishdi'],
        correctIndex: 1,
        explanation: 'Bolalar chashma bo‘yiga o‘n besh tup yosh chinor va terak ko‘chatlarini ekishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Oqsoqol bolalarni chashma bo‘yidagi azim chinor ostiga chorladi', emoji: '🌳' },
      { id: 2, order: 2, text: 'Uch yuz yil avval chinor ekkan dehqon bobo haqida so‘zlab berdi', emoji: '👴' },
      { id: 3, order: 3, text: 'Chingiz kelajak avlod uchun ko‘chat ekish taklifini berdi', emoji: '💬' },
      { id: 4, order: 4, text: 'Bolalar o‘n besh tup yangi ko‘chat ekib sug‘orishga ahd qilishdi', emoji: '🌱' },
    ],
    speakingPrompt: '«Chashma», «chinor», «Chingiz» va «ko‘chat» so‘zlarida CH tovushini aniq talaffuz qilib, daraxt ekishning ahamiyati haqida gapirib bering.',
    moral: 'Bugun ekilgan bitta nihol yillar o‘tib minglab insonlarga soya va hayot baxsh etadi.',
  },
  {
    id: 'story-20',
    title: 'Shohsupaga yetaklagan sabr',
    targetSound: 'SH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '♟️',
    summary: 'Shahzod maktab shaxmat musobaqasida ilk mag‘lubiyatdan tushkunlikka tushmay, tinimsiz mashq qilib g‘alabaga erishadi.',
    text: `Shahzod 4-sinfda o‘qirdi va shaxmat o‘yiniga juda qiziqardi. Kuzgi maktab musobaqasida u ilk bor qatnashdi, biroq shoshqaloqlik qilib birinchi bosqichdayoq yutqazib qo‘ydi.

Shahzod biroz ranjidi, ammo murabbiyi unga shunday maslahat berdi: «Shaxmatda g‘alaba shoshilish bilan emas, balki har bir yurishni puxta o‘ylab, xatolardan saboq olish bilan keladi».

O‘sha kundan boshlab Shahzod har oqshom shaxmat masalalarini yechdi, avvalgi partiyalaridagi xatolarini tahlil qildi va singlisi Shahnoza bilan mashq o‘tkazdi.

Bahorgi shahar chempionatida Shahzod xotirjam va oqilona o‘ynab, barcha raqiblarini yengdi va faxrli shohsupaga ko‘tarildi. U tushundiki, haqiqiy g‘alaba — o‘z shoshqaloqligini yenga olishdir.`,
    targetWords: ['Shahzod', 'shaxmat', 'shoshqaloqlik', 'bosqich', 'yurish', 'oqshom', 'Shahnoza', 'shahar', 'shohsupa'],
    vocabulary: [
      { word: 'Shohsupa', meaning: 'Musobaqa g‘oliblari taqdirlanadigan faxriy balandlik', soundHighlight: 'Boshida SH' },
      { word: 'Shoshqaloqlik', meaning: 'O‘ylamasdan tez qaror qabul qilish odati', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Tahlil qilish', meaning: 'Xato va yutuqlarni sinchiklab tekshirib chiqish', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Partiya', meaning: 'Shaxmat yoki shashkada bir marta o‘ynalgan to‘liq o‘yin', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shahzod kuzgi musobaqada nima sababdan yutqazib qo‘ydi?',
        options: ['Kechikib kelgani uchun', 'Shoshqaloqlik qilgani uchun', 'Qoidalarni bilmagani uchun'],
        correctIndex: 1,
        explanation: 'Shahzod shoshqaloqlik qilib birinchi bosqichdayoq yutqazib qo‘ydi.',
      },
      {
        id: 2,
        question: 'Mag‘lubiyatdan keyin Shahzod qanday yo‘l tutdi?',
        options: ['Shaxmatni tashlab ketdi', 'Har oqshom masalalar yechdi, xatolarini tahlil qildi va mashq qildi', 'Boshqa sport turiga o‘tdi'],
        correctIndex: 1,
        explanation: 'Shahzod har oqshom shaxmat masalalari yechib, xatolarini tahlil qildi va singlisi bilan mashq qildi.',
      },
      {
        id: 3,
        question: 'Bahorgi shahar chempionatida Shahzod qanday natijaga erishdi?',
        options: ['Xotirjam o‘ynab g‘alaba qozondi va shohsupaga ko‘tarildi', 'Yana shoshilib yutqazdi', 'Qatnashmadi'],
        correctIndex: 0,
        explanation: 'Shahzod xotirjam va oqilona o‘ynab, barcha raqiblarini yengdi va faxrli shohsupaga ko‘tarildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shahzod kuzgi shaxmat musobaqasida shoshilib yutqazib qo‘ydi', emoji: '♟️' },
      { id: 2, order: 2, text: 'Murabbiyi unga xatolardan saboq olishni maslahat berdi', emoji: '🧭' },
      { id: 3, order: 3, text: 'Shahzod har oqshom masalalar yechib, qunt bilan mashq qildi', emoji: '📖' },
      { id: 4, order: 4, text: 'Bahorgi chempionatda g‘olib bo‘lib faxrli shohsupaga chiqdi', emoji: '🏆' },
    ],
    speakingPrompt: '«Shahzod», «shaxmat», «shoshqaloqlik», «shahar» va «shohsupa» so‘zlarini aniq talaffuz qilib, sabr va mehnat haqida 3–4 ta gap ayting.',
    moral: 'Mag‘lubiyatdan to‘g‘ri xulosa chiqargan va sabr bilan mashq qilgan inson albatta g‘alabaga erishadi.',
  },
];

const ALL_UNSORTED_STORIES: Story[] = [
  ...BASE_STORIES,
  ...GRADE_1_EXTRA_STORIES,
  ...GRADE_2_EXTRA_STORIES,
  ...GRADE_3_EXTRA_STORIES,
  ...GRADE_4_EXTRA_STORIES,
];

export const STORIES_DATA: Story[] = [...ALL_UNSORTED_STORIES].sort((a, b) => {
  const gradeDiff = GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade);
  if (gradeDiff !== 0) return gradeDiff;

  const soundDiff = SOUND_ORDER.indexOf(a.targetSound) - SOUND_ORDER.indexOf(b.targetSound);
  if (soundDiff !== 0) return soundDiff;

  const aIsBase = a.id.startsWith('story-') ? 0 : 1;
  const bIsBase = b.id.startsWith('story-') ? 0 : 1;
  if (aIsBase !== bIsBase) return aIsBase - bIsBase;

  return a.id.localeCompare(b.id);
});


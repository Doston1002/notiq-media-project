import { Story } from '../../types';

/**
 * 4-sinf uchun qo‘shimcha 23 ta interaktiv hikoya.
 * Mavjud 5 ta 4-sinf hikoyasi (R, Q, S, CH, SH) bilan birga har bir tovushda 4 tadan = 28 ta hikoya bo‘ladi.
 */
export const GRADE_4_EXTRA_STORIES: Story[] = [
  // ===================== 4-SINF: R TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g4-r-2',
    title: 'Karvon yo‘li va qadimiy karvonsaroy',
    targetSound: 'R',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🐪',
    summary: 'Rustamjon tarix muzeyida Buyuk Ipak yo‘li xaritasini o‘rganib, qadimiy karvonsaroylarning ahamiyatini tushunadi.',
    text: `4-sinf o‘quvchilari o‘lkashunoslik muzeyiga borishdi. Rustamjon zal markazidagi ulkan Buyuk Ipak yo‘li xaritasini diqqat bilan ko‘zdan kechirdi.

Muzey xodimi qadimda savdogarlar tuyalar karvonida ipak, qog‘oz, ziravor va sopol buyumlar olib uzoq mamlakatlarga safar qilganini so‘zlab berdi. Yo‘l bo‘ylab har bir kunlik masofada karvonsaroylar barpo etilgan ekan.

«Karvonsaroylar shunchaki dam olish joyi emas, balki turli xalqlar o‘rtasida ilm, madaniyat va tajriba almashiladigan maskan bo‘lgan», dedi xodim.

Rustamjon o‘z yurtining qadimiy chorraha bo‘lganidan g‘ururlanib, Ipak yo‘li shaharlari haqida kichik ma’ruza tayyorladi.`,
    targetWords: ['Rustamjon', 'karvon', 'karvonsaroy', 'xarita', 'ziravor', 'chorraha', 'barpo', 'ma’ruza'],
    vocabulary: [
      { word: 'Karvonsaroy', meaning: 'Qadimda savdo karvonlari tunab dam oladigan mustahkam mehmonxona', soundHighlight: 'O‘rtasida R' },
      { word: 'Ziravor', meaning: 'Taomlarga xushbo‘y ta’m beruvchi quritilgan o‘simliklar', soundHighlight: 'O‘rtasida va oxirida R' },
      { word: 'Chorraha', meaning: 'Ko‘plab savdo va madaniyat yo‘llari kesishgan muhim markaz', soundHighlight: 'O‘rtasida R' },
      { word: 'Ma’ruza', meaning: 'Biror mavzu bo‘yicha tayyorlangan tartibli chiqish', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qadimda Buyuk Ipak yo‘lida har bir kunlik masofada nimalar qurilgan?',
        options: ['Karvonsaroylar', 'Teatrlar', 'Aeroportlar'],
        correctIndex: 0,
        explanation: 'Savdogarlar dam olishi va mollarini saqlashi uchun yo‘l bo‘ylab karvonsaroylar barpo etilgan.',
      },
      {
        id: 2,
        question: 'Karvonsaroylar dam olishdan tashqari yana qanday vazifani bajargan?',
        options: ['Turli xalqlar o‘rtasida ilm, madaniyat va tajriba almashish maskani bo‘lgan', 'Faqat ombor bo‘lgan', 'Hech qanday vazifa bajarmagan'],
        correctIndex: 0,
        explanation: 'Karvonsaroylarda turli yurtlardan kelgan kishilar bilim va tajriba almashishgan.',
      },
      {
        id: 3,
        question: 'Muzeyga tashrifdan so‘ng Rustamjon nima tayyorladi?',
        options: ['Ipak yo‘li shaharlari haqida kichik ma’ruza', 'Katta xarita', 'Yog‘och sandiq'],
        correctIndex: 0,
        explanation: 'Rustamjon olgan bilimlarini umumlashtirib, sinf uchun kichik ma’ruza tayyorladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '4-sinf o‘quvchilari o‘lkashunoslik muzeyiga borishdi', emoji: '🏛️' },
      { id: 2, order: 2, text: 'Rustamjon Buyuk Ipak yo‘li xaritasini diqqat bilan o‘rgandi', emoji: '🗺️' },
      { id: 3, order: 3, text: 'Xodim karvonsaroylarning madaniy ahamiyatini tushuntirdi', emoji: '🐪' },
      { id: 4, order: 4, text: 'Rustamjon Ipak yo‘li shaharlari haqida ma’ruza tayyorladi', emoji: '📝' },
    ],
    speakingPrompt: '«Rustamjon», «karvonsaroy», «xarita», «ziravor» va «chorraha» so‘zlarida R tovushini aniq talaffuz qiling.',
    moral: 'Vatanimiz tarixini chuqur o‘rganish ajdodlar merosiga hurmat va faxr uyg‘otadi.',
  },
  {
    id: 'g4-r-3',
    title: 'Mirzo va elektron robotcha',
    targetSound: 'R',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '⚙️',
    summary: 'Mirzo robototexnika to‘garagida yorug‘lik sensorli kichik robotcha dasturlab, xatolarni sabr bilan tuzatadi.',
    text: `4-sinf o‘quvchisi Mirzo maktabdagi robototexnika to‘garagiga qiziqib qatnaydi. Bu oyning loyihasi — qora chiziq bo‘ylab adashmay harakatlanadigan kichik robotcha yaratish edi.

Mirzo g‘ildiraklar, motorcha va yorug‘lik datchigini birlashtirdi. Birinchi sinovda robotcha burilish joyida yo‘ldan chiqib ketdi. Mirzo asabiylashmay, dasturdagi burilish tezligini kamaytirdi va datchik o‘rnini to‘g‘riladi.

Uchinchi urinishda robotcha butun doira bo‘ylab ravon va aniq harakatlandi!

Ustoz Mirzoning sabrli tahlilini maqtab dedi: «Haqiqiy dasturchi birinchi xatoda to‘xtamaydi, balki sababini topib yechim yaratadi».`,
    targetWords: ['Mirzo', 'robototexnika', 'motorcha', 'dastur', 'burilish', 'harakat', 'ravon', 'dasturchi'],
    vocabulary: [
      { word: 'Dastur', meaning: 'Robot yoki kompyuterga beriladigan aniq buyruqlar ketma-ketligi', soundHighlight: 'Oxirida R' },
      { word: 'Datchik', meaning: 'Yorug‘lik, rang yoki to‘siqni sezadigan elektron qism', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Burilish', meaning: 'Yo‘nalishni o‘zgartirish nuqtasi', soundHighlight: 'O‘rtasida R' },
      { word: 'Tahlil', meaning: 'Xatoning sababini chuqur o‘rganib chiqish', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Mirzoning to‘garakdagi loyihasi qanday vazifani bajarishi kerak edi?',
        options: ['Qora chiziq bo‘ylab adashmay harakatlanadigan robotcha yaratish', 'Uchadigan samolyot yasash', 'Soat tuzatish'],
        correctIndex: 0,
        explanation: 'Loyiha maqsadi qora chiziq bo‘ylab aniq yuradigan kichik robotcha dasturlash edi.',
      },
      {
        id: 2,
        question: 'Birinchi sinovda xato chiqqanda Mirzo qanday yo‘l tutdi?',
        options: ['Burilish tezligini kamaytirdi va datchik o‘rnini to‘g‘riladi', 'Loyihani tashlab qo‘ydi', 'Motorchani olib tashladi'],
        correctIndex: 0,
        explanation: 'Mirzo xato sababini tahlil qilib, dastur tezligini va datchik joylashuvini sozladi.',
      },
      {
        id: 3,
        question: 'Ustoz haqiqiy dasturchi haqida nima dedi?',
        options: ['Birinchi xatoda to‘xtamaydi, balki sababini topib yechim yaratadi', 'Hech qachon xato qilmaydi', 'Faqat tez yozadi'],
        correctIndex: 0,
        explanation: 'Ustoz xatolarni tahlil qilib yechim topish haqiqiy dasturchilik fazilati ekanini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Mirzo robotcha uchun motorcha va datchikni yig‘di', emoji: '⚙️' },
      { id: 2, order: 2, text: 'Birinchi sinovda robotcha burilishda yo‘ldan chiqib ketdi', emoji: '🔄' },
      { id: 3, order: 3, text: 'Dastur tezligini sozlab, datchik o‘rnini to‘g‘riladi', emoji: '💻' },
      { id: 4, order: 4, text: 'Uchinchi urinishda robotcha chiziq bo‘ylab ravon yurdi', emoji: '🤖' },
    ],
    speakingPrompt: '«Mirzo», «robototexnika», «dastur», «burilish» va «ravon» so‘zlarida R tovushini aniq ayting.',
    moral: 'Zamonaviy texnologiyalarni o‘rganishda sabr, mantiqiy fikrlash va xatolardan qo‘rqmaslik muhimdir.',
  },
  {
    id: 'g4-r-4',
    title: 'Mehrli maktub va barakali kuz',
    targetSound: 'R',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '✉️',
    summary: 'Farruxjon boshqa shaharda yashaydigan buvisiga chiroyli xat yozib, qo‘lda yozilgan maktubning iliqligini his qiladi.',
    text: `Bugun hamma telefon orqali tez xabar yozadi, lekin Farruxjon buvisining tug‘ilgan kuniga o‘z qo‘li bilan qog‘oz maktub yozishga qaror qildi.

U chiroyli qog‘oz olib, maktabdagi yutuqlari, bahorgi bog‘dagi gullar va oilaviy yangiliklar haqida samimiy satrlar bitdi. Xat chetiga o‘zi chizgan qizil atirgul rasmini ham qo‘shdi.

Konvert ustiga manzilni aniq yozib, otasi bilan pochta bo‘limidan jo‘natdi. Bir haftadan so‘ng buvisi qo‘ng‘iroq qilib quvonchini yashira olmadi: «Bolajonim, maktubingni uch marta qayta o‘qidim, uni eng qadrli xotira sifatida saqlab qo‘ydim!»

Farruxjon o‘z qo‘li bilan yozilgan samimiy so‘zlarning harorati hech qachon so‘nmasligini tushundi.`,
    targetWords: ['Farruxjon', 'qaror', 'satrlar', 'atirgul', 'harorat', 'qadrli', 'barakali', 'xotira'],
    vocabulary: [
      { word: 'Satr', meaning: 'Qog‘ozga yozilgan bitta chiziq matn', soundHighlight: 'Oxirida R' },
      { word: 'Harorat', meaning: 'Mehr-muhabbatdan keladigan qalb iliqligi', soundHighlight: 'O‘rtasida R' },
      { word: 'Konvert', meaning: 'Maktub solib pochta orqali yuboriladigan qog‘oz jild', soundHighlight: 'O‘rtasida R' },
      { word: 'Xotira', meaning: 'Uzoq vaqt qalbda saqlanib qoladigan go‘zal voqea', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Farruxjon buvisining tug‘ilgan kuniga nima tayyorlashga qaror qildi?',
        options: ['O‘z qo‘li bilan yozilgan samimiy qog‘oz maktub', 'Faqat qisqa telefon xabari', 'Soat'],
        correctIndex: 0,
        explanation: 'Farruxjon buvisini quvontirish uchun o‘z qo‘li bilan qog‘oz maktub yozdi.',
      },
      {
        id: 2,
        question: 'Farruxjon maktub chetiga qanday rasm chizib qo‘shdi?',
        options: ['Qizil atirgul rasmini', 'Avtomobil rasmini', 'Qorbola rasmini'],
        correctIndex: 0,
        explanation: 'U samimiy satrlar yoniga o‘zi chizgan qizil atirgul rasmini qo‘shdi.',
      },
      {
        id: 3,
        question: 'Buvisi maktubni olgach qanday munosabat bildirdi?',
        options: ['Uch marta qayta o‘qib, eng qadrli xotira sifatida saqlab qo‘ydi', 'Unutib qo‘ydi', 'Javob bermadi'],
        correctIndex: 0,
        explanation: 'Buvisi juda quvonib, maktubni uch marta o‘qiganini va xotira sifatida saqlashini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Farruxjon buvisiga qo‘lda maktub yozishga qaror qildi', emoji: '✍️' },
      { id: 2, order: 2, text: 'Samimiy satrlar yozib, chetiga atirgul rasmini chizdi', emoji: '🌹' },
      { id: 3, order: 3, text: 'Konvertga manzil yozib pochta orqali jo‘natdi', emoji: '✉️' },
      { id: 4, order: 4, text: 'Buvisi qo‘ng‘iroq qilib quvonchini va mehrini bildirdi', emoji: '💛' },
    ],
    speakingPrompt: '«Farruxjon», «satrlar», «atirgul», «harorat» va «xotira» so‘zlarida R tovushini aniq ayting.',
    moral: 'Yaqinlarimizga ajratilgan ozgina vaqt va samimiy e’tibor ularga ulkan quvonch bag‘ishlaydi.',
  },

  // ===================== 4-SINF: L TOVUSHI (4 ta) =====================
  {
    id: 'g4-l-1',
    title: 'Alisher Navoiy bog‘idagi suhbat',
    targetSound: 'L',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '📜',
    summary: '4-sinf o‘quvchisi Alisher bobosi bilan adiblar xiyobonida sayr qilib, Alisher Navoiyning ilm va til haqidagi hikmatini o‘rganadi.',
    text: `Fevral oyida Alisher bobosi bilan poytaxtdagi go‘zal Adiblar xiyoboniga bordi. Xiyobon markazida buyuk shoir va mutafakkir Alisher Navoiy haykali viqor bilan qad rostlab turardi.

Bobosi nevarasiga bobokalonimizning mashhur hikmatini eslatdi: «Tilga e’tiborsiz — elga e’tiborsiz». Alisher bu qisqa jumlaning chuqur ma’nosi haqida o‘ylanib qoldi.

Bobosi tushuntirdi: «Ona tilimizni toza, chiroyli va to‘g‘ri talaffuz qilib so‘zlash — xalqimizga, tariximizga va o‘zimizga bo‘lgan hurmatdir».

O‘sha kundan boshlab Alisher badiiy kitoblarni ko‘proq o‘qishga, nutqida go‘zal o‘zbek maqol va iboralarini qo‘llashga odatlandi.`,
    targetWords: ['Alisher', 'tilga', 'elga', 'talaffuz', 'xalqimiz', 'haykali', 'chiroyli', 'go‘zal'],
    vocabulary: [
      { word: 'Mutafakkir', meaning: 'Chuqur falsafiy fikrlar va asarlar yaratgan buyuk alloma', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Talaffuz', meaning: 'So‘z va tovushlarni to‘g‘ri va aniq aytish', soundHighlight: 'O‘rtasida L' },
      { word: 'Xiyobon', meaning: 'Daraxtlar va haykallar bilan bezatilgan ko‘rkam sayr bog‘i', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Hikmat', meaning: 'Chuqur ma’noli, ibratli donishmandona so‘z', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bobosi Alisherga Alisher Navoiyning qaysi hikmatini eslatdi?',
        options: ['«Tilga e’tiborsiz — elga e’tiborsiz»', '«Suv — hayot manbai»', '«Sog‘ tanda — sog‘lom aql»'],
        correctIndex: 0,
        explanation: 'Bobosi Alisher Navoiyning «Tilga e’tiborsiz — elga e’tiborsiz» degan hikmatini eslatdi.',
      },
      {
        id: 2,
        question: 'Bobosi ona tilini to‘g‘ri va chiroyli so‘zlashni nimaga tenglashtirdi?',
        options: ['Xalqimizga, tariximizga va o‘zimizga bo‘lgan hurmatga', 'Oddiy qoidaga', 'Faqat dars vazifasiga'],
        correctIndex: 0,
        explanation: 'Ona tiliga e’tibor — xalq va tarixga bo‘lgan yuksak hurmat belgisidir.',
      },
      {
        id: 3,
        question: 'Bu suhbatdan keyin Alisher qanday yaxshi odatni boshladi?',
        options: ['Badiiy kitoblarni ko‘proq o‘qish va nutqida maqollar qo‘llashga', 'Kamroq gapirishga', 'Faqat rasmlar ko‘rishga'],
        correctIndex: 0,
        explanation: 'Alisher ona tilini boyitish uchun badiiy kitoblar o‘qishga odatlandi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Alisher bobosi bilan Adiblar xiyoboniga sayrga bordi', emoji: '🌳' },
      { id: 2, order: 2, text: 'Buyuk shoir Alisher Navoiy haykali yonida to‘xtashdi', emoji: '📜' },
      { id: 3, order: 3, text: 'Bobosi ona tilini asrash haqidagi hikmatni tushuntirdi', emoji: '👴' },
      { id: 4, order: 4, text: 'Alisher badiiy kitoblar o‘qib nutqini boyitishga kirishdi', emoji: '📚' },
    ],
    speakingPrompt: '«Alisher», «tilga», «elga», «talaffuz» va «go‘zal» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Ona tilini sevish va ravon so‘zlash har bir bilimli o‘quvchining sharafidir.',
  },
  {
    id: 'g4-l-2',
    title: 'Laboratoriyadagi kristall tajribasi',
    targetSound: 'L',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '💎',
    summary: 'Layloxon maktab tabiat to‘garagida oddiy osh tuzidan tiniq kristall o‘stirish tajribasini bir hafta kuzatadi.',
    text: `4-sinfning tabiat to‘garagida Layloxon qiziqarli ilmiy tajriba o‘tkazdi: oddiy osh tuzidan yaltiroq kristall o‘stirish!

Ustoz yordamida u shisha idishga iliq suv quydi va tuz erimay qolguncha aralashtirdi. Keyin qalamga bog‘langan kichik ipni suyuqlik ichiga tushirib, idishni sokin tokchaga qo‘ydi.

Layloxon har kuni daftarchasiga o‘zgarishlarni qayd etib bordi. Beshinchi kunga kelib ip atrofida olmosdek yaltirab turgan kub shaklidagi tiniq tuz kristallari hosil bo‘ldi!

Bu tajriba Layloxonga tabiatda toshlar va minerallar qanday shakllanishini tushunishga yordam berdi.`,
    targetWords: ['Layloxon', 'laboratoriya', 'kristall', 'iliq', 'aralashtirdi', 'yaltiroq', 'minerallar', 'olmosdek'],
    vocabulary: [
      { word: 'Kristall', meaning: 'To‘g‘ri geometrik qirralarga ega tiniq qattiq modda', soundHighlight: 'Oxirida L' },
      { word: 'Laboratoriya', meaning: 'Ilmiy tajribalar o‘tkaziladigan maxsus xona', soundHighlight: 'Boshida L' },
      { word: 'Mineral', meaning: 'Yer qa’rida tabiiy ravishda hosil bo‘ladigan modda', soundHighlight: 'Oxirida L' },
      { word: 'Qayd etmoq', meaning: 'Kuzatuv natijalarini daftarga aniq yozib bormoq', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Layloxon tabiat to‘garagida nimadan kristall o‘stirdi?',
        options: ['Oddiy osh tuzi va iliq suvdan', 'Qumdan', 'Yog‘ochdan'],
        correctIndex: 0,
        explanation: 'Layloxon iliq suvda to‘yingan tuz eritmasi yordamida kristall o‘stirdi.',
      },
      {
        id: 2,
        question: 'Nechanchi kunga kelib ip atrofida tiniq kristallar hosil bo‘ldi?',
        options: ['Beshinchi kunga kelib', 'Bir daqiqada', 'Ikki oyda'],
        correctIndex: 0,
        explanation: 'Sabr bilan kuzatilgan tajribada beshinchi kuni kub shaklidagi kristallar ko‘rindi.',
      },
      {
        id: 3,
        question: 'Bu tajriba Layloxonga nimani tushunishga yordam berdi?',
        options: ['Tabiatda toshlar va minerallar qanday shakllanishini', 'Ovqat pishirishni', 'Suv muzlashini'],
        correctIndex: 0,
        explanation: 'Tajriba tabiatdagi minerallarning hosil bo‘lish jarayonini yaqqol ko‘rsatib berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Layloxon iliq suvda tuzni eritib eritma tayyorladi', emoji: '🧪' },
      { id: 2, order: 2, text: 'Qalamga bog‘langan ipni shisha idishga tushirdi', emoji: '🧵' },
      { id: 3, order: 3, text: 'Har kuni daftarchasiga o‘zgarishlarni yozib bordi', emoji: '📓' },
      { id: 4, order: 4, text: 'Beshinchi kuni olmosdek tiniq tuz kristallari o‘sdi', emoji: '💎' },
    ],
    speakingPrompt: '«Layloxon», «laboratoriya», «kristall», «iliq» va «minerallar» so‘zlarida L tovushini aniq ayting.',
    moral: 'Ilmiy qiziquvchanlik va sabrli kuzatuv eng oddiy moddada ham mo‘jizani ko‘rishga yordam beradi.',
  },
  {
    id: 'g4-l-3',
    title: 'Loyiha g‘olibi — quyoshli issiqxona',
    targetSound: 'L',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌱',
    summary: 'Dilmurod va Lutfiya maktab ekologiya tanlovi uchun plastik idishlardan kichik qayta ishlangan mini-issiqxona yaratishadi.',
    text: `Maktabda «Yashil kelajak» ekologiya tanlovi e’lon qilindi. 4-sinf o‘quvchilari Dilmurod va Lutfiya plastik idishlarni tashlab yubormasdan foydali ishda qo‘llash g‘oyasini o‘ylab topishdi.

Ular tozalangan shaffof plastik idishlardan deraza tokchasi uchun kichik mini-issiqxona yasashdi. Ichiga unumdor tuproq solib, ko‘k piyoz, rayhon va yalpiz urug‘larini ekishdi.

Shaffof devorlar issiqlikni va namlikni yaxshi ushlab turgani uchun urug‘lar qish kunlarida ham tez unib chiqdi!

Hakamlar hay’ati bolalarning ekologik fikrlashi va amaliy loyihasini birinchi o‘ringa munosib ko‘rdi.`,
    targetWords: ['Dilmurod', 'Lutfiya', 'kelajak', 'loyiha', 'plastik', 'yalpiz', 'issiqlik', 'namlik'],
    vocabulary: [
      { word: 'Ekologiya', meaning: 'Tabiatni va atrof-muhitni asrash haqidagi fan', soundHighlight: 'O‘rtasida L' },
      { word: 'Qayta ishlash', meaning: 'Ishlatilgan buyumlardan foydali yangi narsa yaratish', soundHighlight: 'O‘rtasida L' },
      { word: 'Shaffof', meaning: 'Yorug‘likni o‘zidan bemalol o‘tkazadigan tiniq material', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Yalpiz', meaning: 'Xushbo‘y va shifobaxsh yashil o‘simlik', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Dilmurod va Lutfiya ekologiya tanlovi uchun nima yasashdi?',
        options: ['Shaffof plastik idishlardan mini-issiqxona', 'Katta quti', 'Qog‘oz daraxt'],
        correctIndex: 0,
        explanation: 'Ular ishlatilgan plastik idishlarni qayta ishlab mini-issiqxona yaratishdi.',
      },
      {
        id: 2,
        question: 'Ular mini-issiqxona ichiga qaysi o‘simliklarni ekishdi?',
        options: ['Ko‘k piyoz, rayhon va yalpiz urug‘larini', 'Faqat bug‘doy', 'Atirgul'],
        correctIndex: 0,
        explanation: 'Bolalar foydali ko‘katlar — ko‘k piyoz, rayhon va yalpiz ekishdi.',
      },
      {
        id: 3,
        question: 'Nima uchun urug‘lar qishda ham tez unib chiqdi?',
        options: ['Shaffof devorlar issiqlik va namlikni yaxshi saqlagani uchun', 'Ko‘p suv quyilgani uchun', 'Chiroq yoqilgani uchun'],
        correctIndex: 0,
        explanation: 'Mini-issiqxona ichida qulay issiqlik va namlik saqlanib turdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktabda «Yashil kelajak» ekologiya tanlovi e’lon qilindi', emoji: '🌍' },
      { id: 2, order: 2, text: 'Dilmurod va Lutfiya plastik idishlardan mini-issiqxona yasadi', emoji: '♻️' },
      { id: 3, order: 3, text: 'Ichiga rayhon va yalpiz ekib unib chiqishini kuzatishdi', emoji: '🌱' },
      { id: 4, order: 4, text: 'Foydali ekologik loyiha tanlovda birinchi o‘rinni oldi', emoji: '🥇' },
    ],
    speakingPrompt: '«Dilmurod», «Lutfiya», «ekologiya», «loyiha» va «yalpiz» so‘zlarida L tovushini aniq ayting.',
    moral: 'Chiqindilarni qayta foydalanish va tabiatga g‘amxo‘rlik kelajak avlod qo‘lidadir.',
  },
  {
    id: 'g4-l-4',
    title: 'Luqmoni Hakimning oltin maslahati',
    targetSound: 'L',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '📖',
    summary: 'Bilolbek adabiyot darsida donishmand Luqmoni Hakim haqidagi ibratli rivoyatni o‘qib, til va dil birligini tushunadi.',
    text: `Adabiyot to‘garagida ustoz bolalarga qadimgi donishmand Luqmoni Hakim haqida mashhur rivoyatni so‘zlab berdi.

Bir kuni podshoh Luqmoni Hakimdan inson tanasidagi eng yaxshi va eng yomon a’zoni topib kelishni so‘rabdi. Donishmand har ikki safar ham «til» va «yurak»ni ko‘rsatibdi.

Podshoh hayron bo‘lganda Luqmoni Hakim shunday javob beribdi: «Agar qalb pok va til rostgo‘y bo‘lsa, ulardan yaxshi narsa yo‘q. Agar dil g‘arazli va til yolg‘onchi bo‘lsa, ulardan yomon narsa yo‘q».

4-sinf o‘quvchisi Bilolbek bu rivoyatni kundaligiga yozib qo‘ydi: rostgo‘ylik va ezgu niyat insonni ulug‘laydi.`,
    targetWords: ['Luqmoni', 'Bilolbek', 'oltin', 'til', 'dil', 'ulug‘laydi', 'halol', 'yolg‘onchi'],
    vocabulary: [
      { word: 'Donishmand', meaning: 'Chuqur aql-zakovat va hayotiy tajribaga ega inson', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Rostgo‘y', meaning: 'Har doim faqat haqiqatni gapiradigan halol kishi', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Dil', meaning: 'Insonning qalbi, ichki dunyosi', soundHighlight: 'Oxirida L' },
      { word: 'Ulug‘lamoq', meaning: 'Hurmat va qadrini yuksakka ko‘tarmoq', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Podshoh Luqmoni Hakimdan nimani ko‘rsatishni so‘radi?',
        options: ['Eng yaxshi va eng yomon a’zolarni', 'Eng qimmat toshni', 'Eng katta kitobni'],
        correctIndex: 0,
        explanation: 'Podshoh donishmanddan eng yaxshi va eng yomon a’zolarni ko‘rsatishni so‘radi.',
      },
      {
        id: 2,
        question: 'Luqmoni Hakim ikkala savolga ham qaysi a’zolarni ko‘rsatdi?',
        options: ['Til va yurakni', 'Qo‘l va oyoqni', 'Ko‘z va quloqni'],
        correctIndex: 0,
        explanation: 'Donishmand insonning qalbi va tili uning yaxshiligi yoki yomonligini belgilashini ko‘rsatdi.',
      },
      {
        id: 3,
        question: 'Rivoyatning asosiy xulosasi nimadan iborat?',
        options: ['Pok qalb va rostgo‘y til insonni ulug‘laydi', 'Ko‘p gapirish yaxshi', 'Sir saqlash kerak'],
        correctIndex: 0,
        explanation: 'Rostgo‘ylik, yaxshi niyat va halollik inson qadrini yuksaltiradi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Adabiyot to‘garagida ustoz Luqmoni Hakim rivoyatini boshladi', emoji: '📖' },
      { id: 2, order: 2, text: 'Podshoh eng yaxshi va eng yomon a’zoni topishni so‘radi', emoji: '👑' },
      { id: 3, order: 3, text: 'Donishmand til va dilning qudratini tushuntirib berdi', emoji: '💬' },
      { id: 4, order: 4, text: 'Bilolbek bu hikmatni o‘z kundaligiga yozib qo‘ydi', emoji: '✍️' },
    ],
    speakingPrompt: '«Luqmoni», «Bilolbek», «oltin», «dil» va «ulug‘laydi» so‘zlarida L tovushini aniq ayting.',
    moral: 'Pok qalb, halol niyat va rostgo‘y so‘z insonning eng buyuk bezagidir.',
  },

  // ===================== 4-SINF: SH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g4-sh-2',
    title: 'Shoshma, o‘ylab ish qil!',
    targetSound: 'SH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🧭',
    summary: 'Shokirjon matematika olimpiadasida shoshqaloqlik qilmasdan topshiriq shartini oxirigacha o‘qish qanchalik muhimligini anglaydi.',
    text: `Maktab matematika olimpiadasida 4-sinf o‘quvchilari beshta murakkab masalani yechishlari kerak edi. Shokirjon odatda juda tez hisoblar, lekin ba’zan shartni oxirigacha o‘qimasdi.

Birinchi masalani u ikki daqiqada yechib bo‘ldi. Biroq javobni ko‘chirishdan oldin ustozining o‘gitini esladi: «Har bir masalaning shartini ikki marta tekshir!»

Shokirjon shartni qaytadan diqqat bilan o‘qidi va muhim detalni payqadi: masalada jami kunlar emas, faqat dam olish kunlari so‘ralgan ekan! U darhol hisobni to‘g‘riladi.

Natijalar e’lon qilinganda Shokirjon eng yuqori ball to‘plab, maktab sharafini tuman bosqichida himoya qilish huquqini qo‘lga kiritdi.`,
    targetWords: ['Shokirjon', 'beshta', 'shoshqaloqlik', 'shart', 'tekshir', 'sharaf', 'bosqich'],
    vocabulary: [
      { word: 'Olimpiada', meaning: 'O‘quvchilarning fan bo‘yicha bilimlarini sinovchi musobaqa', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Shart', meaning: 'Masalada berilgan ma’lumot va aniq talab', soundHighlight: 'Boshida SH' },
      { word: 'Bosqich', meaning: 'Musobaqaning ketma-ket keluvchi darajasi', soundHighlight: 'O‘rtasida SH' },
      { word: 'Sharaf', meaning: 'Yutuq orqali qozoniladigan faxr va hurmat', soundHighlight: 'Boshida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shokirjon avvallari qanday kichik kamchilikka yo‘l qo‘yardi?',
        options: ['Shoshilib masala shartini oxirigacha o‘qimasdi', 'Hisoblashni bilmasdi', 'Darsga kechikardi'],
        correctIndex: 0,
        explanation: 'Shokirjon tez hisoblar, lekin shoshqaloqlik qilib shartni to‘liq o‘qimasdi.',
      },
      {
        id: 2,
        question: 'Shartni qayta o‘qigach Shokirjon qanday xatoni oldini oldi?',
        options: ['Masalada jami kunlar emas, faqat dam olish kunlari so‘ralganini payqadi', 'Qalamini topdi', 'Vaqt tugaganini bildi'],
        correctIndex: 0,
        explanation: 'Diqqat bilan qayta o‘qish tufayli u savol talabini aniq tushunib hisobni to‘g‘riladi.',
      },
      {
        id: 3,
        question: 'Natijada Shokirjon qanday muvaffaqiyatga erishdi?',
        options: ['Eng yuqori ball olib tuman bosqichiga yo‘llanma oldi', 'Masalani tugata olmadi', 'Oxirgi o‘rinni oldi'],
        correctIndex: 0,
        explanation: 'Ehtiyotkorlik va bilim tufayli Shokirjon eng yuqori ball bilan g‘olib bo‘ldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '4-sinflar o‘rtasida matematika olimpiadasi boshlandi', emoji: '📝' },
      { id: 2, order: 2, text: 'Shokirjon ustozining o‘gitini eslab shartni qayta o‘qidi', emoji: '🔍' },
      { id: 3, order: 3, text: 'Muhim detalni payqab javobini to‘g‘rilab yozdi', emoji: '✅' },
      { id: 4, order: 4, text: 'Eng yuqori ball olib tuman bosqichiga yo‘llanma qo‘lga kiritdi', emoji: '🏆' },
    ],
    speakingPrompt: '«Shokirjon», «shoshqaloqlik», «shart», «bosqich» va «sharaf» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Tezlikdan ko‘ra diqqat va aniqlik muhimroq: har bir topshiriqni oxirigacha sinchiklab o‘qish kerak.',
  },
  {
    id: 'g4-sh-3',
    title: 'Shifobaxsh giyohlar bog‘i',
    targetSound: 'SH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌿',
    summary: 'Shahlo bobosining shifobaxsh o‘tlar bog‘chasida moychechak, rayhon va na’matakning foydali xususiyatlarini o‘rganadi.',
    text: `Shahloning bobosi — tabiat giyohlarini yaxshi biladigan tajribali bog‘bon. Uning hovlisida kichkina shifobaxsh o‘simliklar maydonchasi bor.

Yoz kuni Shahlo bobosiga quritilgan moychechak gullari va yalpiz barglarini qog‘oz xaltachalarga joylashda yordam berdi. Bobosi har bir o‘simlik haqida tushuntirdi: «Moychechak shamollashda foydali, yalpiz kishini tinchlantiradi, na’matak esa darmondoriga boy».

Shahlo eshitgan ma’lumotlarini jadval qilib yozdi va har bir xaltacha ustiga o‘simlik nomi hamda foydasini chiroyli yorliq qilib yopishtirdi.

Kuzda sinfda «Sog‘lom hayot» ko‘rgazmasida Shahloning giyohlar albomi barchada katta qiziqish uyg‘otdi.`,
    targetWords: ['Shahlo', 'shifobaxsh', 'shamollash', 'tinchlantiradi', 'yaxshi', 'qiziqish', 'boshladi'],
    vocabulary: [
      { word: 'Shifobaxsh', meaning: 'Inson sog‘lig‘iga foyda keltiradigan, davolovchi', soundHighlight: 'Boshida va oxirida SH' },
      { word: 'Giyoh', meaning: 'Tabiiy foydali o‘t-o‘simlik', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Moychechak', meaning: 'Oq yaproqli, sariq o‘rtali foydali dorivor gul', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Darmondori', meaning: 'Tanani kuchli va sog‘lom qiluvchi vitaminlar', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shahloning bobosi moychechak va yalpiz haqida nima dedi?',
        options: ['Moychechak shamollashda foydali, yalpiz esa tinchlantiradi', 'Ularni faqat bezak uchun ekishadi', 'Ular qishda o‘sadi'],
        correctIndex: 0,
        explanation: 'Bobosi moychechak shamollashda, yalpiz esa tinchlantirishda foydali ekanini aytdi.',
      },
      {
        id: 2,
        question: 'Shahlo qog‘oz xaltachalarni qanday tartibga soldi?',
        options: ['Ustiga o‘simlik nomi va foydasi yozilgan chiroyli yorliqlar yopishtirdi', 'Barchasini aralashtirib qo‘ydi', 'Yorliqsiz qoldirdi'],
        correctIndex: 0,
        explanation: 'Shahlo ma’lumotlarni tartiblab, har bir xaltachaga aniq yorliq yopishtirdi.',
      },
      {
        id: 3,
        question: 'Kuzda Shahlo bu bilimlarni qayerda namoyish etdi?',
        options: ['Sinfdagi «Sog‘lom hayot» ko‘rgazmasida', 'Sport zalida', 'Do‘konda'],
        correctIndex: 0,
        explanation: 'Shahloning shifobaxsh giyohlar albomi «Sog‘lom hayot» ko‘rgazmasida katta qiziqish uyg‘otdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shahlo bobosiga quritilgan giyohlarni joylashda yordam berdi', emoji: '🌿' },
      { id: 2, order: 2, text: 'Moychechak, yalpiz va na’matak foydalarini bilib oldi', emoji: '🌼' },
      { id: 3, order: 3, text: 'Har bir xaltachaga tartibli nom va izoh yorlig‘i yopishtirdi', emoji: '🏷️' },
      { id: 4, order: 4, text: 'Maktab ko‘rgazmasida giyohlar albomini taqdim etdi', emoji: '📘' },
    ],
    speakingPrompt: '«Shahlo», «shifobaxsh», «shamollash» va «qiziqish» so‘zlarida SH tovushini aniq talaffuz qiling.',
    moral: 'Ona tabiatimiz ulkan dorixonadir; uni bilish va ehtiyotkorlik bilan asrash foydalidir.',
  },
  {
    id: 'g4-sh-4',
    title: 'Shaharchadagi yosh sharhlovchi',
    targetSound: 'SH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🏟️',
    summary: 'Sherali maktab futbol o‘yinini jonli sharhlab, aniq talaffuz va hurmatli sport odobini namoyish etadi.',
    text: `Maktab stadionida 4-sinflar o‘rtasida bahorgi futbol uchrashuvi bo‘lib o‘tdi. Sherali jarohat tufayli maydonga tusha olmadi, ammo ustoz unga qiziqarli vazifa topshirdi — o‘yin sharhlovchisi bo‘lish!

Sherali mikrofonni olib, o‘yinni hayajonli va adolatli sharhlay boshladi. U ikkala jamoaning ham chiroyli uzatmalarini, darvozabonning chaqqon harakatini birdek maqtab bordi.

«Ajoyib zarba! Darvozabon to‘pni mahorat bilan ushlab qoldi! Tomoshabinlar olqishlamoqda!» — Sheralining tiniq va ravon nutqi butun stadionga bayramona kayfiyat ulashdi.

Uchrashuv tugagach, har ikki jamoa sardorlari Sheraliga rahmat aytib, uni o‘yinning eng yaxshi sharhlovchisi deb e’tirof etishdi.`,
    targetWords: ['Sherali', 'uchrashuv', 'sharhlovchi', 'tusha', 'olqishlamoqda', 'yaxshi', 'boshladi'],
    vocabulary: [
      { word: 'Sharhlovchi', meaning: 'Sport o‘yini yoki tadbirni tomoshabinlarga jonli tasvirlab beruvchi', soundHighlight: 'Boshida SH' },
      { word: 'Uchrashuv', meaning: 'Ikki sport jamoasi o‘rtasidagi rasmiy o‘yin', soundHighlight: 'O‘rtasida SH' },
      { word: 'Adolatli', meaning: 'Hech kimga yon bosmasdan, xolis baho beradigan', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'E’tirof etmoq', meaning: 'Birovning mahoratini ochiq tan olmoq va qadrlamoq', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sherali maydonga tusha olmagach, ustoz unga qanday vazifa berdi?',
        options: ['O‘yin sharhlovchisi bo‘lishni', 'Koptoklarni yig‘ishni', 'Uyga ketishni'],
        correctIndex: 0,
        explanation: 'Ustoz Sheraliga stadionda futbol uchrashuvini jonli sharhlash vazifasini topshirdi.',
      },
      {
        id: 2,
        question: 'Sherali sharhlovchilik paytida qaysi muhim fazilatni ko‘rsatdi?',
        options: ['Ikkala jamoaning ham yaxshi harakatlarini adolatli va hurmat bilan maqtadi', 'Faqat bitta jamoani maqtadi', 'Juda kam gapirdi'],
        correctIndex: 0,
        explanation: 'Sherali har ikki jamoaga xolis va adolatli munosabatda bo‘lib bayramona muhit yaratdi.',
      },
      {
        id: 3,
        question: 'O‘yin yakunida jamoa sardorlari Sheraliga nima deyishdi?',
        options: ['Rahmat aytib eng yaxshi sharhlovchi deb e’tirof etishdi', 'E’tibor berishmadi', 'Qayta o‘ynashni so‘rashdi'],
        correctIndex: 0,
        explanation: 'Ikkala jamoa sardorlari ham Sheralining ravon va adolatli sharhi uchun minnatdorchilik bildirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktab stadionida 4-sinflar futbol uchrashuvi boshlandi', emoji: '⚽' },
      { id: 2, order: 2, text: 'Sheraliga o‘yinni jonli sharhlash vazifasi topshirildi', emoji: '🎙️' },
      { id: 3, order: 3, text: 'Ikkala jamoaning chiroyli o‘yinini adolatli sharhlab bordi', emoji: '🏟️' },
      { id: 4, order: 4, text: 'Jamoa sardorlari uni eng yaxshi sharhlovchi deb e’tirof etdi', emoji: '👏' },
    ],
    speakingPrompt: '«Sherali», «sharhlovchi», «uchrashuv» va «olqishlamoqda» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Har qanday vaziyatda foydali hissa qo‘shish va barchaga adolatli munosabatda bo‘lish chinakam fazilatdir.',
  },

  // ===================== 4-SINF: S TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g4-s-2',
    title: 'Sahro kemasi va suv qadri',
    targetSound: 'S',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🐪',
    summary: 'Sultonbek geografiya to‘garagida Qizilqum sahrosining o‘simliklari, tuyalarning chidamliligi va suvni tejash haqida taqdimot qiladi.',
    text: `O‘zbekiston tabiatini o‘rganish darsida Sultonbek «Qizilqum sahrosi sirlari» mavzusida taqdimot tayyorladi.

U sinfdoshlariga qiziqarli dalillarni aytib berdi: «Sahroda saksovul daraxtining ildizlari o‘n metrgacha chuqur kirib, yer ostidan suv topadi. Tuya esa uzoq masofalarni suvsiz bosib o‘ta olgani uchun “sahro kemasi” deb ataladi».

Taqdimot so‘ngida Sultonbek muhim savolni o‘rtaga tashladi: «Biz uyimizda suv jo‘mragini ochiq qoldirmaslik orqali qancha toza suvni saqlab qolamiz?»

Sinfdoshlari suvni tejash bo‘yicha beshta oddiy qoidani yozib, maktab oshxonasi va yuvinish xonalariga eslatma sifatida ilib qo‘yishdi.`,
    targetWords: ['Sultonbek', 'sahro', 'sirlari', 'saksovul', 'suv', 'suvsiz', 'saqlab', 'sifatida'],
    vocabulary: [
      { word: 'Saksovul', meaning: 'Sahro qumlarini mustahkamlovchi, chuqur ildizli daraxt', soundHighlight: 'Boshida va o‘rtasida S' },
      { word: 'Sahro', meaning: 'Qumli, issiq va yog‘ingarchilik kam bo‘ladigan keng hudud', soundHighlight: 'Boshida S' },
      { word: 'Tejash', meaning: 'Suv va resurslarni isrof qilmasdan oqilona ishlatish', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Dalil', meaning: 'Fikrni isbotlovchi aniq ilmiy ma’lumot', soundHighlight: 'S tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Nima uchun tuya «sahro kemasi» deb ataladi?',
        options: ['Uzoq masofalarni suvsiz bosib o‘ta olgani uchun', 'Suvda suzgani uchun', 'Juda tez uchgani uchun'],
        correctIndex: 0,
        explanation: 'Tuya jazirama sahroda uzoq masofalarni chidamlilik bilan bosib o‘tgani uchun shunday ataladi.',
      },
      {
        id: 2,
        question: 'Sahroda o‘sadigan saksovul daraxti suvni qanday topadi?',
        options: ['O‘n metrgacha chuqur kiradigan ildizlari orqali yer ostidan', 'Faqat yomg‘irdan', 'Daryodan'],
        correctIndex: 0,
        explanation: 'Saksovulning chuqur ildizlari yer ostidan namlik va suv tortib oladi.',
      },
      {
        id: 3,
        question: 'Taqdimotdan so‘ng sinfdoshlari qanday amaliy ish qilishdi?',
        options: ['Suvni tejash qoidalarini yozib eslatma sifatida ilib qo‘yishdi', 'Faqat rasm chizishdi', 'Tanaffusga chiqishdi'],
        correctIndex: 0,
        explanation: 'Bolalar suvni tejash bo‘yicha beshta eslatma tayyorlab yuvinish xonalariga ilishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sultonbek «Qizilqum sahrosi sirlari» taqdimotini tayyorladi', emoji: '🏜️' },
      { id: 2, order: 2, text: 'Saksovul ildizlari va tuyaning chidamliligi haqida gapirdi', emoji: '🐪' },
      { id: 3, order: 3, text: 'Toza suvni tejashning ahamiyatini muhokama qilishdi', emoji: '💧' },
      { id: 4, order: 4, text: 'Sinfdoshlari suvni tejash bo‘yicha eslatmalar ilib qo‘yishdi', emoji: '📋' },
    ],
    speakingPrompt: '«Sultonbek», «sahro», «saksovul», «suvsiz» va «saqlab» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'Har bir tomchi suv bebaho ne’matdir; uni tejash tabiat va kelajakka g‘amxo‘rlikdir.',
  },
  {
    id: 'g4-s-3',
    title: 'Simfonik konsert va musiqa sehri',
    targetSound: 'S',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🎻',
    summary: 'Saodat ilk bor simfonik orkestr konsertiga borib, o‘nlab sozandalar qanday qilib yagona ohang yaratishini ko‘radi.',
    text: `Musiqa maktabida tahsil olayotgan Saodat onasi bilan ilk bor katta konsert zaliga — simfonik orkestr chiqishiga bordi.

Sahnada skripka, fleyta, nay va zarbli cholg‘ularni chaluvchi o‘nlab sozandalar saf tortib o‘tirishardi. Dirijyor tayoqchasini ko‘tarishi bilan butun zalga sokin va sehrli musiqa taraldi.

Saodat hayrat bilan kuzatdi: har bir cholg‘u alohida ovozga ega, lekin ular dirijyor ishorasiga qarab birlashganda go‘zal asar yaralardi!

Konsertdan keyin Saodat o‘zining sevimli cholg‘usi — rubobda yanada qunt bilan mashq qilib, kelajakda katta sahnalarda ijro etishni orzu qildi.`,
    targetWords: ['Saodat', 'simfonik', 'sahna', 'skripka', 'sozandalar', 'sokin', 'sehrli', 'sevimli'],
    vocabulary: [
      { word: 'Sozanda', meaning: 'Musiqa cholg‘usini mahorat bilan chaluvchi ijrochi', soundHighlight: 'Boshida S' },
      { word: 'Simfonik orkestr', meaning: 'Ko‘plab turli musiqa cholg‘ularidan tashkil topgan katta jamoa', soundHighlight: 'Boshida va o‘rtasida S' },
      { word: 'Dirijyor', meaning: 'Orkestr ijrosini maxsus ishoralar bilan boshqaruvchi rahbar', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Sahna', meaning: 'San’atkorlar tomoshabinlar oldida chiqish qiladigan joy', soundHighlight: 'Boshida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Saodat onasi bilan ilk bor qanday konsertga bordi?',
        options: ['Simfonik orkestr konsertiga', 'Sirk tomoshasiga', 'Teatrga'],
        correctIndex: 0,
        explanation: 'Saodat ilk bor katta zalda simfonik orkestr konsertini tingladi.',
      },
      {
        id: 2,
        question: 'O‘nlab sozandalar qanday qilib yagona go‘zal ohang yaratishdi?',
        options: ['Dirijyor ishorasiga qarab uyg‘unlashib ijro etish orqali', 'Har biri o‘zi xohlagancha chalib', 'Faqat bitta cholg‘u bilan'],
        correctIndex: 0,
        explanation: 'Turli cholg‘ular dirijyor boshqaruvida uyg‘unlashib yagona go‘zal musiqa yaratdi.',
      },
      {
        id: 3,
        question: 'Konsertdan keyin Saodat qaysi cholg‘uda yanada ko‘proq mashq qilishga ahd qildi?',
        options: ['O‘zining sevimli rubobida', 'Barabanda', 'Pianinoda'],
        correctIndex: 0,
        explanation: 'Saodat sevimli cholg‘usi — rubobda qunt bilan mashq qilib katta sahnaga chiqishni orzu qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Saodat onasi bilan simfonik konsert zaliga bordi', emoji: '🎭' },
      { id: 2, order: 2, text: 'Dirijyor ishorasi bilan sehrli musiqa yangradi', emoji: '🎻' },
      { id: 3, order: 3, text: 'O‘nlab sozandalarning uyg‘un ijrosidan hayratlandi', emoji: '🎶' },
      { id: 4, order: 4, text: 'Rubobda qunt bilan mashq qilishni niyat qildi', emoji: '✨' },
    ],
    speakingPrompt: '«Saodat», «simfonik», «sozandalar», «sahna» va «sehrli» so‘zlarida S tovushini tiniq ayting.',
    moral: 'San’at va musiqa inson ruhini yuksaltiradi, hamjihatlik esa go‘zal uyg‘unlik yaratadi.',
  },
  {
    id: 'g4-s-4',
    title: 'Sodiq do‘st va sinovli kun',
    targetSound: 'S',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🤝',
    summary: 'Sobirjon shamollab dars qoldirgan sinfdoshi Sanjarga har kuni uy vazifalarini tushuntirib, sodiq do‘stlik namunasini ko‘rsatadi.',
    text: `Kuz oxirida Sanjar shamollab bir hafta maktabga kela olmadi. U yangi matematika mavzularidan ortda qolib ketishidan juda xavotirlanayotgan edi.

Sinfdoshi Sobirjon buni bilishi bilan har kuni darsdan so‘ng daftarchasini olib Sanjarnikiga o‘tdi. U ustoz tushuntirgan yangi qoidalarni sabr bilan sodda qilib izohlab berdi va murakkab misollarni birga yechishdi.

Sanjar tuzalib maktabga qaytgan kuni nazorat ishini a’lo bahoga topshirdi! U sinf oldida Sobirjonga samimiy minnatdorchilik bildirdi.

Ustoz ularning bu ishini butun sinfga namuna qilib ko‘rsatdi: «Haqiqiy do‘st sinovli kunda bilinadi».`,
    targetWords: ['Sobirjon', 'Sanjar', 'sinfdosh', 'sabr', 'sodda', 'samimiy', 'sodiq', 'sinovli'],
    vocabulary: [
      { word: 'Sodiq', meaning: 'Qiyin paytda ham tashlab ketmaydigan, vafodor do‘st', soundHighlight: 'Boshida S' },
      { word: 'Sinovli kun', meaning: 'Yordam va qo‘llab-quvvatlash zarur bo‘lgan murakkab payt', soundHighlight: 'Boshida S' },
      { word: 'Izohlamoq', meaning: 'Tushunarsiz mavzuni sodda qilib tushuntirib bermoq', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Nazorat ishi', meaning: 'O‘tilgan mavzular bo‘yicha bilimni tekshiruvchi yozma sinov', soundHighlight: 'S tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sanjar bir hafta maktabga kela olmagani uchun nimadan xavotirlandi?',
        options: ['Yangi matematika mavzularidan ortda qolib ketishidan', 'O‘yin o‘ynay olmasligidan', 'Sayrga chiqa olmasligidan'],
        correctIndex: 0,
        explanation: 'Sanjar kasal bo‘lib qolgani bois yangi darslardan ortda qolishdan xavotirlandi.',
      },
      {
        id: 2,
        question: 'Sobirjon do‘stiga qanday yordam berdi?',
        options: ['Har kuni darsdan so‘ng yangi mavzularni sabr bilan tushuntirib berdi', 'Faqat telefon qildi', 'Daftarini berib ketdi'],
        correctIndex: 0,
        explanation: 'Sobirjon har kuni do‘stinikiga borib qoidalarni izohladi va misollarni birga yechdi.',
      },
      {
        id: 3,
        question: 'Sanjar maktabga qaytgach nazorat ishini qanday topshirdi?',
        options: ['A’lo bahoga topshirdi', 'Yozmadi', 'Qiynalib qoldi'],
        correctIndex: 0,
        explanation: 'Do‘stining yordami tufayli Sanjar mavzuni to‘liq o‘zlashtirib a’lo baho oldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sanjar shamollab bir hafta maktabga kela olmadi', emoji: '🤒' },
      { id: 2, order: 2, text: 'Sobirjon har kuni darsdan so‘ng unga mavzularni tushuntirdi', emoji: '📘' },
      { id: 3, order: 3, text: 'Sanjar tuzalib qaytib nazorat ishini a’lo bahoga yozdi', emoji: '⭐' },
      { id: 4, order: 4, text: 'Ustoz ularning sodiq do‘stligini sinfga namuna qildi', emoji: '🤝' },
    ],
    speakingPrompt: '«Sobirjon», «Sanjar», «sodiq», «samimiy» va «sinovli» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'Chin do‘st quvonchda ham, qiyin sinovli kunda ham hamisha yoningda turadi.',
  },

  // ===================== 4-SINF: Z TOVUSHI (4 ta) =====================
  {
    id: 'g4-z-1',
    title: 'Zardo‘zlik san’ati va Buxoro sehri',
    targetSound: 'Z',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🧵',
    summary: 'Zebiniso buvisi bilan Buxoroning qadimiy zardo‘zlik ustaxonasiga borib, oltin iplar bilan naqsh tikish sirini o‘rganadi.',
    text: `Bahorgi ta’tilda Zebiniso oilasi bilan qadimiy Buxoro shahriga sayohat qildi. Shahardagi hunarmandlar rastasida uni eng ko‘p maftun etgan maskan — zardo‘zlik ustaxonasi bo‘ldi.

Usta ayol baxmal mato ustiga yaltiroq zar iplar bilan chiroyli gul va yulduz naqshlarini tikayotgan edi. Har bir chok nihoyatda nozik va tartibli tushardi.

«Zardo‘zlik — sabr va nozik did talab qiladigan qadimiy milliy san’at. Bitta do‘ppi yoki choponni bezash uchun haftalab mehnat qilinadi», dedi usta.

Zebiniso ustaning ruxsati bilan kichkina xatcho‘pga zar ip bilan bitta kichik bargcha tikib ko‘rdi va bu san’atning qadrini chuqur angladi.`,
    targetWords: ['Zebiniso', 'zardo‘zlik', 'zar', 'yulduz', 'nozik', 'bezash', 'qiziqarli'],
    vocabulary: [
      { word: 'Zardo‘zlik', meaning: 'Oltin va kumush tusli zar iplar bilan kashta tikish san’ati', soundHighlight: 'Boshida va o‘rtasida Z' },
      { word: 'Zar ip', meaning: 'Yaltiroq bezakli maxsus kashta ipi', soundHighlight: 'Boshida Z' },
      { word: 'Baxmal', meaning: 'Yumshoq, tukli va ko‘rkam mato turi', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Xatcho‘p', meaning: 'Kitobning o‘qilgan sahifasini belgilab qo‘yadigan tasma', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zebiniso Buxoro safarida qaysi hunarmandchilik ustaxonasiga kirdi?',
        options: ['Zardo‘zlik ustaxonasiga', 'Temirchilik ustaxonasiga', 'Soatsozlikka'],
        correctIndex: 0,
        explanation: 'Zebinisoga eng ko‘p yoqqan maskan Buxorodagi zardo‘zlik ustaxonasi bo‘ldi.',
      },
      {
        id: 2,
        question: 'Zardo‘z usta baxmal matoga nima bilan naqsh tikayotgan edi?',
        options: ['Yaltiroq zar iplar bilan', 'Rangli qalam bilan', 'Jun ip bilan'],
        correctIndex: 0,
        explanation: 'Usta baxmal ustiga yaltiroq zar iplar bilan gul va yulduz naqshlarini tikayotgan edi.',
      },
      {
        id: 3,
        question: 'Zebiniso ustaxonada o‘zi nimani tikib ko‘rdi?',
        options: ['Kichkina xatcho‘pga bitta bargcha', 'Katta gilam', 'Ko‘ylak'],
        correctIndex: 0,
        explanation: 'Zebiniso ustaning ruxsati bilan kichik xatcho‘pga zar ip bilan bargcha tikib ko‘rdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zebiniso oilasi bilan qadimiy Buxoroga sayohat qildi', emoji: '🕌' },
      { id: 2, order: 2, text: 'Hunarmandlar rastasidagi zardo‘zlik ustaxonasiga kirdi', emoji: '🧵' },
      { id: 3, order: 3, text: 'Usta zar iplar bilan nozik naqsh tikishni tushuntirdi', emoji: '✨' },
      { id: 4, order: 4, text: 'Zebiniso kichik xatcho‘pga bargcha tikib ko‘rdi', emoji: '🔖' },
    ],
    speakingPrompt: '«Zebiniso», «zardo‘zlik», «zar», «yulduz» va «nozik» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Milliy hunarmandchilik durdonalarini asrash xalqimizning boy madaniyatini kelajakka yetkazadi.',
  },
  {
    id: 'g4-z-2',
    title: 'Zilzila qoidasi va hushyorlik',
    targetSound: 'Z',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🛡️',
    summary: '4-sinfda o‘tkazilgan xavfsizlik mashg‘ulotida Zokirjon favqulodda vaziyatda vahimasiz va to‘g‘ri harakat qilishni o‘rganadi.',
    text: `Maktabda har o‘quv yilida «Xavfsizlik va hushyorlik» amaliy mashg‘uloti o‘tkaziladi. Bu safar qutqaruvchilar 4-sinf o‘quvchilariga zilzila paytida o‘zini qanday tutishni tushuntirishdi.

Qutqaruvchi shunday dedi: «Eng muhim qoida — aslo vahimaga tushmaslik! Xona ichida bo‘lsangiz, mustahkam stol ostiga yoki asosiy devor burchagiga o‘ting va boshingizni qo‘lingiz bilan himoya qiling».

Mashq signali yangragach, Zokirjon va sinfdoshlari tartib bilan, bir-birini itarmasdan ochiq maydonchaga chiqishdi.

Qutqaruvchi bolalarning intizomli harakatini maqtab, uyda ham favqulodda vaziyat uchun kichik «hushyorlik xaltasi» tayyorlab qo‘yishni tavsiya etdi.`,
    targetWords: ['Zokirjon', 'zilzila', 'vaziyat', 'intizomli', 'xavfsizlik', 'qutqaruvchi', 'zarur'],
    vocabulary: [
      { word: 'Zilzila', meaning: 'Yer po‘stining tabiiy silkinishi', soundHighlight: 'Boshida va o‘rtasida Z' },
      { word: 'Vaziyat', meaning: 'Yuzaga kelgan holat va sharoit', soundHighlight: 'O‘rtasida Z' },
      { word: 'Intizom', meaning: 'Tartib va qoidalarga qat’iy rioya qilish', soundHighlight: 'O‘rtasida Z' },
      { word: 'Vahima', meaning: 'Qo‘rquvdan o‘zini yo‘qotib qo‘yish holati', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qutqaruvchining aytishicha, zilzila paytidagi eng muhim qoida nima?',
        options: ['Aslo vahimaga tushmaslik va to‘g‘ri himoyalanish', 'Derazadan qarash', 'Liftga chiqish'],
        correctIndex: 0,
        explanation: 'Favqulodda vaziyatda vahimasiz, xotirjam va tartibli harakat qilish eng muhimdir.',
      },
      {
        id: 2,
        question: 'Mashq signali yangraganda Zokirjon va sinfdoshlari qanday chiqishdi?',
        options: ['Tartib bilan, bir-birini itarmasdan ochiq maydonchaga', 'Shovqin solib yugurib', 'Sinfda qolib'],
        correctIndex: 0,
        explanation: 'Bolalar intizom bilan, bir-biriga xalaqit bermasdan ochiq maydonchaga chiqishdi.',
      },
      {
        id: 3,
        question: 'Qutqaruvchi uyda nimani tayyorlab qo‘yishni tavsiya etdi?',
        options: ['Kichik «hushyorlik xaltasi»ni', 'Ko‘p o‘yinchoqlarni', 'Katta sandiqni'],
        correctIndex: 0,
        explanation: 'Qutqaruvchi zarur buyumlar solingan kichik «hushyorlik xaltasi»ni tayyorlashni tavsiya etdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktabga qutqaruvchilar xavfsizlik darsi o‘tishga kelishdi', emoji: '🚒' },
      { id: 2, order: 2, text: 'Zilzila paytida vahimasiz himoyalanish qoidasini o‘rgatishdi', emoji: '🛡️' },
      { id: 3, order: 3, text: 'Signal yangragach bolalar tartib bilan ochiq maydonga chiqdi', emoji: '🏫' },
      { id: 4, order: 4, text: 'Qutqaruvchi bolalarning intizomli harakatini maqtadi', emoji: '👍' },
    ],
    speakingPrompt: '«Zokirjon», «zilzila», «vaziyat», «intizomli» va «xavfsizlik» so‘zlarida Z tovushini aniq ayting.',
    moral: 'Xavfsizlik qoidalarini oldindan bilish va sovuqqonlik har qanday vaziyatda hayotni asraydi.',
  },
  {
    id: 'g4-z-3',
    title: 'Zamonaviy kutubxona va elektron izlanish',
    targetSound: 'Z',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '💻',
    summary: 'Zafarbek tuman axborot-resurs markazida qog‘oz ensiklopediya bilan birga elektron katalogdan ma’lumot izlashni o‘rganadi.',
    text: `4-sinf o‘quvchisi Zafarbek «O‘zbekistonning noyob hayvonlari» mavzusida referat yozishi kerak edi. U dam olish kuni tumanning zamonaviy axborot-resurs markaziga bordi.

Kutubxonachi unga elektron katalogdan qanday foydalanishni ko‘rsatdi. Zafarbek qidiruv satriga «Qizil kitob» so‘zini yozishi bilan darhol kerakli kitoblar va ularning javon raqamlari ekranda paydo bo‘ldi.

U qor qoploni va Buxoro bug‘usi haqidagi qiziqarli ma’lumotlarni ham elektron ensiklopediyadan, ham bosma kitobdan solishtirib yozib oldi.

Zafarbek tushundiki, zamonaviy texnologiya va an’anaviy kitob bir-birini to‘ldirganda bilim izlash yanada samarali bo‘ladi.`,
    targetWords: ['Zafarbek', 'zamonaviy', 'markaz', 'Qizil', 'izlash', 'qiziqarli', 'yozib'],
    vocabulary: [
      { word: 'Elektron katalog', meaning: 'Kutubxonadagi kitoblarni kompyuter orqali tez topish tizimi', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Qizil kitob', meaning: 'Noyob va yo‘qolib ketish xavfi ostidagi hayvon va o‘simliklar ro‘yxati', soundHighlight: 'O‘rtasida Z' },
      { word: 'Referat', meaning: 'Biror mavzu bo‘yicha turli manbalardan yig‘ilgan yozma ish', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Manba', meaning: 'Ishonchli ma’lumot olinadigan kitob yoki ilmiy sayt', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zafarbek qaysi mavzuda referat tayyorlamoqchi edi?',
        options: ['«O‘zbekistonning noyob hayvonlari» mavzusida', '«Koinot kemalari» mavzusida', '«Sport o‘yinlari» mavzusida'],
        correctIndex: 0,
        explanation: 'Zafarbek yurtimizning noyob hayvonlari haqida referat yozish uchun markazga bordi.',
      },
      {
        id: 2,
        question: 'Elektron katalog Zafarbekka qanday yordam berdi?',
        options: ['«Qizil kitob» bo‘yicha kerakli kitoblar va javon raqamlarini tez topib berdi', 'Referatni o‘zi yozib berdi', 'Rasm chizib berdi'],
        correctIndex: 0,
        explanation: 'Elektron katalog qidiruv orqali kerakli kitoblar qaysi javonda ekanini darhol ko‘rsatdi.',
      },
      {
        id: 3,
        question: 'Zafarbek qaysi noyob hayvonlar haqida ma’lumot to‘pladi?',
        options: ['Qor qoploni va Buxoro bug‘usi haqida', 'Pingvin va kenguru haqida', 'Sher va fil haqida'],
        correctIndex: 0,
        explanation: 'U O‘zbekiston Qizil kitobiga kiritilgan qor qoploni va Buxoro bug‘usi haqida ma’lumot yig‘di.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zafarbek zamonaviy axborot-resurs markaziga bordi', emoji: '🏛️' },
      { id: 2, order: 2, text: 'Elektron katalog orqali «Qizil kitob» adabiyotlarini topdi', emoji: '💻' },
      { id: 3, order: 3, text: 'Qor qoploni va Buxoro bug‘usi haqida ma’lumot yig‘di', emoji: '📚' },
      { id: 4, order: 4, text: 'Bosma va elektron manbalarni birlashtirib referat yozdi', emoji: '📝' },
    ],
    speakingPrompt: '«Zafarbek», «zamonaviy», «markaz», «Qizil» va «izlash» so‘zlarida Z tovushini aniq ayting.',
    moral: 'Ishonchli manbalardan to‘g‘ri ma’lumot izlay bilish zamonaviy o‘quvchining muhim ko‘nikmasidir.',
  },
  {
    id: 'g4-z-4',
    title: 'Zilol suvli bog‘ va tomchilatib sug‘orish',
    targetSound: 'Z',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌱',
    summary: 'Ziyodaxon bobosining bog‘ida zamonaviy tomchilatib sug‘orish usulini ko‘rib, suvni ikki baravar tejash mumkinligini bilib oladi.',
    text: `Yozgi ta’tilda Ziyodaxon fermer bobosining katta mevazor bog‘iga bordi. Avvallari bog‘ ariqlardan to‘ldirib sug‘orilardi, bu yil esa daraxtlar tagida ingichka qora shlanglar yotqizilgan edi.

Ziyodaxon hayron bo‘lib so‘radi: «Bobo, bu ingichka quvurchalardan suv juda oz tomchilayapti-ku, daraxtlarga yetadimi?»

Bobosi jilmayib tushuntirdi: «Bu — zamonaviy tomchilatib sug‘orish usuli. Suv behuda bug‘lanmay, to‘g‘ridan-to‘g‘ri ildizga yetib boradi. Natijada suv ikki baravar tejaladi, mevalar esa yanada mazali bo‘ladi».

Ziyodaxon bu foydali g‘oyani daftarga chizib oldi va kuzda maktab bog‘i uchun ham taklif tayyorladi.`,
    targetWords: ['Ziyodaxon', 'mevazor', 'oz', 'zamonaviy', 'ildiz', 'mazali', 'kuzda'],
    vocabulary: [
      { word: 'Tomchilatib sug‘orish', meaning: 'Suvni quvurlar orqali bevosita o‘simlik ildiziga tomchilab yetkazish', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Mevazor', meaning: 'Ko‘plab mevali daraxtlar ekilgan katta bog‘', soundHighlight: 'O‘rtasida Z' },
      { word: 'Bug‘lanish', meaning: 'Issiq quyosh ta’sirida suvning havoga ko‘tarilib yo‘qolishi', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Behuda', meaning: 'Foydasiz, samarasiz sarflanish', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bobosi mevazor bog‘da qanday yangi sug‘orish usulini o‘rnatgan edi?',
        options: ['Zamonaviy tomchilatib sug‘orish usulini', 'Paqir bilan quyishni', 'Yomg‘ir kutishni'],
        correctIndex: 0,
        explanation: 'Bobosi daraxtlar tagiga ingichka quvurchalar yotqizib tomchilatib sug‘orishni joriy qilgan edi.',
      },
      {
        id: 2,
        question: 'Tomchilatib sug‘orishning asosiy afzalligi nimada?',
        options: ['Suv to‘g‘ridan-to‘g‘ri ildizga boradi va ikki baravar tejaladi', 'Ko‘proq suv ketadi', 'Faqat qishda ishlaydi'],
        correctIndex: 0,
        explanation: 'Suv behuda bug‘lanmasdan ildizga yetib boradi va katta miqdorda tejaladi.',
      },
      {
        id: 3,
        question: 'Ziyodaxon bu yangilikni ko‘rgach nima qildi?',
        options: ['Daftarga chizib olib maktab bog‘i uchun taklif tayyorladi', 'Unutib qo‘ydi', 'Shlanglarni yig‘ishtirdi'],
        correctIndex: 0,
        explanation: 'Ziyodaxon zamonaviy usulni maktab bog‘ida ham qo‘llash bo‘yicha taklif tayyorladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ziyodaxon yozda bobosining mevazor bog‘iga bordi', emoji: '🌳' },
      { id: 2, order: 2, text: 'Daraxtlar tagida tomchilab turgan quvurchalarni ko‘rdi', emoji: '💧' },
      { id: 3, order: 3, text: 'Bobosi bu usul suvni ikki baravar tejashini tushuntirdi', emoji: '👴' },
      { id: 4, order: 4, text: 'Ziyodaxon maktab bog‘i uchun foydali taklif tayyorladi', emoji: '📝' },
    ],
    speakingPrompt: '«Ziyodaxon», «mevazor», «zamonaviy», «ildiz» va «mazali» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Aqlli texnologiyalar tabiat resurslarini tejash va mo‘l hosil olishning eng yaxshi yo‘lidir.',
  },

  // ===================== 4-SINF: CH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g4-ch-2',
    title: 'Chiroyli husnixat chempioni',
    targetSound: 'CH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🖋️',
    summary: 'Chamanoy shoshilib xunuk yozish odatini tark etib, har kuni mashq qilish orqali maktab husnixat tanlovida g‘olib bo‘ladi.',
    text: `4-sinf boshida Chamanoyning daftari biroz tartibsiz edi: u topshiriqlarni tez tugatish uchun harflarni qiyshaytirib yozardi.

Bir kuni onasi unga qadimiy xattotlar haqida kitob o‘qib berdi. Kitobda yozilishicha, chiroyli yozuv insonning ichki tartibi va fikr ravonligini ko‘rsatar ekan.

Chamanoy o‘sha oqshomdan boshlab har kuni o‘n daqiqa sekin va tekis yozishni mashq qildi. U har bir harfning balandligi va qiyaligiga diqqat qildi, bo‘sh qatorlarni chiroyli saqladi.

Bahorda o‘tkazilgan «Chiroyli husnixat» maktab tanlovida Chamanoyning daftari barchani hayratda qoldirib, birinchi o‘rinni egalladi!`,
    targetWords: ['Chamanoy', 'chiroyli', 'chempion', 'ichki', 'kechqurun', 'qator', 'barchani'],
    vocabulary: [
      { word: 'Xattot', meaning: 'Qo‘lyozma kitoblarni nihoyatda chiroyli yozuvchi san’atkor', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Husnixat', meaning: 'Tekis, toza va chiroyli yozish san’ati', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Chempion', meaning: 'Tanlov yoki musobaqada birinchi o‘rinni olgan g‘olib', soundHighlight: 'Boshida CH' },
      { word: 'Qiyalik', meaning: 'Harflarning bir tomonga bir tekis og‘ish burchagi', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: '4-sinf boshida Chamanoyning daftari nima uchun tartibsiz edi?',
        options: ['Topshiriqlarni tez tugatishga shoshilib yozgani uchun', 'Ruchkasi bo‘lmagani uchun', 'Yozishni bilmagani uchun'],
        correctIndex: 0,
        explanation: 'Chamanoy tez tugatishga shoshilgani uchun harflarni qiyshaytirib yozardi.',
      },
      {
        id: 2,
        question: 'Chamanoy husnixatini yaxshilash uchun qanday odatni boshladi?',
        options: ['Har kuni o‘n daqiqa sekin va tekis yozishni mashq qildi', 'Boshqa daftar sotib oldi', 'Kamroq yozdi'],
        correctIndex: 0,
        explanation: 'U har kuni o‘n daqiqa harflar balandligi va tekisligiga e’tibor berib mashq qildi.',
      },
      {
        id: 3,
        question: 'Muntazam mashqlar natijasida bahorda nima sodir bo‘ldi?',
        options: ['«Chiroyli husnixat» maktab tanlovida birinchi o‘rinni egalladi', 'Yozuvi o‘zgarmadi', 'Tanlovda qatnashmadi'],
        correctIndex: 0,
        explanation: 'Sabrli mashqlar tufayli Chamanoy maktab tanlovida g‘olib bo‘ldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Onasi Chamanoyga qadimiy xattotlar haqida kitob o‘qib berdi', emoji: '📖' },
      { id: 2, order: 2, text: 'Chamanoy har kuni o‘n daqiqa tekis yozishni mashq qildi', emoji: '🖋️' },
      { id: 3, order: 3, text: 'Daftarlari tobora ozoda va chiroyli bo‘lib bordi', emoji: '📓' },
      { id: 4, order: 4, text: '«Chiroyli husnixat» tanlovida birinchi o‘rinni egalladi', emoji: '🏆' },
    ],
    speakingPrompt: '«Chamanoy», «chiroyli», «chempion» va «ichki» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Har kuni qilingan kichik, ammo muntazam mashq insonni katta yutuqqa olib chiqadi.',
  },
  {
    id: 'g4-ch-3',
    title: 'Cho‘lpon yulduzi va tonggi safar',
    targetSound: 'CH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌄',
    summary: 'Charosbek otasi bilan tong saharda tog‘ cho‘qqisiga chiqib, Cho‘lpon yulduzi va quyosh chiqishini tomosha qiladi.',
    text: `Yozgi dam olish kunida Charosbek otasi bilan tong otmasdan tog‘ etagidagi kichik cho‘qqiga chiqishga yo‘l oldi. Havo musaffo va juda salqin edi.

Sharq ufqida hali quyosh ko‘rinmasdan turib, bitta nihoyatda yorqin yulduz charaqlab turardi. «Ota, nega bu yulduz boshqalaridan ancha yorqin?» deb so‘radi Charosbek.

Otasi javob berdi: «Bu — xalqimiz Cho‘lpon deb ataydigan Venera sayyorasi! U tongda quyoshdan oldin ko‘ringani uchun “tong yulduzi” ham deyiladi».

Bir ozdan so‘ng cho‘qqi ortidan olovdek qizil quyosh ko‘tarildi. Charosbek ilk bor tong otishini tog‘ tepasidan kuzatib, bu manzarani hech qachon unutmasligini tushundi.`,
    targetWords: ['Charosbek', 'cho‘qqi', 'Cho‘lpon', 'charaqlab', 'chiqish', 'ko‘tarildi', 'kichik'],
    vocabulary: [
      { word: 'Cho‘lpon yulduzi', meaning: 'Tongda va oqshomda eng yorqin ko‘rinadigan Venera sayyorasi', soundHighlight: 'Boshida CH' },
      { word: 'Ufq', meaning: 'Osmon bilan yer tutashgandek ko‘rinadigan uzoq chiziq', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Cho‘qqi', meaning: 'Tog‘ning eng yuqori nuqtasi', soundHighlight: 'Boshida CH' },
      { word: 'Charaqlash', meaning: 'Juda yorqin va tiniq nur sochish', soundHighlight: 'Boshida CH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Xalqimiz «Cho‘lpon yulduzi» deb ataydigan yorqin osmon jismi aslida nima?',
        options: ['Venera sayyorasi', 'Oy', 'Kometa'],
        correctIndex: 0,
        explanation: 'Cho‘lpon — tongda eng yorqin charaqlaydigan Venera sayyorasining xalqona nomi.',
      },
      {
        id: 2,
        question: 'Nima uchun Cho‘lponni «tong yulduzi» deb ham atashadi?',
        options: ['Tongda quyosh chiqishidan oldin sharq ufqida yorqin ko‘ringani uchun', 'Faqat qishda chiqqani uchun', 'Kunduzi ko‘ringani uchun'],
        correctIndex: 0,
        explanation: 'U tong saharda quyoshdan oldin yorqin charaqlab ko‘ringani uchun shunday ataladi.',
      },
      {
        id: 3,
        question: 'Charosbek va otasi tong otishini qayerdan kuzatishdi?',
        options: ['Tog‘ etagidagi kichik cho‘qqidan', 'Uy derazasidan', 'Daryo bo‘yidan'],
        correctIndex: 0,
        explanation: 'Ular tong saharda kichik cho‘qqiga chiqib quyosh chiqishini tomosha qilishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Charosbek otasi bilan tong saharda tog‘ga yo‘l oldi', emoji: '🥾' },
      { id: 2, order: 2, text: 'Sharq ufqida yorqin charaqlagan Cho‘lponni ko‘rdi', emoji: '⭐' },
      { id: 3, order: 3, text: 'Otasi Cho‘lpon aslida Venera sayyorasi ekanini aytdi', emoji: '🪐' },
      { id: 4, order: 4, text: 'Cho‘qqidan qizil quyosh chiqishini hayrat bilan kuzatishdi', emoji: '🌄' },
    ],
    speakingPrompt: '«Charosbek», «cho‘qqi», «Cho‘lpon» va «charaqlab» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Erta tongda uyg‘onish insonni tetik qiladi va tabiatning eng go‘zal lahzalarini ko‘rish imkonini beradi.',
  },
  {
    id: 'g4-ch-4',
    title: 'Chet tilini o‘rganish siri',
    targetSound: 'CH',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌍',
    summary: 'Chinorbek ingliz tili so‘zlarini yodlashda qiynalmaslik uchun chiroyli rasmli kartochkalar usulini kashf etadi.',
    text: `4-sinfda chet tili darslari yanada qiziqarli, ammo yangi so‘zlar ko‘proq bo‘la boshladi. Chinorbek uzun so‘z ro‘yxatini shunchaki yodlashda biroz qiynalardi.

Ustozi unga aqlli usulni maslahat berdi: «Har kuni o‘ttizta emas, beshtagina yangi so‘zni kichik kartochkalarga yozib, orqasiga rasmini chizib qo‘y».

Chinorbek kartochkalar qutichasini yasadi va har kuni ertalab nonushtadan oldin beshta so‘zni baland ovozda talaffuz qilib takrorladi. Bir oy ichida u yuz ellikta yangi so‘zni qiynalmasdan o‘rganib oldi!

Sinfdoshlari uning tezkor yutug‘ini ko‘rib, o‘zlari ham «Beshta kartochka» usulini qo‘llay boshlashdi.`,
    targetWords: ['Chinorbek', 'chet tili', 'kartochka', 'quticha', 'chizib', 'kichik', 'shunchaki'],
    vocabulary: [
      { word: 'Chet tili', meaning: 'Ona tilidan tashqari o‘rganiladigan xorijiy til', soundHighlight: 'Boshida CH' },
      { word: 'Kartochka', meaning: 'Yangi so‘z va rasmlar yoziladigan kichik qog‘ozcha', soundHighlight: 'O‘rtasida CH' },
      { word: 'Usul', meaning: 'Bilimni osonroq egallash uchun qo‘llaniladigan tartib', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Muntazam', meaning: 'Tanaffussiz, har kuni belgilangan tartibda', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ustozi Chinorbekka kuniga nechta yangi so‘z yodlashni maslahat berdi?',
        options: ['Beshtagina yangi so‘zni kartochkaga yozib o‘rganishni', 'Ellikta so‘zni bir kunda yodlashni', 'Faqat haftada bir marta o‘qishni'],
        correctIndex: 0,
        explanation: 'Ustoz kuniga beshtadan yangi so‘zni rasmli kartochkalar orqali o‘rganishni tavsiya qildi.',
      },
      {
        id: 2,
        question: 'Bir oy ichida Chinorbek nechta yangi so‘z o‘rganib oldi?',
        options: ['Yuz ellikta yangi so‘zni', 'O‘nta so‘zni', 'Besh yuzta so‘zni'],
        correctIndex: 0,
        explanation: 'Har kuni beshtadan muntazam takrorlab, bir oyda 150 ta so‘zni oson o‘zlashtirdi.',
      },
      {
        id: 3,
        question: 'Sinfdoshlari Chinorbekning natijasini ko‘rib nima qilishdi?',
        options: ['Ular ham «Beshta kartochka» usulini qo‘llay boshlashdi', 'E’tibor berishmadi', 'Kartochkalarni yig‘ib olishdi'],
        correctIndex: 0,
        explanation: 'Samarali usul hammaga yoqib, sinfdoshlari ham shu usulda o‘qiy boshlashdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chinorbek uzun so‘z ro‘yxatini yodlashda qiynaldi', emoji: '🤔' },
      { id: 2, order: 2, text: 'Ustoz beshta rasmli kartochka usulini maslahat berdi', emoji: '🗂️' },
      { id: 3, order: 3, text: 'Har kuni ertalab beshta so‘zni ovoz chiqarib takrorladi', emoji: '🗣️' },
      { id: 4, order: 4, text: 'Bir oyda 150 ta so‘z o‘rganib sinfdoshlariga o‘rnak bo‘ldi', emoji: '🌍' },
    ],
    speakingPrompt: '«Chinorbek», «chet tili», «kartochka» va «quticha» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'To‘g‘ri usul va har kungi kichik qadamlar eng katta bilim marralarini zabt etishga yordam beradi.',
  },

  // ===================== 4-SINF: Q TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g4-q-2',
    title: 'Qushlar migratsiyasi xaritasi',
    targetSound: 'Q',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🦢',
    summary: 'Qahramonjon tabiatshunoslik darsida ko‘chmanchi qushlarning minglab kilometr uzoqlikka uchish yo‘lini xaritada belgilaydi.',
    text: `Kuzgi sovuqlar tushishi bilan Qahramonjon osmon uzra uchburchak shaklida saf tortib uchayotgan turna va oqqushlarni kuzatdi.

Tabiatshunoslik darsida ustoz bu hodisa «qushlar migratsiyasi» deb atalishini tushuntirdi. Qahramonjon sinf xaritasida qushlarning qishlash uchun janubdagi issiq o‘lkalarga uchish yo‘lini qizil ip bilan belgilab chiqdi.

Eng hayratlanarlisi shundaki, qaldirg‘och va laylaklar bahorda minglab kilometr masofani bosib o‘tib, xuddi o‘tgan yilgi qadrdon uyalarini adashmay topib kelishar ekan!

Qahramonjon qushlarning bu ajoyib xotirasi va qat’iyatiga qoyil qoldi.`,
    targetWords: ['Qahramonjon', 'qushlar', 'oqqush', 'qishlash', 'qizil', 'qaldirg‘och', 'qadrdon', 'qat’iyat'],
    vocabulary: [
      { word: 'Migratsiya', meaning: 'Qushlarning fasl o‘zgarishiga qarab issiq o‘lkalarga ko‘chib uchishi', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Qishlash', meaning: 'Sovuq qish faslini issiqroq hududda o‘tkazish', soundHighlight: 'Boshida Q' },
      { word: 'Qadrdon', meaning: 'Juda yaqin va aziz bo‘lib qolgan maskan', soundHighlight: 'Boshida Q' },
      { word: 'Qat’iyat', meaning: 'Qiyinchiliklarga qaramay maqsad sari dadil borish', soundHighlight: 'Boshida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qushlarning kuzda issiq o‘lkalarga ko‘chib uchishi nima deb ataladi?',
        options: ['Qushlar migratsiyasi', 'Qishki uyqu', 'Tabiat aylanishi'],
        correctIndex: 0,
        explanation: 'Ko‘chmanchi qushlarning fasliy safarlari «migratsiya» deb ataladi.',
      },
      {
        id: 2,
        question: 'Qahramonjon sinf xaritasida qushlar uchish yo‘lini nima bilan belgiladi?',
        options: ['Qizil ip bilan', 'Bo‘r bilan', 'Qog‘oz bilan'],
        correctIndex: 0,
        explanation: 'Qahramonjon qushlarning janubga uchish yo‘lini xaritada qizil ip bilan belgiladi.',
      },
      {
        id: 3,
        question: 'Bahorda qaldirg‘och va laylaklarning qaysi qobiliyati Qahramonjonni hayratlantirdi?',
        options: ['Minglab kilometr uchib, o‘tgan yilgi qadrdon uyasini adashmay topib kelishi', 'Suv tagida suzishi', 'Qishda ham qolishi'],
        correctIndex: 0,
        explanation: 'Qushlar ajoyib xotirasi tufayli har bahor o‘z qadrdon uyalarini adashmay topib keladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qahramonjon osmonda uchayotgan turna va oqqushlarni kuzatdi', emoji: '🦢' },
      { id: 2, order: 2, text: 'Darsda qushlar migratsiyasi haqida ma’lumot oldi', emoji: '🏫' },
      { id: 3, order: 3, text: 'Xaritada qushlarning qishlash yo‘lini qizil ip bilan belgiladi', emoji: '🗺️' },
      { id: 4, order: 4, text: 'Qushlarning o‘z uyasini topish xotirasiga qoyil qoldi', emoji: '✨' },
    ],
    speakingPrompt: '«Qahramonjon», «qushlar», «qishlash», «qadrdon» va «qat’iyat» so‘zlarida Q tovushini aniq ayting.',
    moral: 'Ona vatanga sadoqat va maqsad sari qat’iyat tabiatning eng ibratli darslaridandir.',
  },
  {
    id: 'g4-q-3',
    title: 'Qog‘ozni tejash — o‘rmonni asrash',
    targetSound: 'Q',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '🌲',
    summary: 'Qizlarbeka va sinfdoshlari eski daftar va gazetalarni qayta ishlashga topshirib, bir nechta daraxtni kesilishdan saqlab qolishadi.',
    text: `4-sinf o‘quvchilari «Bitta daraxtni saqlab qol!» aksiyasini e’lon qilishdi. Qizlarbeka sinfga qiziqarli hisob-kitobni ko‘rsatdi: oltmish kilogramm eski qog‘oz qayta ishlansa, bitta katta daraxt kesilishdan saqlanib qolar ekan!

Bir hafta davomida bolalar uylaridagi keraksiz eski gazeta, karton quti va to‘lib qolgan qoralama qog‘ozlarni tartib bilan bog‘lab maktabga keltirishdi.

O‘quvchilar yana bir muhim odatni yo‘lga qo‘yishdi: daftar varaqlarini bekorga yirtmaslik va qog‘ozning ikkala tomonidan ham oqilona foydalanish.

Hafta oxirida ular yuz sakson kilogramm qog‘oz yig‘ib topshirishdi va uchta katta daraxt hayotini saqlab qolganlaridan quvonishdi!`,
    targetWords: ['Qizlarbeka', 'qog‘oz', 'qayta', 'quti', 'qoralama', 'oqilona', 'quvonishdi'],
    vocabulary: [
      { word: 'Qoralama', meaning: 'Dastlabki mashq va hisob-kitoblar yoziladigan qog‘oz', soundHighlight: 'Boshida Q' },
      { word: 'Aksiya', meaning: 'Muayyan ezgu maqsadga qaratilgan jamoaviy tadbir', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Oqilona', meaning: 'Aqlli, tejamkor va foydali tarzda', soundHighlight: 'O‘rtasida Q' },
      { word: 'Qayta ishlash', meaning: 'Eski qog‘ozdan yangi qog‘oz tayyorlash jarayoni', soundHighlight: 'Boshida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qancha eski qog‘oz qayta ishlansa, bitta katta daraxt saqlab qolinadi?',
        options: ['Oltmish kilogramm', 'Besh kilogramm', 'Bir tonna'],
        correctIndex: 0,
        explanation: 'Hisob-kitoblarga ko‘ra, 60 kg makulatura qayta ishlansa bitta katta daraxt asrab qolinadi.',
      },
      {
        id: 2,
        question: '4-sinf bolalari bir haftada nechta daraxtni saqlab qolishga yetarli qog‘oz yig‘ishdi?',
        options: ['Uchta katta daraxtni (180 kg qog‘oz)', 'Bitta daraxtni', 'O‘nta daraxtni'],
        correctIndex: 0,
        explanation: '180 kg eski qog‘oz 60 kg dan uch baravar ko‘p bo‘lib, uchta daraxtni saqlab qoldi.',
      },
      {
        id: 3,
        question: 'Bolalar kundalik o‘qishda qanday foydali odatni yo‘lga qo‘yishdi?',
        options: ['Daftar varaqlarini yirtmaslik va qog‘ozdan oqilona foydalanishni', 'Faqat bitta daftar tutishni', 'Qog‘oz ishlatmaslikni'],
        correctIndex: 0,
        explanation: 'Ular daftar varaqlarini behuda yirtmaslik va qog‘ozni tejashni odat qilishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qizlarbeka qog‘ozni tejash haqidagi hisob-kitobni ko‘rsatdi', emoji: '📊' },
      { id: 2, order: 2, text: 'Sinfdoshlar bir hafta davomida eski qog‘oz va karton yig‘ishdi', emoji: '📦' },
      { id: 3, order: 3, text: '180 kilogramm qog‘ozni qayta ishlashga topshirishdi', emoji: '♻️' },
      { id: 4, order: 4, text: 'Uchta katta daraxt hayotini saqlab qolib quvonishdi', emoji: '🌲' },
    ],
    speakingPrompt: '«Qizlarbeka», «qog‘oz», «qayta», «qoralama» va «oqilona» so‘zlarida Q tovushini aniq ayting.',
    moral: 'Daftar va qog‘ozni tejash — yashil o‘rmonlarimiz va toza havoni asrash demakdir.',
  },
  {
    id: 'g4-q-4',
    title: 'Qadimgi qomus va yosh izlanuvchi',
    targetSound: 'Q',
    grade: '4-sinf',
    durationMinutes: 5,
    emojiCover: '📕',
    summary: 'Qudratillo bobosining shaxsiy kutubxonasida qalin ensiklopediyani varaqlab, Abu Ali ibn Sino hayotidan ilhom oladi.',
    text: `Qudratillo bobosining boy kutubxonasida kitob o‘qishni juda yaxshi ko‘radi. Bir kuni u qalin muqovali «Buyuk ajdodlar qomusi» kitobini qo‘liga oldi.

Kitobning katta bir bo‘limi buyuk tabib va olim Abu Ali ibn Sinoga bag‘ishlangan edi. Qudratillo hayrat bilan o‘qidiki, Ibn Sino hali o‘n yoshida ko‘plab ilmlarni puxta egallagan, o‘n sakkiz yoshida esa butun yurtga mashhur tabib bo‘lgan ekan!

«U qanday qilib bunchalik ko‘p bilim olgan?» deb so‘radi Qudratillo bobosidan. Bobosi javob berdi: «Uning siri — vaqtni qadrlash, tinimsiz o‘qish va har bir hodisaning sababini qidirish bo‘lgan».

Qudratillo o‘sha kuni o‘z oldiga qat’iy maqsad qo‘ydi: har kuni hech bo‘lmaganda o‘ttiz daqiqa yangi ilmiy kitob o‘qib borish.`,
    targetWords: ['Qudratillo', 'qalin', 'qomus', 'qadrlash', 'qidirish', 'qat’iy', 'maqsad'],
    vocabulary: [
      { word: 'Qomus', meaning: 'Barcha sohalar bo‘yicha bilimlar jamlangan qalin ensiklopediya', soundHighlight: 'Boshida Q' },
      { word: 'Tabib', meaning: 'Qadimda bemorlarni davolovchi donishmand shifokor', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Qat’iy', meaning: 'O‘zgarmas, mustahkam va izchil qaror', soundHighlight: 'Boshida Q' },
      { word: 'Maqsad', meaning: 'Inson erishishni niyat qilgan oliy marra', soundHighlight: 'O‘rtasida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qudratillo bobosining kutubxonasida qaysi buyuk alloma haqida o‘qidi?',
        options: ['Abu Ali ibn Sino haqida', 'Sayyoh Marko Polo haqida', 'Ixtirochi Edison haqida'],
        correctIndex: 0,
        explanation: 'Qudratillo «Buyuk ajdodlar qomusi»dan buyuk tabib Abu Ali ibn Sino hayotini o‘qidi.',
      },
      {
        id: 2,
        question: 'Bobosining aytishicha, Ibn Sino muvaffaqiyatining siri nimada edi?',
        options: ['Vaqtni qadrlash, tinimsiz o‘qish va sabablarni qidirishda', 'Faqat tasodifda', 'Ko‘p sayohat qilishda'],
        correctIndex: 0,
        explanation: 'Allomaning asosiy siri vaqtni qadrlash va har bir hodisaning mohiyatini izlash bo‘lgan.',
      },
      {
        id: 3,
        question: 'Qudratillo o‘z oldiga qanday qat’iy maqsad qo‘ydi?',
        options: ['Har kuni kamida o‘ttiz daqiqa yangi ilmiy kitob o‘qish', 'Faqat dam olish', 'Kitob yig‘ish'],
        correctIndex: 0,
        explanation: 'Qudratillo har kuni muntazam ravishda 30 daqiqa ilmiy kitob o‘qishga ahd qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qudratillo bobosining kutubxonasidan «Buyuk ajdodlar qomusi»ni oldi', emoji: '📕' },
      { id: 2, order: 2, text: 'Abu Ali ibn Sinoning yoshligidan ilmga chanqoqligini o‘qidi', emoji: '🧠' },
      { id: 3, order: 3, text: 'Bobosi vaqtni qadrlash va izlanish sirini tushuntirdi', emoji: '⏳' },
      { id: 4, order: 4, text: 'Qudratillo har kuni 30 daqiqa kitob o‘qishga ahd qildi', emoji: '🎯' },
    ],
    speakingPrompt: '«Qudratillo», «qomus», «qadrlash», «qat’iy» va «maqsad» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Vaqtni qadrlagan va har kuni bilim olgan o‘quvchi kelajakda buyuk marralarga erishadi.',
  },
];

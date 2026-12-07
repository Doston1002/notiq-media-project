import { Story } from '../../types';

/**
 * 3-sinf uchun qo‘shimcha 23 ta interaktiv hikoya.
 * Mavjud 5 ta 3-sinf hikoyasi (Q, R, SH, Z, L) bilan birga har bir tovushda 4 tadan = 28 ta hikoya bo‘ladi.
 */
export const GRADE_3_EXTRA_STORIES: Story[] = [
  // ===================== 3-SINF: R TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g3-r-2',
    title: 'Rassom qizning ko‘rgazmasi',
    targetSound: 'R',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🖼️',
    summary: 'Ro‘zaxon maktab devoriy gazetasi uchun to‘rt fasl manzarasini chizib, tabiat o‘zgarishlarini tasvirlaydi.',
    text: `3-sinf o‘quvchilari bahorgi ijodiy haftalikka tayyorgarlik ko‘rishayotgan edi. Ro‘zaxon tasviriy san’atga juda mehr qo‘ygani uchun «To‘rt fasl» turkumini chizishga ahd qildi.

U avval bahor gullari, keyin yozgi daryo, kuzgi oltin barglar va qishki qorli tog‘larni akvarel bo‘yoqlari bilan tasvirladi. Har bir suratda ranglar uyg‘unligi yaqqol sezilardi.

Kuz faslini chizishda bo‘yoqlar biroz yoyilib ketdi. Ro‘zaxon tushkunlikka tushmay, yoyilgan sariq va qizil tuslardan chiroyli quyosh botishi manzarasini yaratdi!

Maktab ko‘rgazmasida ustozlar uning topqirligi va tirishqoqligiga yuksak baho berishdi.`,
    targetWords: ['Ro‘zaxon', 'to‘rt', 'turkum', 'daryo', 'barglar', 'qorli', 'surat', 'ranglar'],
    vocabulary: [
      { word: 'Turkum', meaning: 'Bitta umumiy mavzuga birlashtirilgan bir nechta asar', soundHighlight: 'O‘rtasida R' },
      { word: 'Uyg‘unlik', meaning: 'Ranglar yoki qismlarning bir-biriga chiroyli mos kelishi', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Akvarel', meaning: 'Suvda eriydigan nozik rasm bo‘yog‘i', soundHighlight: 'O‘rtasida R' },
      { word: 'Topqirlik', meaning: 'Kutilmagan vaziyatda chiroyli yechim topa olish qobiliyati', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ro‘zaxon ijodiy haftalik uchun qanday mavzuda rasmlar chizdi?',
        options: ['«To‘rt fasl» manzaralari turkumini', 'Faqat hayvonlarni', 'Shahardagi mashinalarni'],
        correctIndex: 0,
        explanation: 'Ro‘zaxon bahor, yoz, kuz va qish manzaralaridan iborat «To‘rt fasl» turkumini chizdi.',
      },
      {
        id: 2,
        question: 'Kuz rasmini chizishda bo‘yoq yoyilib ketgach, Ro‘zaxon nima qildi?',
        options: ['Qog‘ozni tashlab yubordi', 'Yoyilgan tuslardan chiroyli quyosh botishi manzarasini yaratdi', 'Chizishni to‘xtatdi'],
        correctIndex: 1,
        explanation: 'Ro‘zaxon topqirlik qilib, yoyilgan sariq va qizil bo‘yoqlardan quyosh botishini yasadi.',
      },
      {
        id: 3,
        question: 'Ustozlar Ro‘zaxonning qaysi fazilatini yuqori baholashdi?',
        options: ['Topqirligi va tirishqoqligini', 'Tez yugurishini', 'Baland ovozini'],
        correctIndex: 0,
        explanation: 'Ko‘rgazmada ustozlar uning xatoni ijodga aylantirgan topqirligi va tirishqoqligini maqtashdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ro‘zaxon «To‘rt fasl» turkumini chizishga qaror qildi', emoji: '🎨' },
      { id: 2, order: 2, text: 'Kuz suratida bo‘yoqlar tasodifan yoyilib ketdi', emoji: '🍂' },
      { id: 3, order: 3, text: 'Yoyilgan ranglardan go‘zal quyosh botishini yaratdi', emoji: '🌅' },
      { id: 4, order: 4, text: 'Ko‘rgazmada topqirligi uchun yuksak baho oldi', emoji: '🖼️' },
    ],
    speakingPrompt: '«Ro‘zaxon», «turkum», «ranglar», «surat» va «topqirlik» so‘zlarida R tovushini aniq aytib, hikoyani so‘zlab bering.',
    moral: 'Kichik xatodan tushkunlikka tushmay, ijodiy yechim topish haqiqiy mahorat belgisidir.',
  },
  {
    id: 'g3-r-3',
    title: 'Bog‘bon bobo va anor ko‘chati',
    targetSound: 'R',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🌳',
    summary: 'Temur bobosining qadimiy bog‘ida anor ko‘chati ekib, daraxt qanday ildiz otishini o‘rganadi.',
    text: `Mart oyining iliq kunida Temur bobosi bilan bog‘ning bo‘sh qismiga yangi anor ko‘chati ekishga chiqdi.

Bobosi tuproqni chuqur kovlab, tagiga unumdor o‘g‘it soldi. «Qara, Temurjon, daraxtning ildizi qanchalik baquvvat bo‘lsa, shoxlari shunchalik serhosil bo‘ladi», dedi u.

Temur ko‘chatni tik ushlab turdi, bobosi esa atrofini yumshoq tuproq bilan berkitdi. Keyin birgalikda ariqcha ochib, ko‘chatga mo‘l suv qo‘yishdi.

Kuz kelganda yosh anor ko‘chati yaxshi tutib ketgani va yangi novdalar chiqargani ko‘rindi. Temur bu daraxtga «Mening birinchi anorim» deb mehr qo‘ydi.`,
    targetWords: ['Temur', 'mart', 'anor', 'tuproq', 'chuqur', 'unumdor', 'serhosil', 'ariqcha'],
    vocabulary: [
      { word: 'Unumdor', meaning: 'O‘simlik yaxshi o‘sishi uchun boy va foydali tuproq', soundHighlight: 'Oxirida R' },
      { word: 'Serhosil', meaning: 'Ko‘p va shirin meva beradigan', soundHighlight: 'O‘rtasida R' },
      { word: 'Tutib ketmoq', meaning: 'Yangi ekilgan ko‘chatning ildiz otib o‘sa boshlashi', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Baquvvat', meaning: 'Mustahkam va sog‘lom', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Temur bobosi bilan mart oyida qanday ko‘chat ekdi?',
        options: ['Anor ko‘chatini', 'Olma ko‘chatini', 'Terak ko‘chatini'],
        correctIndex: 0,
        explanation: 'Temur va bobosi bog‘ning bo‘sh qismiga yangi anor ko‘chati ekishdi.',
      },
      {
        id: 2,
        question: 'Bobosi serhosil daraxt haqida nima dedi?',
        options: ['Ildizi qanchalik baquvvat bo‘lsa, shoxlari shunchalik serhosil bo‘ladi', 'Suv quymasa ham o‘saveradi', 'Faqat qishda ekish kerak'],
        correctIndex: 0,
        explanation: 'Bobosi daraxtning ildizi baquvvat bo‘lsagina shoxlari serhosil bo‘lishini tushuntirdi.',
      },
      {
        id: 3,
        question: 'Kuzga kelib yosh ko‘chatda qanday o‘zgarish bo‘ldi?',
        options: ['Yaxshi tutib ketib, yangi novdalar chiqardi', 'Qurib qoldi', 'Boshqa joyga ko‘chirildi'],
        correctIndex: 0,
        explanation: 'Yaxshi parvarish tufayli ko‘chat ildiz otib, yangi novdalar chiqardi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Temur bobosi bilan bog‘da chuqur kovlab o‘g‘it soldi', emoji: '⛏️' },
      { id: 2, order: 2, text: 'Yosh anor ko‘chatini tik qilib tuproqqa ekishdi', emoji: '🌱' },
      { id: 3, order: 3, text: 'Ariqcha ochib ko‘chatga mo‘l suv qo‘yishdi', emoji: '💧' },
      { id: 4, order: 4, text: 'Kuzda ko‘chat tutib ketib yangi novdalar chiqardi', emoji: '🌿' },
    ],
    speakingPrompt: '«Temur», «anor», «tuproq», «unumdor» va «serhosil» so‘zlarida R tovushini tiniq ayting.',
    moral: 'Ilm ham xuddi daraxtga o‘xshaydi: poydevori mustahkam bo‘lsa, mevasi shirin bo‘ladi.',
  },
  {
    id: 'g3-r-4',
    title: 'Radiouzel va maktab yangiliklari',
    targetSound: 'R',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🎙️',
    summary: 'Nodirbek maktab radiosida ilk bor boshlovchi bo‘lib, hayajonini yengib barcha yangiliklarni ravon o‘qib beradi.',
    text: `Maktabda har juma kuni katta tanaffusda «Yosh suxandon» maktab radiosi eshittiriladi. Bu hafta 3-sinf nomidan Nodirbek tanlandi.

Eshittirish boshlanishidan oldin Nodirbek biroz hayajonlandi. Ustoz unga chuqur nafas olishni va har bir harfni, ayniqsa R tovushini shoshilmasdan dona-dona aytishni eslatdi.

Mikrofon chirog‘i yongach, Nodirbek tiniq va jarangdor ovozda boshladi: «Assalomu alaykum, qadrli ustozlar va o‘rtoqlar! Maktabimiz sport va kitobxonlik yangiliklarini tinglang!»

Eshittirish yakunlangach, barcha sinfdoshlari Nodirbekni tabriklashdi. U o‘z nutqiga bo‘lgan ishonchni yanada mustahkamladi.`,
    targetWords: ['Nodirbek', 'radio', 'harf', 'jarangdor', 'qadrli', 'ustozlar', 'o‘rtoqlar', 'sport'],
    vocabulary: [
      { word: 'Suxandon', meaning: 'Radio yoki televideniyeda yangilik o‘quvchi boshlovchi', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Eshittirish', meaning: 'Radio orqali tinglovchilarga uzatiladigan dastur', soundHighlight: 'O‘rtasida R' },
      { word: 'Qadrli', meaning: 'Hurmatli va aziz kishilarga murojaat so‘zi', soundHighlight: 'O‘rtasida R' },
      { word: 'Jarangdor', meaning: 'Aniq, yoqimli va uzoqdan yaxshi eshitiladigan ovoz', soundHighlight: 'O‘rtasida va oxirida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Nodirbek juma kuni maktabda qanday mas’uliyatli vazifani bajardi?',
        options: ['«Yosh suxandon» maktab radiosida boshlovchi bo‘ldi', 'Futbol hakami bo‘ldi', 'Kutubxona navbatchisi bo‘ldi'],
        correctIndex: 0,
        explanation: 'Nodirbek 3-sinf nomidan maktab radiosida yangiliklarni o‘qib berdi.',
      },
      {
        id: 2,
        question: 'Hayajonni yengish uchun ustoz Nodirbekka nima maslahat berdi?',
        options: ['Chuqur nafas olish va harflarni shoshilmasdan dona-dona aytishni', 'Juda tez o‘qib tugatishni', 'Past ovozda gapirishni'],
        correctIndex: 0,
        explanation: 'Ustoz chuqur nafas olib, har bir tovushni shoshilmasdan aniq aytishni tavsiya qildi.',
      },
      {
        id: 3,
        question: 'Eshittirishdan keyin Nodirbek o‘zida qanday o‘zgarish sezdi?',
        options: ['O‘z nutqiga bo‘lgan ishonchi yanada mustahkamlandi', 'Boshqa o‘qimaslikka qaror qildi', 'Charchab uxlab qoldi'],
        correctIndex: 0,
        explanation: 'Muvaffaqiyatli chiqish va tabriklar Nodirbekning o‘ziga ishonchini oshirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Nodirbek maktab radiosiga boshlovchi qilib tanlandi', emoji: '📢' },
      { id: 2, order: 2, text: 'Ustoz unga chuqur nafas olib ravon o‘qishni o‘rgatdi', emoji: '👩‍🏫' },
      { id: 3, order: 3, text: 'Mikrofon qarshisida yangiliklarni jarangdor o‘qib berdi', emoji: '🎙️' },
      { id: 4, order: 4, text: 'Sinfdoshlari tabriklab, Nodirbekning ishonchi oshdi', emoji: '👏' },
    ],
    speakingPrompt: '«Nodirbek», «radio», «jarangdor», «qadrli» va «o‘rtoqlar» so‘zlarida R tovushini aniq ayting.',
    moral: 'Tiniq nutq va to‘g‘ri nafas olish hayajonni yengib, chiroyli so‘zlashga yordam beradi.',
  },

  // ===================== 3-SINF: L TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g3-l-2',
    title: 'Lobar va ipak qurtlari',
    targetSound: 'L',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🧵',
    summary: 'Lobar buvisining uyida tut barglari bilan boqiladigan ipak qurtlari qanday qilib oq pilla o‘rashini kuzatadi.',
    text: `Bahor oxirida Lobar qishloqdagi buvisinikiga bordi. Uyning salqin ayvonida oq ipak qurtlari ko‘m-ko‘k tut barglarini shitirlatib yeyishayotgan edi.

Lobar har kuni bobosi bilan tut daraxtidan yangi, toza barglar keltirib berardi. Buvisi aytdiki, ipak qurtlari faqat pokiza va quruq tut bargini yoqtiradi.

Oradan bir necha hafta o‘tib, ajoyib mo‘jiza sodir bo‘ldi: qurtlar o‘z atrofida oppoq, mayin ipak tolalaridan pilla o‘ray boshlashdi!

Lobar milliyligimiz ramzi bo‘lgan atlas va adras matolari aynan shu mayin pilla tolalaridan to‘qilishini bilib juda hayratlandi.`,
    targetWords: ['Lobar', 'salqin', 'pillalar', 'tolalar', 'atlas', 'milliy', 'qishloq', 'to‘qilishini'],
    vocabulary: [
      { word: 'Pilla', meaning: 'Ipak qurtining o‘z atrofida o‘raydigan oppoq ipak g‘ilofi', soundHighlight: 'O‘rtasida L' },
      { word: 'Tola', meaning: 'Matoni to‘qish uchun ishlatiladigan juda ingichka ip', soundHighlight: 'O‘rtasida L' },
      { word: 'Atlas', meaning: 'Yorqin naqshli va mayin o‘zbek milliy ipak matosi', soundHighlight: 'O‘rtasida L' },
      { word: 'Mo‘jiza', meaning: 'Kishini juda hayratga soladigan ajoyib hodisa', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ipak qurtlari qaysi daraxtning bargi bilan boqiladi?',
        options: ['Tut daraxtining pokiza bargi bilan', 'Olma bargi bilan', 'Archa ignasi bilan'],
        correctIndex: 0,
        explanation: 'Ipak qurtlari faqat toza va quruq tut barglarini yeydi.',
      },
      {
        id: 2,
        question: 'Bir necha hafta o‘tgach ipak qurtlari nima qila boshladi?',
        options: ['Uchib ketishdi', 'O‘z atrofida oppoq ipak pilla o‘ray boshlashdi', 'Yerga kirib ketishdi'],
        correctIndex: 1,
        explanation: 'Qurtlar o‘z atrofida mayin ipak tolalaridan oppoq pilla o‘radi.',
      },
      {
        id: 3,
        question: 'Pilla tolalaridan qaysi milliy matolar to‘qiladi?',
        options: ['Atlas va adras matolari', 'Faqat jun gilam', 'Qog‘oz'],
        correctIndex: 0,
        explanation: 'Milliy atlas va adras matolari aynan pilla ipak tolalaridan to‘qiladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Lobar bahorda qishloqdagi buvisinikiga bordi', emoji: '🏡' },
      { id: 2, order: 2, text: 'Ipak qurtlariga toza tut barglarini keltirib berdi', emoji: '🍃' },
      { id: 3, order: 3, text: 'Qurtlar mayin ipak tolalaridan oppoq pilla o‘radi', emoji: '🧵' },
      { id: 4, order: 4, text: 'Lobar atlas va adras matolari sirini bilib oldi', emoji: '✨' },
    ],
    speakingPrompt: '«Lobar», «pilla», «tola» va «atlas» so‘zlarida L tovushini aniq talaffuz qilib hikoyani ayting.',
    moral: 'Milliy hunarmandchilik va tabiat mo‘jizalarini o‘rganish ona yurtga muhabbatni oshiradi.',
  },
  {
    id: 'g3-l-3',
    title: 'Salomatlik va sport maydoni',
    targetSound: 'L',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '⚽',
    summary: 'Jaloliddin va sinfdoshlari maktab stadionida estafeta musobaqasida jamoaviy birdamlik tufayli g‘alaba qozonishadi.',
    text: `Jismoniy tarbiya darsida 3-sinflar o‘rtasida quvnoq estafeta musobaqasi o‘tkazildi. Jaloliddin o‘z jamoasining sardori etib saylandi.

Musobaqada to‘siqlardan sakrash, koptokni halqaga tushirish va estafeta tayoqchasini tez uzatish shartlari bor edi. Boshida raqib jamoa biroz oldinga o‘tib oldi.

Jaloliddin do‘stlariga dalda berdi: «Shoshilib xato qilmaylik, bir-birimizni qo‘llab-quvvatlasak albatta yetib olamiz!»

Oxirgi bosqichda Nilufar va Jaloliddin tayoqchani juda aniq uzatib, marraga birinchi bo‘lib yetib kelishdi. Jamoa ahilligi g‘alaba keltirdi!`,
    targetWords: ['Jaloliddin', 'halqa', 'dalda', 'qo‘llab', 'Nilufar', 'salomatlik', 'g‘alaba', 'ahillik'],
    vocabulary: [
      { word: 'Estafeta', meaning: 'Jamoa a’zolari navbatma-navbat yugurib bellashadigan sport o‘yini', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Halqa', meaning: 'Koptok tushiriladigan aylana sport nishoni', soundHighlight: 'O‘rtasida L' },
      { word: 'Marra', meaning: 'Yugurish musobaqasining yakuniy chizig‘i', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Ahillik', meaning: 'Jamoaning bir-birini tushunib, hamjihat harakat qilishi', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Jaloliddin musobaqada qaysi vazifani bajardi?',
        options: ['O‘z jamoasining sardori bo‘ldi', 'Faqat tomoshabin bo‘ldi', 'Hisob yozib turdi'],
        correctIndex: 0,
        explanation: 'Jaloliddin estafeta musobaqasida o‘z jamoasining sardori etib saylandi.',
      },
      {
        id: 2,
        question: 'Raqib jamoa oldinga o‘tib olganda Jaloliddin nima dedi?',
        options: ['Shoshilmay, bir-birimizni qo‘llab-quvvatlasak albatta yetib olamiz', 'O‘yinni to‘xtatamiz', 'Yugurish foydasiz'],
        correctIndex: 0,
        explanation: 'Jaloliddin jamoasiga dalda berib, xato qilmasdan hamjihat harakat qilishga chaqirdi.',
      },
      {
        id: 3,
        question: 'Jamoaga g‘alaba keltirgan asosiy omil nima bo‘ldi?',
        options: ['Ahillik va aniq hamkorlik', 'Faqat bitta bolaning yugurishi', 'Tasodif'],
        correctIndex: 0,
        explanation: 'Bir-birini qo‘llab-quvvatlash va tayoqchani aniq uzatish jamoaga g‘alaba keltirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '3-sinflar o‘rtasida quvnoq estafeta musobaqasi boshlandi', emoji: '🏟️' },
      { id: 2, order: 2, text: 'Boshida raqib jamoa biroz oldinga chiqib oldi', emoji: '🏃' },
      { id: 3, order: 3, text: 'Jaloliddin do‘stlariga ishonch va dalda berdi', emoji: '🤝' },
      { id: 4, order: 4, text: 'Jamoa ahilligi tufayli marraga birinchi yetib kelishdi', emoji: '🏆' },
    ],
    speakingPrompt: '«Jaloliddin», «halqa», «Nilufar», «g‘alaba» va «ahillik» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Sport sog‘liqni mustahkamlaydi, jamoaviy birdamlik esa eng qiyin marrani ham zabt etadi.',
  },
  {
    id: 'g3-l-4',
    title: 'Lolaqizg‘aldoq va tog‘ sayri',
    targetSound: 'L',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🌺',
    summary: 'Malika sinfdoshlari bilan bahorgi tog‘ etagiga sayrga chiqib, yovvoyi gullarni uzmasdan suratga olishni targ‘ib qiladi.',
    text: `May oyida 3-sinf o‘quvchilari ustozlari bilan tog‘ etagidagi keng adirga sayrga chiqishdi. Butun adir qip-qizil lolaqizg‘aldoqlar gilami bilan qoplangan edi.

Ba’zi bolalar chiroyli gullardan dasta yasamoqchi bo‘lishdi. Shunda Malika dedi: «Bolalar, uzilgan lolaqizg‘aldoq bir necha daqiqada so‘lib qoladi. Keling, ularni uzmay, xotira uchun suratga olamiz!»

Ustoz Malikani qo‘llab-quvvatladi va lolaqizg‘aldoqlarning urug‘lari kelasi bahorda yana shunday go‘zal adir yaratishini tushuntirdi.

Bolalar gulzorni asrab-avaylab sayr qilishdi va sinfda «Tabiatni asrang» nomli fotoko‘rgazma tashkil etishdi.`,
    targetWords: ['Malika', 'lolaqizg‘aldoq', 'gilam', 'so‘lib', 'qo‘llab', 'bolalar', 'gulzor', 'kelasi'],
    vocabulary: [
      { word: 'Lolaqizg‘aldoq', meaning: 'Bahorda adir va dalalarda ochiladigan nozik qizil gul', soundHighlight: 'Boshida va o‘rtasida L' },
      { word: 'Adir', meaning: 'Tog‘ etagidagi keng qir-tepalik yerlar', soundHighlight: 'L tovushi yo‘q' },
      { word: 'So‘lish', meaning: 'Uzilgan gulning tezda qurib qolishi', soundHighlight: 'O‘rtasida L' },
      { word: 'Fotoko‘rgazma', meaning: 'Olingan chiroyli fotosuratlar namoyishi', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bolalar may oyida sayrga chiqqan adir qanday gullar bilan qoplangan edi?',
        options: ['Qip-qizil lolaqizg‘aldoqlar bilan', 'Faqat oq atirgullar bilan', 'Kungaboqarlar bilan'],
        correctIndex: 0,
        explanation: 'Butun adir bahorgi qip-qizil lolaqizg‘aldoqlar bilan gilamdek qoplangan edi.',
      },
      {
        id: 2,
        question: 'Malika gullarni uzmaslik uchun qanday oqilona taklif berdi?',
        options: ['Ularni uzmay, xotira uchun suratga olishni taklif qildi', 'Adirga kirmaslikni aytdi', 'Faqat bittadan uzishni aytdi'],
        correctIndex: 0,
        explanation: 'Malika uzilgan gul tez so‘lib qolishini aytib, uni suratga olishni taklif etdi.',
      },
      {
        id: 3,
        question: 'Sayrdan so‘ng bolalar sinfda nima tashkil etishdi?',
        options: ['«Tabiatni asrang» nomli fotoko‘rgazma', 'Shaxmat musobaqasi', 'Musiqa kechasi'],
        correctIndex: 0,
        explanation: 'Bolalar olgan suratlari asosida sinfda fotoko‘rgazma tashkil qilishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '3-sinf o‘quvchilari bahorgi adirga sayrga chiqishdi', emoji: '⛰️' },
      { id: 2, order: 2, text: 'Adir qizil lolaqizg‘aldoqlar bilan qoplanganini ko‘rishdi', emoji: '🌺' },
      { id: 3, order: 3, text: 'Malika gullarni uzmasdan suratga olishni taklif qildi', emoji: '📷' },
      { id: 4, order: 4, text: 'Sinfda «Tabiatni asrang» fotoko‘rgazmasini ochishdi', emoji: '🖼️' },
    ],
    speakingPrompt: '«Malika», «lolaqizg‘aldoq», «so‘lib» va «qo‘llab» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Tabiat go‘zalligini uzib emas, asrab va kuzatib bahramand bo‘lish haqiqiy madaniyatdir.',
  },

  // ===================== 3-SINF: SH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g3-sh-2',
    title: 'Shoshilinch yordam va mehr',
    targetSound: 'SH',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🕊️',
    summary: 'Shermuhammad maktab bog‘ida qanoti lat yegan kabutarni topib, veterinar yordamida uni yana osmonga uchiradi.',
    text: `Kuzgi shamolli kunda Shermuhammad maktab bog‘idan o‘tayotib, daraxt tagida ucholmay turgan oq kabutarni ko‘rib qoldi.

Kabutarning o‘ng qanoti shoxga tegib biroz shikastlangan edi. Shermuhammad shoshilmasdan, uni qo‘rqitmay yumshoq ro‘molchaga o‘rab oldi va ustozi bilan mahalladagi hayvonlar shifoxonasiga olib bordi.

Veterinar shifokor kabutarning qanotini bog‘lab, bir necha kun issiq joyda parvarish qilishni tayinladi. Shermuhammad har kuni unga toza suv va don berib turdi.

Bir haftadan so‘ng kabutar butunlay tuzalib, Shermuhammadning kaftidan keng osmonga parvoz qildi.`,
    targetWords: ['Shermuhammad', 'shamolli', 'shikastlangan', 'shoshilmasdan', 'yumshoq', 'shifoxona', 'shifokor'],
    vocabulary: [
      { word: 'Shifoxona', meaning: 'Bemorlar yoki jonivorlar davolanadigan maskan', soundHighlight: 'Boshida SH' },
      { word: 'Shikastlanish', meaning: 'Yaralanish yoki lat yeyish holati', soundHighlight: 'Boshida va oxirida SH' },
      { word: 'Veterinar', meaning: 'Hayvonlar va qushlarni davolovchi shifokor', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Parvarish', meaning: 'G‘amxo‘rlik bilan boqish va asrash', soundHighlight: 'Oxirida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shermuhammad maktab bog‘ida qaysi qushni topib oldi?',
        options: ['Qanoti shikastlangan oq kabutarni', 'Burgutni', 'O‘rdakni'],
        correctIndex: 0,
        explanation: 'Shermuhammad daraxt tagida qanoti lat yegan oq kabutarni topdi.',
      },
      {
        id: 2,
        question: 'Shermuhammad kabutarni qayerga olib bordi?',
        options: ['Hayvonlar shifoxonasiga (veterinar yoniga)', 'Bozorga', 'Sinf xonasiga'],
        correctIndex: 0,
        explanation: 'U ustozi bilan birga kabutarni hayvonlar shifoxonasiga olib bordi.',
      },
      {
        id: 3,
        question: 'Bir haftalik parvarishdan keyin nima sodir bo‘ldi?',
        options: ['Kabutar tuzalib keng osmonga parvoz qildi', 'Kabutar qafasda qoldi', 'Yana shamolladi'],
        correctIndex: 0,
        explanation: 'Yaxshi parvarish tufayli kabutar butunlay tuzalib osmonga uchib ketdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shermuhammad bog‘da qanoti shikastlangan kabutarni topdi', emoji: '🕊️' },
      { id: 2, order: 2, text: 'Uni ehtiyotlab hayvonlar shifoxonasiga olib bordi', emoji: '🩺' },
      { id: 3, order: 3, text: 'Bir hafta davomida suv va don berib parvarish qildi', emoji: '🌾' },
      { id: 4, order: 4, text: 'Tuzalgan kabutar kaftidan osmonga parvoz qildi', emoji: '🌤️' },
    ],
    speakingPrompt: '«Shermuhammad», «shifoxona», «shoshilmasdan» va «parvarish» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Ojiz jonzotga vaqtida ko‘rsatilgan yordam bir hayotni saqlab qoladi.',
  },
  {
    id: 'g3-sh-3',
    title: 'Shahriston sharsharasi sarguzashti',
    targetSound: 'SH',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🏞️',
    summary: 'Shamshod oilasi bilan tog‘ qo‘ynidagi shoshqin sharsharaga sayohat qilib, suvning tabiatdagi aylanishini o‘rganadi.',
    text: `Yozgi ta’tilda Shamshod ota-onasi bilan tog‘lar bag‘ridagi mashhur sharsharaga bordi. Uzoqdanoq suvning shoshqin shovullashi eshitilib turardi.

Baland qoyadan otilib tushayotgan tiniq suv quyosh nurida mayda tomchilarga sachrab, salqin shabada hosil qilardi. Shamshod bu go‘zal manzaradan ko‘z uza olmadi.

Otasi unga tog‘ qorlari yozda erib, avval sharshara va soylarga, so‘ng keng daryolarga qo‘shilib ekinzorlarni sug‘orishini tushuntirdi.

Shamshod sayohatdan qaytgach, tabiatshunoslik darsida suvning tabiatdagi aylanishi haqida chiroyli hikoya qilib berdi.`,
    targetWords: ['Shamshod', 'mashhur', 'sharshara', 'shoshqin', 'shovullashi', 'tushayotgan', 'tabiatshunoslik'],
    vocabulary: [
      { word: 'Sharshara', meaning: 'Suvning baland qoyadan pastga shiddat bilan otilib tushishi', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Shoshqin', meaning: 'Juda tez va kuchli oqadigan', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Tabiatshunoslik', meaning: 'Tabiat va uning qonunlarini o‘rgatuvchi maktab fani', soundHighlight: 'O‘rtasida SH' },
      { word: 'Mashhur', meaning: 'Ko‘pchilikka tanilgan, nomi chiqqan', soundHighlight: 'O‘rtasida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shamshod yozgi ta’tilda ota-onasi bilan qayerga bordi?',
        options: ['Tog‘lar bag‘ridagi mashhur sharsharaga', 'Sahroga', 'Muzeyga'],
        correctIndex: 0,
        explanation: 'Shamshod oilasi bilan tog‘lar bag‘ridagi shoshqin sharsharaga sayohat qildi.',
      },
      {
        id: 2,
        question: 'Otasi sharshara va soylar suvi qayerdan hosil bo‘lishini tushuntirdi?',
        options: ['Tog‘ qorlari yozda erishidan', 'Faqat quduqdan', 'Dengizdan'],
        correctIndex: 0,
        explanation: 'Otasi tog‘ qorlari erib sharshara va soylarga, so‘ng daryolarga qo‘shilishini aytdi.',
      },
      {
        id: 3,
        question: 'Shamshod bu bilimlarini maktabda qaysi darsda so‘zlab berdi?',
        options: ['Tabiatshunoslik darsida', 'Matematika darsida', 'Musiqa darsida'],
        correctIndex: 0,
        explanation: 'Shamshod tabiatshunoslik darsida suvning aylanishi haqida qiziqarli gapirib berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shamshod oilasi bilan tog‘dagi sharsharaga bordi', emoji: '⛰️' },
      { id: 2, order: 2, text: 'Baland qoyadan shovullab tushayotgan suvni tomosha qildi', emoji: '🏞️' },
      { id: 3, order: 3, text: 'Otasi tog‘ qorlari va daryolar haqida tushuntirdi', emoji: '💧' },
      { id: 4, order: 4, text: 'Maktabda tabiatshunoslik darsida hikoya qilib berdi', emoji: '🏫' },
    ],
    speakingPrompt: '«Shamshod», «sharshara», «shoshqin» va «tabiatshunoslik» so‘zlarida SH tovushini aniq talaffuz qiling.',
    moral: 'Sayohatlar nafaqat hordiq, balki tabiat qonunlarini jonli o‘rganish maktabidir.',
  },
  {
    id: 'g3-sh-4',
    title: 'Shohona bog‘ning yosh bog‘bonlari',
    targetSound: 'SH',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🪴',
    summary: 'Shohsanam va sinfdoshlari sinf derazasi tokchasida kichik yashil burchak yaratib, gullarni navbat bilan parvarishlashadi.',
    text: `Qish kunlarida xona ichi yanada fayzli bo‘lishi uchun 3-sinf o‘quvchilari «Yashil burchak» loyihasini boshlashdi.

Shohsanam uyidan bitta gultuvakda chiroyli binafsha olib keldi. Boshqa bolalar esa kaktus, yalpiz va chiroyli xona gullarini keltirishdi.

Bolalar maxsus navbatchilik jadvali tuzishdi: kim suv quyadi, kim barglardagi changni artadi, kim esa quyosh nuriga qarab tuvaklarni burib turadi.

Bahorga kelib gullar shunchalik chiroyli ochilib ketdiki, ularning sinfi maktabdagi eng shinam va yashil xona deb tan olindi.`,
    targetWords: ['Shohsanam', 'yashil', 'boshlashdi', 'boshqa', 'shunchalik', 'shinam', 'qish'],
    vocabulary: [
      { word: 'Gultuvak', meaning: 'Xona gullari ekiladigan sopol yoki plastik idish', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Loyiha', meaning: 'Aniq maqsad va reja bilan amalga oshiriladigan ish', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Shinam', meaning: 'Yorug‘, ozoda va ko‘ngilga yoqadigan xona', soundHighlight: 'Boshida SH' },
      { word: 'Navbatchilik', meaning: 'Vazifani kelishilgan tartibda galma-gal bajarish', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: '3-sinf o‘quvchilari qishda qanday loyihani boshlashdi?',
        options: ['«Yashil burchak» loyihasini', '«Qor haykal» loyihasini', '«Tezkor yugurish» loyihasini'],
        correctIndex: 0,
        explanation: 'O‘quvchilar sinfni bezash va gullar o‘stirish uchun «Yashil burchak» loyihasini boshlashdi.',
      },
      {
        id: 2,
        question: 'Shohsanam uyidan sinfga qaysi gulni olib keldi?',
        options: ['Binafsha gulini', 'Lola gulini', 'Atirgulni'],
        correctIndex: 0,
        explanation: 'Shohsanam gultuvakda chiroyli binafsha gulini olib keldi.',
      },
      {
        id: 3,
        question: 'Gullar yaxshi o‘sishi uchun bolalar nima tuzishdi?',
        options: ['Maxsus navbatchilik jadvali', 'Rasm daftari', 'Savat'],
        correctIndex: 0,
        explanation: 'Bolalar suv quyish va barglarni artish uchun navbatchilik jadvali tuzishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '3-sinfda «Yashil burchak» loyihasi boshlandi', emoji: '🪴' },
      { id: 2, order: 2, text: 'Shohsanam va do‘stlari turli xona gullarini keltirishdi', emoji: '🌸' },
      { id: 3, order: 3, text: 'Gullar parvarishi uchun navbatchilik jadvali tuzildi', emoji: '📋' },
      { id: 4, order: 4, text: 'Sinf maktabdagi eng shinam va yashil xona deb tan olindi', emoji: '🏆' },
    ],
    speakingPrompt: '«Shohsanam», «yashil», «boshlashdi» va «shinam» so‘zlarida SH tovushini aniq talaffuz qiling.',
    moral: 'Tartibli navbatchilik va umumiy mehnat sinf muhitini yanada go‘zal qiladi.',
  },

  // ===================== 3-SINF: S TOVUSHI (4 ta) =====================
  {
    id: 'g3-s-1',
    title: 'Sehrli so‘zlar mamlakati',
    targetSound: 'S',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '💬',
    summary: 'Suhrobbek sinfda o‘tkazilgan «Xushmuomalalik haftaligi»da shirin so‘zning kuchi qanchalik katta ekanini sinab ko‘radi.',
    text: `Maktabda «Xushmuomalalik haftaligi» boshlandi. Ustoz doskaga to‘rtta sehrli so‘zni yozib qo‘ydi: «Assalomu alaykum», «Rahmat», «Iltimos» va «Uzr».

Suhrobbek o‘sha kuni har bir odam bilan samimiy salomlashishga qaror qildi. U maktab qorovuliga salom berdi, kutubxonachidan kitob so‘raganda «Iltimos» dedi, tanaffusda bexosdan turtib yuborgan sinfdoshidan «Uzr» so‘radi.

Kechqurun Suhrobbek hayrat bilan payqadiki, bugun atrofdagi barcha insonlar unga tabassum bilan javob qaytaribdi!

Onasi jilmayib dedi: «Shirin va samimiy so‘z — har qanday qalbning eshigini ochadigan oltin kalitdir».`,
    targetWords: ['Suhrobbek', 'sehrli', 'so‘z', 'salom', 'samimiy', 'sinfdosh', 'tabassum', 'iltimos'],
    vocabulary: [
      { word: 'Xushmuomalalik', meaning: 'Odamlar bilan muloyim, odobli va hurmat bilan gaplashish', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Samimiy', meaning: 'Chin yurakdan, iliq va ochiqko‘ngil', soundHighlight: 'Boshida S' },
      { word: 'Tabassum', meaning: 'Yuzdagi iliq va mehrli jilmayish', soundHighlight: 'O‘rtasida S' },
      { word: 'Iltimos', meaning: 'Biror narsani odob bilan so‘rash so‘zi', soundHighlight: 'Oxirida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ustoz doskaga nechta «sehrli» odob so‘zini yozdi?',
        options: ['Ikkita', 'To‘rtta', 'O‘nta'],
        correctIndex: 1,
        explanation: 'Ustoz «Assalomu alaykum», «Rahmat», «Iltimos» va «Uzr» degan to‘rtta so‘zni yozdi.',
      },
      {
        id: 2,
        question: 'Suhrobbek bexosdan turtib yuborgan sinfdoshiga nima dedi?',
        options: ['«Uzr» so‘radi', 'Indamay ketdi', 'Shoshilib yugurdi'],
        correctIndex: 0,
        explanation: 'Suhrobbek odob bilan sinfdoshidan «Uzr» so‘radi.',
      },
      {
        id: 3,
        question: 'Onasi shirin va samimiy so‘zni nimaga o‘xshatdi?',
        options: ['Har qanday qalb eshigini ochadigan oltin kalitga', 'Katta kitobga', 'Yorug‘ chiroqqa'],
        correctIndex: 0,
        explanation: 'Onasi samimiy so‘zni har qanday qalb eshigini ochadigan oltin kalitga o‘xshatdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktabda «Xushmuomalalik haftaligi» boshlandi', emoji: '🏫' },
      { id: 2, order: 2, text: 'Suhrobbek hamma bilan samimiy salomlashib muomala qildi', emoji: '💬' },
      { id: 3, order: 3, text: 'Atrofdagi barcha insonlar unga iliq tabassum qildi', emoji: '😊' },
      { id: 4, order: 4, text: 'Onasi shirin so‘zning oltin kalit ekanini tushuntirdi', emoji: '🔑' },
    ],
    speakingPrompt: '«Suhrobbek», «sehrli», «samimiy», «salom» va «tabassum» so‘zlarida S tovushini tiniq ayting.',
    moral: 'Xushmuomalalik va shirin so‘z odamlar o‘rtasida hurmat va mehr uyg‘otadi.',
  },
  {
    id: 'g3-s-2',
    title: 'Sayyoralar maketi va sinf loyihasi',
    targetSound: 'S',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🪐',
    summary: 'Sanobar va Saidbek plastilindan Quyosh tizimi sayyoralarining maketini yasab, Saturn halqalari haqida ma’lumot berishadi.',
    text: `Tabiatshunoslik darsida o‘quvchilar Quyosh tizimi mavzusini o‘rganishdi. Sanobar va Saidbek birgalikda kichik sayyoralar maketini yasashga kelishib olishdi.

Ular sariq plastilindan Quyoshni, moviy va yashildan Yerni, qizg‘ish rangdan esa Marsni yasashdi. Eng qizig‘i — Saturn sayyorasining atrofiga yupqa qog‘ozdan aylanma halqa o‘rnatishdi!

Sinf oldida chiqish qilar ekan, Sanobar tushuntirdi: «Barcha sakkizta sayyora Quyosh atrofida o‘z yo‘lagidan tinmay aylanadi».

Sinfdoshlari maketni yaqindan ko‘rib, koinot haqida ko‘plab yangi savollar berishdi.`,
    targetWords: ['Sanobar', 'Saidbek', 'sayyoralar', 'Saturn', 'sakkizta', 'sariq', 'sinfdoshlari'],
    vocabulary: [
      { word: 'Sayyora', meaning: 'Quyosh atrofida aylanadigan ulkan osmon jismi', soundHighlight: 'Boshida S' },
      { word: 'Maket', meaning: 'Biror narsaning kichraytirilgan ko‘rgazmali modeli', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Saturn', meaning: 'Atrofida muz va toshlardan iborat halqalari bor sayyora', soundHighlight: 'Boshida S' },
      { word: 'Plastilin', meaning: 'Turli shakllar yasash uchun yumshoq ijodiy material', soundHighlight: 'O‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sanobar va Saidbek nimaning maketini yasashdi?',
        options: ['Quyosh tizimi sayyoralarining maketini', 'Katta kemaning', 'Temir yo‘lning'],
        correctIndex: 0,
        explanation: 'Ular tabiatshunoslik darsi uchun Quyosh tizimi sayyoralarining maketini yasashdi.',
      },
      {
        id: 2,
        question: 'Ular Saturn sayyorasining atrofiga nima o‘rnatishdi?',
        options: ['Yupqa qog‘ozdan aylanma halqa', 'Yulduzcha', 'Ip'],
        correctIndex: 0,
        explanation: 'Saturn halqalari bilan ajralib turgani uchun qog‘ozdan aylanma halqa o‘rnatishdi.',
      },
      {
        id: 3,
        question: 'Quyosh atrofida nechta asosiy sayyora aylanadi?',
        options: ['Sakkizta', 'Uchta', 'O‘n beshta'],
        correctIndex: 0,
        explanation: 'Sanobar barcha sakkizta sayyora Quyosh atrofida aylanishini tushuntirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Sanobar va Saidbek sayyoralar maketini yasashga kelishdi', emoji: '💡' },
      { id: 2, order: 2, text: 'Plastilindan Quyosh, Yer va boshqa sayyoralarni yasashdi', emoji: '🌍' },
      { id: 3, order: 3, text: 'Saturn sayyorasiga chiroyli halqa o‘rnatishdi', emoji: '🪐' },
      { id: 4, order: 4, text: 'Sinf oldida chiqish qilib qiziqarli ma’lumot berishdi', emoji: '🎓' },
    ],
    speakingPrompt: '«Sanobar», «Saidbek», «sayyora», «Saturn» va «sakkizta» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'Bilimni amaliy maket orqali o‘rganish murakkab mavzuni ham oson va qiziqarli qiladi.',
  },
  {
    id: 'g3-s-3',
    title: 'Saxovatli kuz va sabzavot yarmarkasi',
    targetSound: 'S',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🥕',
    summary: 'Maktabdagi «Oltin kuz» yarmarkasida Sevinch va do‘stlari meva-sabzavotlar foydasi haqida topishmoqlar o‘ynashadi.',
    text: `Oktabr oyida maktab hovlisida «Oltin kuz» meva-sabzavot yarmarkasi o‘tkazildi. 3-sinf stoli yangi uzilgan sabzi, sarimsoq, olma va anorlar bilan bezatildi.

Sevinch xaridorlar uchun qiziqarli topishmoqlar o‘ylab topdi: «Yerga yashiringan sariq qiz, sochlari yashil — bu nima?» Kichik bolalar darhol «Sabzi!» deb topishdi.

Yarmarkada yig‘ilgan mablag‘ evaziga bolalar maktab hovlisidagi qushxonalar uchun qishki don sotib olishga kelishishdi.

Kuzgi saxovat tadbiri barcha o‘quvchilarga ham quvonch, ham foydali bilim ulashdi.`,
    targetWords: ['Sevinch', 'sabzavot', 'sabzi', 'sarimsoq', 'sariq', 'saxovat', 'sotib', 'stoli'],
    vocabulary: [
      { word: 'Yarmarka', meaning: 'Bayramona ko‘rgazma va savdo tadbiri', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Saxovat', meaning: 'Yaxshilik va mehr bilan boshqalarga foyda keltirish', soundHighlight: 'Boshida S' },
      { word: 'Topishmoq', meaning: 'Aql va topqirlikni sinovchi qiziqarli savol', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Sarimsoq', meaning: 'Sog‘liqni mustahkamlovchi foydali sabzavot', soundHighlight: 'Boshida va o‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Sevinch aytgan topishmoqning javobi qaysi sabzavot edi?',
        options: ['Sabzi', 'Kartoshka', 'Karam'],
        correctIndex: 0,
        explanation: 'Yerga yashiringan sariq ildizli va yashil bargli sabzavot — sabzi.',
      },
      {
        id: 2,
        question: 'Bolalar yarmarkadan tushgan mablag‘ni nimaga sarflashga kelishishdi?',
        options: ['Qushxonalar uchun qishki don sotib olishga', 'O‘yinchoq olishga', 'Shirinlik olishga'],
        correctIndex: 0,
        explanation: 'Bolalar qushlarga qishda yordam berish uchun don sotib olishga qaror qilishdi.',
      },
      {
        id: 3,
        question: '«Oltin kuz» yarmarkasi qaysi oyda o‘tkazildi?',
        options: ['Oktabr oyida', 'Yanvar oyida', 'Iyun oyida'],
        correctIndex: 0,
        explanation: 'Tadbir kuz o‘rtasida — oktabr oyida maktab hovlisida o‘tkazildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktab hovlisida «Oltin kuz» yarmarkasi bezatildi', emoji: '🍂' },
      { id: 2, order: 2, text: 'Sevinch sabzavotlar haqida qiziqarli topishmoqlar aytdi', emoji: '🥕' },
      { id: 3, order: 3, text: 'Kichik bolalar topishmoqlarni quvonib topishdi', emoji: '😊' },
      { id: 4, order: 4, text: 'Yig‘ilgan mablag‘ga qushlar uchun qishki don olishga kelishildi', emoji: '🐦' },
    ],
    speakingPrompt: '«Sevinch», «sabzavot», «sabzi», «sariq» va «saxovat» so‘zlarida S tovushini tiniq ayting.',
    moral: 'Kuz ne’matlaridan bahramand bo‘lish va ezgu maqsadlarda hamkorlik qilish qalbni boyitadi.',
  },
  {
    id: 'g3-s-4',
    title: 'Sokin suv va ko‘prik siri',
    targetSound: 'S',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🌉',
    summary: 'Sardorbek qog‘oz ko‘prik tajribasini bajarib, qog‘ozni buklash orqali uning mustahkamligini oshirish sirini kashf etadi.',
    text: `Fizika-texnika to‘garagida ustoz bolalarga qiziqarli topshiriq berdi: «Ikki kitob orasiga oddiy qog‘oz qo‘yib, ustida kichik mashinachani ko‘tara oladigan ko‘prik yasang».

Sardorbek avval tekis qog‘ozni qo‘yib ko‘rdi, lekin qog‘oz darhol bukilib ketdi. U uzoq o‘ylanib, qadimiy binolarning to‘lqinli tomlarini esladi.

Sardorbek qog‘ozni xuddi yelpig‘ichdek «garmoshka» shaklida qatlab bukladi va kitoblar ustiga qo‘ydi. Ajoyib! Endi o‘sha yupqa qog‘oz nafaqat bitta, balki uchta o‘yinchoq mashinani ham bemalol ko‘tardi!

Sinfdoshlari bu kichik muhandislik siridan hayratga tushishdi.`,
    targetWords: ['Sardorbek', 'sir', 'mustahkam', 'sinfdoshlari', 'ustiga', 'sokin', 'usul'],
    vocabulary: [
      { word: 'Mustahkamlik', meaning: 'Og‘irlikka chiday olish va sinmaslik xususiyati', soundHighlight: 'O‘rtasida S' },
      { word: 'Muhandis', meaning: 'Ko‘prik, bino va texnikalar loyihasini tuzuvchi mutaxassis', soundHighlight: 'Oxirida S' },
      { word: 'Tajriba', meaning: 'Biror g‘oyani amalda sinab ko‘rish', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Usul', meaning: 'Masala yoki ishni hal qilish yo‘li', soundHighlight: 'O‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Ustoz to‘garakda bolalarga qanday topshiriq berdi?',
        options: ['Oddiy qog‘ozdan o‘yinchoq mashinani ko‘taradigan ko‘prik yasashni', 'Qog‘ozdan gul yasashni', 'Rasm chizishni'],
        correctIndex: 0,
        explanation: 'Topshiriq ikki kitob orasiga qog‘ozdan mustahkam ko‘prik yasash edi.',
      },
      {
        id: 2,
        question: 'Sardorbek qog‘ozni qanday qilib mustahkam ko‘prikka aylantirdi?',
        options: ['Yelpig‘ichdek «garmoshka» shaklida qatlab bukladi', 'Suvga botirdi', 'Yirtib tashladi'],
        correctIndex: 0,
        explanation: 'Sardorbek qog‘ozni qatlab buklab uning yuk ko‘tarish kuchini oshirdi.',
      },
      {
        id: 3,
        question: 'Qatlangan qog‘oz ko‘prik nechta o‘yinchoq mashinani ko‘tardi?',
        options: ['Uchta mashinani bemalol ko‘tardi', 'Birontasini ham ko‘tarmadi', 'Faqat qalamni'],
        correctIndex: 0,
        explanation: 'Qatlangan yupqa qog‘oz uchta o‘yinchoq mashinani ham qiyinchiliksiz ko‘tardi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ustoz qog‘ozdan mustahkam ko‘prik yasash topshirig‘ini berdi', emoji: '📄' },
      { id: 2, order: 2, text: 'Tekis qo‘yilgan qog‘oz yuk ostida bukilib ketdi', emoji: '🤔' },
      { id: 3, order: 3, text: 'Sardorbek qog‘ozni yelpig‘ich shaklida qatlab bukladi', emoji: '🌉' },
      { id: 4, order: 4, text: 'Ko‘prik uchta o‘yinchoq mashinani bemalol ko‘tardi', emoji: '🚗' },
    ],
    speakingPrompt: '«Sardorbek», «sir», «mustahkam», «muhandis» va «usul» so‘zlarida S tovushini aniq ayting.',
    moral: 'O‘ylab izlanish va tajriba o‘tkazish murakkab masalalarga ham sodda yechim topishga yordam beradi.',
  },

  // ===================== 3-SINF: Z TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g3-z-2',
    title: 'Zarnigor va qushlar kalendari',
    targetSound: 'Z',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '📅',
    summary: 'Zarnigor bir yil davomida mahallasiga uchib keladigan qushlarni kuzatib, chiroyli tabiat kalendari tuzadi.',
    text: `Zarnigor tabiatni kuzatishni juda yoqtirardi. U o‘ziga maxsus kuzatuv daftari tutdi va har faslda mahallasida qaysi qushlar paydo bo‘lishini yozib bordi.

Bahor kelishi bilan qaldirg‘och va zarg‘aldoqlar qaytgan sanani belgiladi. Yozda musichalar, kuzda esa janubga uchayotgan turnalar karvonini kuzatdi.

Qishda qor yog‘gach, u sovuqqa chidamli chittak va chumchuqlar uchun deraza yoniga ozuqa qo‘ydi.

O‘quv yili oxirida Zarnigor o‘zining «Qushlar kuzatuv kalendari»ni sinfda taqdim etib, eng yaxshi tabiatshunos unvonini oldi.`,
    targetWords: ['Zarnigor', 'kuzatuv', 'zarg‘aldoq', 'yozda', 'kuzda', 'ozuqa', 'go‘zal'],
    vocabulary: [
      { word: 'Kuzatuv daftari', meaning: 'Tabiat hodisalari va sanalari yozib boriladigan kundalik', soundHighlight: 'O‘rtasida Z' },
      { word: 'Karvon', meaning: 'Osmonda saf tortib birga uchayotgan qushlar galasi', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Ozuqa', meaning: 'Qushlar va hayvonlar uchun zarur yegulik', soundHighlight: 'O‘rtasida Z' },
      { word: 'Kalendar', meaning: 'Oylar va kunlar tartibi ko‘rsatilgan jadval', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zarnigor o‘z kuzatuv daftariga nimalarni yozib bordi?',
        options: ['Har faslda mahallasida uchraydigan qushlar va sanalarni', 'Faqat dars jadvalini', 'O‘yinlar ro‘yxatini'],
        correctIndex: 0,
        explanation: 'Zarnigor yil davomida uchib keladigan va ketadigan qushlarni yozib bordi.',
      },
      {
        id: 2,
        question: 'Zarnigor kuz faslida osmonda nimani kuzatdi?',
        options: ['Janubga uchayotgan turnalar karvonini', 'Burgutlarni', 'Qaldirg‘och uyasini'],
        correctIndex: 0,
        explanation: 'Kuzda Zarnigor janubga yo‘l olgan turnalar karvonini kuzatib belgiladi.',
      },
      {
        id: 3,
        question: 'O‘quv yili oxirida Zarnigor qanday e’tirofga sazovor bo‘ldi?',
        options: ['Eng yaxshi tabiatshunos unvonini oldi', 'Eng tez yuguruvchi bo‘ldi', 'Boshqa maktabga o‘tdi'],
        correctIndex: 0,
        explanation: 'Uning kuzatuv kalendari barchaga manzur bo‘lib, eng yaxshi tabiatshunos unvonini oldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zarnigor qushlarni o‘rganish uchun kuzatuv daftari tutdi', emoji: '📓' },
      { id: 2, order: 2, text: 'Bahorda qaldirg‘och va zarg‘aldoqlarni qayd etdi', emoji: '🐦' },
      { id: 3, order: 3, text: 'Qishda chittak va chumchuqlarga ozuqa berib turdi', emoji: '❄️' },
      { id: 4, order: 4, text: 'Kalendarini sinfda taqdim etib g‘olib unvonini oldi', emoji: '📅' },
    ],
    speakingPrompt: '«Zarnigor», «kuzatuv», «zarg‘aldoq», «kuzda» va «ozuqa» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Muntazam kuzatuv va intizomli yozuvlar oddiy qiziqishni haqiqiy ilmiy izlanishga aylantiradi.',
  },
  {
    id: 'g3-z-3',
    title: 'Ziyoli boboning uzum ko‘chatlari',
    targetSound: 'Z',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🍇',
    summary: 'Azizbek mahallasidagi Ziyodulla boboga uzum toklarini bog‘lashda yordam berib, ko‘p rivoyatlar eshitadi.',
    text: `Bahorgi hashar kuni Azizbek mahallasida yashovchi keksa bog‘bon Ziyodulla boboning hovlisiga yordamga kirdi.

Ziyodulla bobo yoshligidan o‘nlab turdagi shirin uzum navlarini yetishtirgan. Azizbek bobo ko‘rsatganidek, yosh tok novdalarini yumshoq ip bilan ishkomga ehtiyotlab bog‘ladi.

Ish oralig‘ida bobo qadimda bog‘bonlar har bir tup uzumni bolasidek avaylaganlari haqida qiziqarli rivoyat so‘zlab berdi.

Kechqurun ish tugagach, Ziyodulla bobo Azizbekka minnatdorchilik bildirib, kuzda birinchi pishgan kishmish uzumidan albatta tatib ko‘rishga taklif etdi.`,
    targetWords: ['Azizbek', 'Ziyodulla', 'uzum', 'qiziqarli', 'kuzda', 'avaylagan', 'toza'],
    vocabulary: [
      { word: 'Hashar', meaning: 'Ko‘pchilik bo‘lib beminnat yordam berish odati', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Rivoyat', meaning: 'Qadimiy ibratli hikoya va naql', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Ziyoli', meaning: 'Ko‘p o‘qigan, donishmand va ma’rifatli inson', soundHighlight: 'Boshida Z' },
      { word: 'Nav', meaning: 'Meva yoki o‘simlikning o‘ziga xos turi', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Azizbek bahorgi hashar kuni kimga yordam berdi?',
        options: ['Keksa bog‘bon Ziyodulla boboga', 'Do‘kondorga', 'Sartaroshga'],
        correctIndex: 0,
        explanation: 'Azizbek mahallasidagi keksa bog‘bon Ziyodulla boboning hovlisiga yordamga kirdi.',
      },
      {
        id: 2,
        question: 'Azizbek bog‘da qanday yumushni bajardi?',
        options: ['Yosh tok novdalarini yumshoq ip bilan ishkomga bog‘ladi', 'Daraxt kesdi', 'Devor oqladi'],
        correctIndex: 0,
        explanation: 'Azizbek boboning ko‘rsatmasi bilan yosh tok novdalarini ehtiyotlab ishkomga bog‘ladi.',
      },
      {
        id: 3,
        question: 'Ish oralig‘ida Ziyodulla bobo Azizbekka nima so‘zlab berdi?',
        options: ['Qadimgi bog‘bonlar haqida ibratli rivoyat', 'Futbol o‘yini haqida', 'Sayohat haqida'],
        correctIndex: 0,
        explanation: 'Bobo bog‘bonlar uzumni bolasidek avaylaganlari haqida qiziqarli rivoyat aytib berdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Azizbek hashar kuni Ziyodulla boboga yordamga bordi', emoji: '🏡' },
      { id: 2, order: 2, text: 'Yosh uzum toklarini ishkomga ehtiyotlab bog‘ladi', emoji: '🍇' },
      { id: 3, order: 3, text: 'Bobodan qadimgi bog‘bonlar haqida rivoyat eshitdi', emoji: '👴' },
      { id: 4, order: 4, text: 'Bobo rahmat aytib uni kuzgi hosilga taklif qildi', emoji: '🤝' },
    ],
    speakingPrompt: '«Azizbek», «Ziyodulla», «uzum», «ziyoli» va «kuzda» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Keksalarga ko‘maklashish barobarida ularning boy hayotiy tajribasi va hikmatlarini o‘rganamiz.',
  },
  {
    id: 'g3-z-4',
    title: 'Ziyraklik sinovi va labirint',
    targetSound: 'Z',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🧩',
    summary: 'Zuhra matematika to‘garagida murakkab mantiqiy jumboqni shoshilmasdan tahlil qilib yechadi.',
    text: `Chorshanba kuni maktabda «Ziyrak bilimdonlar» mantiq musobaqasi o‘tkazildi. Zuhra 3-sinf jamoasi safida ishtirok etdi.

Oxirgi bosqichda eng qiyin topshiriq tushdi: sonli labirintdan faqat juft sonlar orqali o‘tib, xazinagacha yetib borish kerak edi.

Ko‘pchilik shoshilib, boshi berk yo‘lga kirib qoldi. Zuhra esa qalamni qo‘ymay turib, avval oxiridan boshiga qarab yo‘lni ko‘z bilan kuzatib chiqdi va to‘g‘ri izni topdi!

Zuhra labirintni bekamu ko‘st yechib, jamoasiga hal qiluvchi ballni olib berdi.`,
    targetWords: ['Zuhra', 'ziyrak', 'xazina', 'kuzatib', 'iz', 'ko‘z', 'chizdi'],
    vocabulary: [
      { word: 'Labirint', meaning: 'Ko‘plab burilishlari bor murakkab yo‘lakli jumboq', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Xazina', meaning: 'O‘yin yoki ertaklarda topilishi kerak bo‘lgan qimmatbaho nishon', soundHighlight: 'O‘rtasida Z' },
      { word: 'Ziyrak', meaning: 'Tez va chuqur fikrlaydigan, topqir', soundHighlight: 'Boshida Z' },
      { word: 'Juft son', meaning: 'Ikkiga qoldiqsiz bo‘linadigan sonlar (2, 4, 6, 8...)', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Oxirgi bosqichdagi labirintdan qaysi sonlar orqali o‘tish kerak edi?',
        options: ['Faqat juft sonlar orqali', 'Faqat toq sonlar orqali', 'Barcha sonlar orqali'],
        correctIndex: 0,
        explanation: 'Topshiriq shartiga ko‘ra, faqat juft sonlar orqali yurib xazinaga yetish kerak edi.',
      },
      {
        id: 2,
        question: 'Zuhra to‘g‘ri yo‘lni topish uchun qanday aqlli usul qo‘lladi?',
        options: ['Oxiridan boshiga qarab yo‘lni ko‘z bilan kuzatib chiqdi', 'Tavakkal chizib ketdi', 'Do‘stidan ko‘chirdi'],
        correctIndex: 0,
        explanation: 'Zuhra shoshilmay, oxiridan boshiga qarab tahlil qilish orqali to‘g‘ri izni topdi.',
      },
      {
        id: 3,
        question: 'Zuhraning bu yechimi jamoasiga qanday natija keltirdi?',
        options: ['Hal qiluvchi ballni olib berdi', 'Hech qanday ball bermadi', 'Vaqt tugab qoldi'],
        correctIndex: 0,
        explanation: 'Zuhra jumboqni bexato yechib, jamoasiga g‘alaba keltiruvchi ballni qo‘lga kiritdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktabda «Ziyrak bilimdonlar» musobaqasi boshlandi', emoji: '🏫' },
      { id: 2, order: 2, text: 'Oxirgi bosqichda murakkab sonli labirint tushdi', emoji: '🧩' },
      { id: 3, order: 3, text: 'Zuhra oxiridan boshiga qarab to‘g‘ri yo‘lni topdi', emoji: '🔍' },
      { id: 4, order: 4, text: 'Jamoasiga g‘alaba uchun hal qiluvchi ball keltirdi', emoji: '🏆' },
    ],
    speakingPrompt: '«Zuhra», «ziyrak», «xazina», «kuzatib» va «iz» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Muammoga boshqacha tomondan nazar tashlash eng qiyin jumboqni ham oson yechishga yordam beradi.',
  },

  // ===================== 3-SINF: CH TOVUSHI (4 ta) =====================
  {
    id: 'g3-ch-1',
    title: 'Cho‘qqiga chiqqan chavandoz',
    targetSound: 'CH',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🐎',
    summary: 'Chingizjon bobosining qishlog‘ida chavandozlik madaniyati va tulporni parvarishlash sirlarini o‘rganadi.',
    text: `Yozgi ta’tilda Chingizjon tog‘li qishloqda yashaydigan tog‘asinikiga bordi. Tog‘asi mohir chavandoz bo‘lib, uning «Chaqmoq» ismli chiroyli saman oti bor edi.

Chingizjon avval otni yaqindan ko‘rishdan biroz cho‘chidi. Tog‘asi unga kaftiga qand va sabzi qo‘yib otga muloyimlik bilan uzatishni o‘rgatdi. Chaqmoq boshini egib, mehribonlik bilan qandni yedi.

Ertasi kuni tog‘asi Chingizjonni egar ustiga o‘tqazib, yashil yaylov bo‘ylab sekin sayr qildirdi. Chingizjon jilovni to‘g‘ri ushlash va qomatni tik tutishni o‘rgandi.

Uyga qaytgach u do‘stlariga tulporlar naqadar aqlli va sadoqatli ekanini zavq bilan so‘zlab berdi.`,
    targetWords: ['Chingizjon', 'chavandoz', 'Chaqmoq', 'chiroyli', 'cho‘chidi', 'yaylov', 'kechqurun'],
    vocabulary: [
      { word: 'Chavandoz', meaning: 'Ot minishni mukammal biladigan mohir inson', soundHighlight: 'Boshida CH' },
      { word: 'Tulpor', meaning: 'Chaqqon, chiroyli va kuchli zotdor ot', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Egar', meaning: 'Ot ustiga o‘tirish uchun mo‘ljallangan maxsus o‘rindiq', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Cho‘chimoq', meaning: 'Biroz qo‘rqmoq yoki tortinmoq', soundHighlight: 'Boshida va o‘rtasida CH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Tog‘asining chiroyli saman otining ismi nima edi?',
        options: ['Chaqmoq', 'Bo‘ron', 'Uchqur'],
        correctIndex: 0,
        explanation: 'Tog‘asining saman otining ismi «Chaqmoq» edi.',
      },
      {
        id: 2,
        question: 'Chingizjon ot bilan do‘stlashish uchun unga nima uzatdi?',
        options: ['Kaftida qand va sabzi', 'Olma', 'Suv'],
        correctIndex: 0,
        explanation: 'Tog‘asining maslahati bilan Chingizjon kaftida qand va sabzi uzatib ot bilan do‘stlashdi.',
      },
      {
        id: 3,
        question: 'Yaylovda sayr qilayotganda Chingizjon nimani o‘rgandi?',
        options: ['Jilovni to‘g‘ri ushlash va qomatni tik tutishni', 'Tez chopishni', 'Qo‘shiq aytishni'],
        correctIndex: 0,
        explanation: 'Chingizjon chavandozlikning asosiy qoidalari — jilov tutish va tik o‘tirishni o‘rgandi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chingizjon tog‘li qishloqdagi tog‘asinikiga bordi', emoji: '🏔️' },
      { id: 2, order: 2, text: 'Chaqmoq otga qand va sabzi berib do‘stlashdi', emoji: '🥕' },
      { id: 3, order: 3, text: 'Egar ustida yaylov bo‘ylab sayr qilib chavandozlikni o‘rgandi', emoji: '🐎' },
      { id: 4, order: 4, text: 'Do‘stlariga tulporning sadoqati haqida so‘zlab berdi', emoji: '✨' },
    ],
    speakingPrompt: '«Chingizjon», «chavandoz», «Chaqmoq» va «cho‘chidi» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Hayvonlarga mehr va xotirjamlik bilan yondashish qo‘rquvni ishonchga aylantiradi.',
  },
  {
    id: 'g3-ch-2',
    title: 'Chiroyli choyxona va milliy naqshlar',
    targetSound: 'CH',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🎨',
    summary: 'Charosoy yog‘och o‘ymakorligi ustasining ishini ko‘rib, o‘zbek milliy naqshlarining ma’nosini tushunadi.',
    text: `Ekskursiya kuni 3-sinf o‘quvchilari hunarmandlar markaziga borishdi. Charosoy yog‘och o‘ymakorligi xonasida ishlovchi usta Chori boboning oldida to‘xtadi.

Usta chinor yog‘ochidan chiroyli lagan va kichik qutichalarga nozik gul naqshlarini o‘yayotgan edi. Har bir chiziq va bargcha juda aniq chiqardi.

«Bobo, bu naqshlarni qayerdan o‘ylab topasiz?» deb so‘radi Charosoy. Usta kulib javob berdi: «Bizning eng katta ustozimiz — ona tabiat! Mana bu chirmovuq, anor guli va bodom naqshlarining barchasi bog‘larimizdan olingan».

Charosoy uyga qaytgach, daftariga o‘zi ko‘rgan bodom va bargcha naqshlarini chizib qo‘ydi.`,
    targetWords: ['Charosoy', 'Chori', 'chinor', 'quticha', 'chiziq', 'bargcha', 'chirmovuq', 'chizib'],
    vocabulary: [
      { word: 'O‘ymakorlik', meaning: 'Yog‘och yoki ganchga pichoqcha bilan naqsh o‘yish san’ati', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Chirmovuq', meaning: 'Buralib o‘sadigan gul va milliy naqsh turi', soundHighlight: 'Boshida CH' },
      { word: 'Quticha', meaning: 'Naqshinkor bezakli kichik yog‘och quti', soundHighlight: 'O‘rtasida CH' },
      { word: 'Ekskursiya', meaning: 'Bilim olish maqsadida tashkil etilgan jamoaviy sayohat', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Usta Chori bobo naqshlarni qaysi daraxt yog‘ochiga o‘yayotgan edi?',
        options: ['Chinor yog‘ochiga', 'Qarag‘ayga', 'Olma yog‘ochiga'],
        correctIndex: 0,
        explanation: 'Usta chinor yog‘ochidan lagan va qutichalarga nozik naqshlar o‘yayotgan edi.',
      },
      {
        id: 2,
        question: 'Chori boboning aytishicha, naqqoshlarning eng katta ustozi nima?',
        options: ['Ona tabiat', 'Kompyuter', 'Katta bino'],
        correctIndex: 0,
        explanation: 'Usta barcha gul, chirmovuq va bodom naqshlari ona tabiatdan olinganini aytdi.',
      },
      {
        id: 3,
        question: 'Ekskursiyadan qaytgach Charosoy nima qildi?',
        options: ['Daftariga bodom va bargcha naqshlarini chizib qo‘ydi', 'Televizor ko‘rdi', 'Uxlab qoldi'],
        correctIndex: 0,
        explanation: 'Charosoy ko‘rgan naqshlaridan ilhomlanib, ularni o‘z daftariga chizib oldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '3-sinf bolalari hunarmandlar markaziga ekskursiyaga bordi', emoji: '🏛️' },
      { id: 2, order: 2, text: 'Charosoy usta Chori boboning yog‘och o‘yishini kuzatdi', emoji: '🪵' },
      { id: 3, order: 3, text: 'Usta milliy naqshlar tabiatdan olinishini tushuntirdi', emoji: '🌿' },
      { id: 4, order: 4, text: 'Charosoy daftariga chiroyli bodom naqshlarini chizdi', emoji: '🎨' },
    ],
    speakingPrompt: '«Charosoy», «Chori», «chinor», «quticha» va «chirmovuq» so‘zlarida CH tovushini aniq ayting.',
    moral: 'Milliy hunarmandchilik naqshlari ona tabiat go‘zalligining abadiy aksidir.',
  },
  {
    id: 'g3-ch-3',
    title: 'Chevar qizning kichik xaltachasi',
    targetSound: 'CH',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🧵',
    summary: 'Chinoraxon texnologiya darsida o‘z qo‘li bilan kashtali kichik xaltacha tikib, buvisini xursand qiladi.',
    text: `Texnologiya darsida qizlar matoga sodda chok tushirish va tugma qadashni o‘rganishdi. Chinoraxon bu mashg‘ulotga katta qiziqish bilan kirishdi.

U uyda onasining nazorati ostida ko‘k matodan buvisining ko‘zoynagi uchun yumshoq g‘ilofcha-xaltacha tikishga qaror qildi. Igna bilan ehtiyotlab tekis chok soldi va chetiga sariq ipdan kichik gulcha tikdi.

Xaltacha tayyor bo‘lgach, og‘ziga bog‘ich ham o‘tkazdi. Buvisi sovg‘ani ko‘rib ko‘zlari quvonchga to‘ldi: «O‘z qo‘ling bilan tikkan xaltacha dunyodagi eng qimmat sovg‘a!»

Chinoraxon mehnat darsida olgan bilimini amalda qo‘llay olganidan faxrlandi.`,
    targetWords: ['Chinoraxon', 'chevar', 'chok', 'xaltacha', 'g‘ilofcha', 'gulcha', 'bog‘ich', 'chetiga'],
    vocabulary: [
      { word: 'Chevar', meaning: 'Tikuvchilik va kashtachilikni chiroyli bajaruvchi hunarmand', soundHighlight: 'Boshida CH' },
      { word: 'Chok', meaning: 'Igna va ip yordamida matoni tikish izi', soundHighlight: 'Boshida CH' },
      { word: 'Bog‘ich', meaning: 'Xaltachaning og‘zini yopib bog‘laydigan ip', soundHighlight: 'Oxirida CH' },
      { word: 'G‘ilofcha', meaning: 'Ko‘zoynak yoki buyumni qirilishdan asraydigan qopcha', soundHighlight: 'Oxirida CH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chinoraxon buvisi uchun nima tikishga qaror qildi?',
        options: ['Ko‘zoynak uchun yumshoq g‘ilofcha-xaltacha', 'Katta ko‘ylak', 'Dasturxon'],
        correctIndex: 0,
        explanation: 'Chinoraxon buvisining ko‘zoynagi qirilmasligi uchun yumshoq xaltacha tikdi.',
      },
      {
        id: 2,
        question: 'Chinoraxon xaltachaning chetini nima bilan bezadi?',
        options: ['Sariq ipdan tikilgan kichik gulcha bilan', 'Qog‘oz bilan', 'Bo‘yoq bilan'],
        correctIndex: 0,
        explanation: 'U xaltacha chetiga sariq ip bilan kichik gulcha kashta qilib tikdi.',
      },
      {
        id: 3,
        question: 'Buvisi sovg‘ani olganda nima dedi?',
        options: ['O‘z qo‘li bilan tikkan sovg‘a dunyodagi eng qimmat sovg‘a ekanini', 'Do‘kondan olish kerakligini', 'Kichkina ekanini'],
        correctIndex: 0,
        explanation: 'Buvisi mehr bilan tikilgan qo‘l mehnati eng qadrli sovg‘a ekanini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chinoraxon darsda tekis chok tushirishni o‘rgandi', emoji: '🪡' },
      { id: 2, order: 2, text: 'Buvisining ko‘zoynagi uchun ko‘k matodan xaltacha tikdi', emoji: '🧵' },
      { id: 3, order: 3, text: 'Chetiga sariq ipdan chiroyli gulcha va bog‘ich qo‘ydi', emoji: '🌼' },
      { id: 4, order: 4, text: 'Buvisi qo‘l mehnati sovg‘asidan juda quvondi', emoji: '💝' },
    ],
    speakingPrompt: '«Chinoraxon», «chevar», «chok», «xaltacha» va «gulcha» so‘zlarida CH tovushini aniq ayting.',
    moral: 'O‘z qo‘li va mehri bilan yaratilgan sovg‘a yaqinlarimiz uchun har qanday buyumdan azizdir.',
  },
  {
    id: 'g3-ch-4',
    title: 'Chiroqlar shahridagi kechki sayr',
    targetSound: 'CH',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🎡',
    summary: 'Chamanbek oilasi bilan kechki bog‘da chiroqlar bilan bezatilgan charxpalakda uchib, shahar manzarasini tomosha qiladi.',
    text: `Bayram oqshomida Chamanbek ota-onasi bilan shahar markazidagi katta istirohat bog‘iga bordi. Kech kirishi bilan daraxtlar va favvoralar rang-barang chiroqlar bilan yorishib ketdi.

Bog‘ning o‘rtasida ulkan charxpalak sekin aylanib turardi. Ular kabinaga chiqishdi va charxpalak tobora balandga ko‘tarila boshladi.

Eng yuqori nuqtadan butun shahar kaftdek ko‘rindi: yorug‘ ko‘chalar, chiroyli bog‘chalar va kichkina mashinalar xuddi chiroqlar daryosidek tovlanardi.

Chamanbek bu unutilmas kechki sayrdan keyin ona shahrini yanada ozoda va go‘zal saqlash kerakligini his qildi.`,
    targetWords: ['Chamanbek', 'kechki', 'chiroqlar', 'charxpalak', 'chiqishdi', 'ko‘chalar', 'chiroyli'],
    vocabulary: [
      { word: 'Charxpalak', meaning: 'Yuqoridan shaharni tomosha qilish uchun aylanuvchi attraksion', soundHighlight: 'Boshida CH' },
      { word: 'Favvora', meaning: 'Suvni yuqoriga chiroyli purkab turuvchi bog‘ inshooti', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Kaftdek', meaning: 'Yuqoridan qaralganda juda aniq va to‘liq ko‘rinadigan', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Oqshom', meaning: 'Quyosh botib, kech tusha boshlagan payt', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chamanbek oilasi bilan bog‘dagi qaysi attraksionga chiqdi?',
        options: ['Ulkan charxpalakka', 'Qayiqqa', 'Poyezdga'],
        correctIndex: 0,
        explanation: 'Ular chiroqlar bilan bezatilgan ulkan charxpalak kabinasiga chiqishdi.',
      },
      {
        id: 2,
        question: 'Charxpalakning eng yuqori nuqtasidan shahar qanday ko‘rindi?',
        options: ['Yorug‘ ko‘chalar xuddi chiroqlar daryosidek tovlanib ko‘rindi', 'Hech narsa ko‘rinmadi', 'Faqat bulutlar ko‘rindi'],
        correctIndex: 0,
        explanation: 'Yuqoridan yorug‘ ko‘chalar va bog‘lar chiroqlar daryosidek go‘zal ko‘rindi.',
      },
      {
        id: 3,
        question: 'Sayrdan so‘ng Chamanbek qalbida qanday tuyg‘u uyg‘ondi?',
        options: ['Ona shahrini yanada ozoda va go‘zal saqlash mas’uliyati', 'Tezroq ketish istagi', 'Qo‘rquv'],
        correctIndex: 0,
        explanation: 'Chamanbek ona shahrining go‘zalligidan faxrlanib, uni ozoda saqlash kerakligini his qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Bayram oqshomida Chamanbek istirohat bog‘iga bordi', emoji: '🌆' },
      { id: 2, order: 2, text: 'Chiroqlar bilan bezatilgan ulkan charxpalakka chiqishdi', emoji: '🎡' },
      { id: 3, order: 3, text: 'Eng yuqoridan yorug‘ shahar manzarasini tomosha qildi', emoji: '🌃' },
      { id: 4, order: 4, text: 'Ona shahrini asrash va ozoda tutish istagi uyg‘ondi', emoji: '💛' },
    ],
    speakingPrompt: '«Chamanbek», «charxpalak», «chiroqlar» va «ko‘chalar» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Ona shahrimiz go‘zalligini sevish va uning ozodaligiga hissa qo‘shish har birimizning burchimizdir.',
  },

  // ===================== 3-SINF: Q TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g3-q-2',
    title: 'Qadimiy qal’a va tarix sabog‘i',
    targetSound: 'Q',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '🏰',
    summary: 'Qamarbek sinfi bilan qadimiy qal’a devorlarini tomosha qilib, ajdodlarimizning mustahkam qurilish usulini o‘rganadi.',
    text: `Kuzgi ekskursiyada 3-sinf o‘quvchilari qadimiy shahardagi qal’a majmuasiga borishdi. Qal’aning baland va qalin g‘isht devorlari yuzlab yillardan beri mustahkam turardi.

Qamarbek ekskursiya rahbaridan so‘radi: «Nima uchun bu qadimiy devorlar shuncha asr o‘tsa ham qulab tushmagan?»

Rahbar tushuntirdi: «Qadimgi ustalar g‘ishtlarni pishirishda va qorishma tayyorlashda nihoyatda qunt bilan ishlashgan. Ular har bir g‘isht sifatini sinchiklab tekshirganlar».

Qamarbek bu hikoyadan muhim xulosa chiqardi: sifatli va halol bajarilgan ish asrlar davomida insonlarga xizmat qiladi.`,
    targetWords: ['Qamarbek', 'qadimiy', 'qal’a', 'qalin', 'qulab', 'qorishma', 'qunt', 'qurilish'],
    vocabulary: [
      { word: 'Qal’a', meaning: 'Qadimda shaharni himoya qilish uchun qurilgan mustahkam inshoot', soundHighlight: 'Boshida Q' },
      { word: 'Qorishma', meaning: 'G‘ishtlarni bir-biriga mahkam yopishtiruvchi qurilish aralashmasi', soundHighlight: 'Boshida Q' },
      { word: 'Qunt', meaning: 'Diqqat, sabr va yuksak mas’uliyat bilan ishlash', soundHighlight: 'Boshida Q' },
      { word: 'Asr', meaning: 'Yuz yilga teng vaqt oralig‘i', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: '3-sinf o‘quvchilari kuzgi ekskursiyada qayerga borishdi?',
        options: ['Qadimiy qal’a majmuasiga', 'Hayvonot bog‘iga', 'Aeroportga'],
        correctIndex: 0,
        explanation: 'Bolalar ekskursiyada qadimiy shahardagi qal’a majmuasini tomosha qilishdi.',
      },
      {
        id: 2,
        question: 'Qal’a devorlari nega yuzlab yillar davomida mustahkam saqlangan?',
        options: ['Qadimgi ustalar har bir g‘isht va qorishmani qunt bilan sifatli tayyorlagani uchun', 'Devorlar temirdan bo‘lgani uchun', 'Yaqinda qurilgani uchun'],
        correctIndex: 0,
        explanation: 'Ustalar g‘isht va qorishma sifatini sinchiklab tekshirib, qunt bilan qurishgan.',
      },
      {
        id: 3,
        question: 'Qamarbek bu sayohatdan qanday xulosa chiqardi?',
        options: ['Sifatli va halol bajarilgan ish asrlar davomida xizmat qiladi', 'Devor qurish oson', 'Faqat baland uylar yaxshi'],
        correctIndex: 0,
        explanation: 'Qamarbek halol va sifatli mehnat abadiy qadrga ega ekanini tushundi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'O‘quvchilar qadimiy qal’a majmuasiga ekskursiyaga bordi', emoji: '🏰' },
      { id: 2, order: 2, text: 'Qamarbek devorlarning mustahkamligi sirini so‘radi', emoji: '❓' },
      { id: 3, order: 3, text: 'Rahbar qadimgi ustalar qunt va sifat bilan ishlaganini aytdi', emoji: '🧱' },
      { id: 4, order: 4, text: 'Qamarbek halol mehnatning abadiy qiymatini angladi', emoji: '💡' },
    ],
    speakingPrompt: '«Qamarbek», «qadimiy», «qal’a», «qorishma» va «qunt» so‘zlarida Q tovushini aniq ayting.',
    moral: 'Har bir ishni shunchaki emas, sifatli va sidqidildan bajarish uzoq yillar samara beradi.',
  },
  {
    id: 'g3-q-3',
    title: 'Qo‘ziqorinli o‘rmon yo‘lagi',
    targetSound: 'Q',
    grade: '3-sinf',
    durationMinutes: 4,
    emojiCover: '🍄',
    summary: 'Qodirjon otasi bilan kuzgi o‘rmonda sayr qilib, foydali va zaharli qo‘ziqorinlarni farqlash qoidasini bilib oladi.',
    text: `Kuzgi yomg‘irdan keyin Qodirjon otasi bilan tog‘ yonbag‘ridagi archazorga sayrga chiqdi. Nam tuproq va barglar ostidan turli qo‘ziqorinlar bosh ko‘targan edi.

Qodirjon qizil qalpoqli, oq nuqtali juda chiroyli qo‘ziqorinni ko‘rib uzmoqchi bo‘ldi. Otasi darhol to‘xtatdi: «Shoshma, o‘g‘lim! Tashqi ko‘rinishi chiroyli bo‘lsa ham, bu qizil qo‘ziqorin zaharli!»

Otasi unga o‘rmonda notanish o‘simlik va qo‘ziqorinlarga aslo tegmaslik, faqat kattalar va mutaxassislar ruxsati bilan harakat qilish qoidasini tushuntirdi.

Qodirjon zaharli qo‘ziqorinni uzmay, faqat uzoqdan suratga oldi va sinfdoshlariga xavfsizlik qoidasini aytib berdi.`,
    targetWords: ['Qodirjon', 'qo‘ziqorin', 'qalpoqli', 'qoida', 'qizil', 'qisqa', 'o‘rmon'],
    vocabulary: [
      { word: 'Qo‘ziqorin', meaning: 'Yomg‘irdan keyin nam joylarda o‘sadigan zamburug‘', soundHighlight: 'Boshida va o‘rtasida Q' },
      { word: 'Qoida', meaning: 'Xavfsizlik uchun bajarilishi shart bo‘lgan tartib', soundHighlight: 'Boshida Q' },
      { word: 'Archazor', meaning: 'Ko‘plab archa daraxtlari o‘sadigan tog‘ o‘rmoni', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Notanish', meaning: 'Ilgari ko‘rilmagan, xususiyati noma’lum', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qodirjon archazorda qanday qo‘ziqorinni ko‘rib uzmoqchi bo‘ldi?',
        options: ['Qizil qalpoqli, oq nuqtali qo‘ziqorinni', 'Sariq olmani', 'Kichik yong‘oqni'],
        correctIndex: 0,
        explanation: 'Qodirjon tashqi ko‘rinishi chiroyli, lekin zaharli qizil qalpoqli qo‘ziqorinni ko‘rdi.',
      },
      {
        id: 2,
        question: 'Otasi Qodirjonga qanday muhim xavfsizlik qoidasini tushuntirdi?',
        options: ['Notanish o‘simlik va qo‘ziqorinlarga aslo tegmaslik kerakligini', 'Hammasini savatga solishni', 'Yolg‘iz o‘rmonga borishni'],
        correctIndex: 0,
        explanation: 'Otasi notanish qo‘ziqorinlar zaharli bo‘lishi mumkinligini va ularga tegmaslik kerakligini tushuntirdi.',
      },
      {
        id: 3,
        question: 'Qodirjon oxirida nima qildi?',
        options: ['Qo‘ziqorinni uzmay suratga oldi va do‘stlariga qoidani aytdi', 'Uni cho‘ntagiga soldi', 'Tepib yubordi'],
        correctIndex: 0,
        explanation: 'Qodirjon xavfsizlik qoidasiga amal qilib, uni faqat uzoqdan suratga oldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Yomg‘irdan keyin Qodirjon otasi bilan archazorga chiqdi', emoji: '🌲' },
      { id: 2, order: 2, text: 'Qizil qalpoqli chiroyli qo‘ziqorinni ko‘rib qoldi', emoji: '🍄' },
      { id: 3, order: 3, text: 'Otasi uning zaharli ekanini aytib xavfsizlik qoidasini o‘rgatdi', emoji: '⚠️' },
      { id: 4, order: 4, text: 'Qodirjon sinfdoshlariga bu muhim qoidani so‘zlab berdi', emoji: '🗣️' },
    ],
    speakingPrompt: '«Qodirjon», «qo‘ziqorin», «qalpoqli» va «qoida» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Tabiatda har bir chiroyli ko‘ringan narsa ham xavfsiz bo‘lavermaydi; kattalar maslahatiga quloq solish zarur.',
  },
  {
    id: 'g3-q-4',
    title: 'Quyosh soati tajribasi',
    targetSound: 'Q',
    grade: '3-sinf',
    durationMinutes: 5,
    emojiCover: '☀️',
    summary: 'Qunduzxon maktab hovlisida tayoqcha soyasi yordamida oddiy quyosh soati yasab, vaqt o‘tishini kuzatadi.',
    text: `Qadimda mexanik soatlar bo‘lmagan davrda odamlar vaqtni qanday bilishgan? Qunduzxon bu savolga javob topish uchun maktab hovlisida kichik tajriba o‘tkazdi.

U quyoshli maydonchaga qog‘oz yoyib, o‘rtasiga tik qalam o‘rnatdi. Har soat boshida qalam soyasining tushgan joyini qora qalam bilan belgilab, vaqtini yozib bordi.

Ertalab soya g‘arbga qarab uzun tushdi, tush paytida esa qisqardi. Kechga yaqin soya sharq tomonga burildi!

Ertasi kuni Qunduzxon soatga qaramasdan, faqat qalam soyasiga qarab taxminiy vaqtni to‘g‘ri aytib berdi va sinfdoshlarini hayratda qoldirdi.`,
    targetWords: ['Qunduzxon', 'qadimda', 'quyosh', 'qog‘oz', 'qalam', 'qora', 'qisqardi', 'qaramasdan'],
    vocabulary: [
      { word: 'Quyosh soati', meaning: 'Quyosh soyasi yo‘nalishiga qarab vaqtni aniqlovchi qadimiy qurilma', soundHighlight: 'Boshida Q' },
      { word: 'Soya', meaning: 'Yorug‘lik to‘silganda jism ortida hosil bo‘ladigan qoramtir iz', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Qisqarmoq', meaning: 'Uzunligi kamayib kichiklashmoq', soundHighlight: 'Boshida Q' },
      { word: 'Taxminiy', meaning: 'Aniq emas, ammo haqiqatga juda yaqin hisob', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qunduzxon quyosh soati yasash uchun qog‘oz o‘rtasiga nima o‘rnatdi?',
        options: ['Tik qalam', 'Choynak', 'Koptok'],
        correctIndex: 0,
        explanation: 'U quyoshli maydonchadagi qog‘oz o‘rtasiga tik qalam o‘rnatib soyasini kuzatdi.',
      },
      {
        id: 2,
        question: 'Tush paytida qalamning soyasi qanday o‘zgardi?',
        options: ['Qisqardi', 'Juda uzunlashdi', 'Yo‘qolib ketdi'],
        correctIndex: 0,
        explanation: 'Quyosh tepaga ko‘tarilganda — tush paytida soya eng qisqa holatga keldi.',
      },
      {
        id: 3,
        question: 'Ertasi kuni Qunduzxon qanday qilib sinfdoshlarini hayratda qoldirdi?',
        options: ['Soatga qaramay, faqat soyaga qarab vaqtni to‘g‘ri aytib berdi', 'Yangi soat sotib oldi', 'Tez hisobladi'],
        correctIndex: 0,
        explanation: 'U oldingi kun belgilagan chiziqlar yordamida soyaga qarab vaqtni to‘g‘ri aniqladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qunduzxon qadimda vaqt qanday o‘lchanganiga qiziqdi', emoji: '🤔' },
      { id: 2, order: 2, text: 'Quyoshli joyda qog‘oz o‘rtasiga tik qalam o‘rnatdi', emoji: '✏️' },
      { id: 3, order: 3, text: 'Har soatda qalam soyasi tushgan joyni belgilab bordi', emoji: '☀️' },
      { id: 4, order: 4, text: 'Ertasi kuni soyaga qarab vaqtni to‘g‘ri aniqladi', emoji: '🕰️' },
    ],
    speakingPrompt: '«Qunduzxon», «qadimda», «quyosh», «qalam» va «qisqardi» so‘zlarida Q tovushini aniq ayting.',
    moral: 'Amaliy tajriba qadimiy kashfiyotlarni o‘z ko‘zimiz bilan ko‘rib tushunish imkonini beradi.',
  },
];

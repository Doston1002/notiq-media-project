import { Story } from '../../types';

/**
 * 2-sinf uchun qo‘shimcha 23 ta interaktiv hikoya.
 * Mavjud 5 ta 2-sinf hikoyasi (R, L, S, CH, Z) bilan birga har bir tovushda 4 tadan = 28 ta hikoya bo‘ladi.
 */
export const GRADE_2_EXTRA_STORIES: Story[] = [
  // ===================== 2-SINF: R TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g2-r-2',
    title: 'Robot yasagan Rustambek',
    targetSound: 'R',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🤖',
    summary: 'Rustambek maktab ko‘rgazmasi uchun karton qutilar va rangli qog‘ozlardan o‘yinchoq robot yasaydi.',
    text: `2-sinfda «Mohir qo‘llar» ko‘rgazmasi e’lon qilindi. Rustambek oddiy qog‘oz emas, balki kichkina robot yasashga qaror qildi.

U ikkita karton quti, rangli qog‘oz, eski tugmalar va zar qog‘oz tayyorladi. Akasi unga qaychi bilan ishlashda ehtiyot bo‘lishni o‘rgatib turdi.

Robotning ko‘zlari yaltiroq tugmalardan, qo‘llari esa egiluvchan naychalardan yasaldi. Rustambek robotga «Orzu» deb nom qo‘ydi.

Ko‘rgazmada hamma «Orzu» robotini hayrat bilan tomosha qildi va Rustambek faxriy yorliq oldi.`,
    targetWords: ['Rustambek', 'robot', 'ko‘rgazma', 'karton', 'rangli', 'zar', 'Orzu', 'yorliq'],
    vocabulary: [
      { word: 'Ko‘rgazma', meaning: 'O‘quvchilar ijodiy ishlarini namoyish etadigan tadbir', soundHighlight: 'O‘rtasida R' },
      { word: 'Karton', meaning: 'Qalin va mustahkam qog‘oz turi', soundHighlight: 'O‘rtasida R' },
      { word: 'Yorliq', meaning: 'G‘olib yoki faol ishtirokchiga beriladigan mukofot qog‘ozi', soundHighlight: 'O‘rtasida R' },
      { word: 'Zar qog‘oz', meaning: 'Yaltiroq bezakli qog‘oz', soundHighlight: 'O‘rtasida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Rustambek «Mohir qo‘llar» ko‘rgazmasi uchun nima yasadi?',
        options: ['Yog‘och uy', 'Karton va rangli qog‘ozdan o‘yinchoq robot', 'Katta kemacha'],
        correctIndex: 1,
        explanation: 'Rustambek karton qutilar va rangli qog‘ozlardan o‘yinchoq robot yasadi.',
      },
      {
        id: 2,
        question: 'Rustambek yasagan robotiga qanday nom qo‘ydi?',
        options: ['«Orzu»', '«Yulduz»', '«Tezkor»'],
        correctIndex: 0,
        explanation: 'Rustambek o‘z robotiga «Orzu» deb chiroyli nom qo‘ydi.',
      },
      {
        id: 3,
        question: 'Ko‘rgazma yakunida Rustambek nima bilan taqdirlandi?',
        options: ['Faxriy yorliq bilan', 'Koptok bilan', 'Kitob bilan'],
        correctIndex: 0,
        explanation: 'Hamma robotni yoqtirdi va Rustambek faxriy yorliq bilan taqdirlandi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Maktabda «Mohir qo‘llar» ko‘rgazmasi e’lon qilindi', emoji: '📢' },
      { id: 2, order: 2, text: 'Rustambek karton, tugma va rangli qog‘ozlarni tayyorladi', emoji: '📦' },
      { id: 3, order: 3, text: '«Orzu» nomli chiroyli o‘yinchoq robotni yasadi', emoji: '🤖' },
      { id: 4, order: 4, text: 'Ko‘rgazmada faxriy yorliq bilan taqdirlandi', emoji: '🏅' },
    ],
    speakingPrompt: '«Rustambek», «robot», «ko‘rgazma» va «yorliq» so‘zlarida R tovushini aniq talaffuz qilib hikoyani ayting.',
    moral: 'Qiziqish va mehnatsevarlik oddiy buyumlardan ham ajoyib ixtiro yaratishga yordam beradi.',
  },
  {
    id: 'g2-r-3',
    title: 'Daryo bo‘yidagi daraxt',
    targetSound: 'R',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🌿',
    summary: 'Farida va Murod daryo qirg‘og‘idagi egilib qolgan yosh daraxtga tirgak qo‘yib uni qutqarishadi.',
    text: `Kuchli bahor shamolidan so‘ng Farida va Murod daryo bo‘yidagi yo‘lakdan maktabga borishayotgan edi.

Ular qirg‘oqda o‘sgan yosh terak daraxti shamoldan bir tomonga qiyshayib qolganini ko‘rishdi. «Agar unga yordam bermasak, ildizi uzilib qolishi mumkin», dedi Farida.

Bolalar maktab bog‘boni Ro‘zi boboni chaqirishdi. Ro‘zi bobo mustahkam yog‘och tirgak va yumshoq arqon olib keldi.

Ular birgalikda yosh terakni to‘g‘rilab, tirgakka mahkamlashdi. Yozga kelib daraxt yana tik va barglarga boy bo‘lib o‘sdi.`,
    targetWords: ['Farida', 'Murod', 'daryo', 'daraxt', 'terak', 'Ro‘zi', 'tirgak', 'arqon'],
    vocabulary: [
      { word: 'Tirgak', meaning: 'Egilib qolgan daraxtni tik tutib turadigan yog‘och tayanch', soundHighlight: 'O‘rtasida R' },
      { word: 'Terak', meaning: 'Tik va baland bo‘lib o‘sadigan daraxt turi', soundHighlight: 'O‘rtasida R' },
      { word: 'Arqon', meaning: 'Bog‘lash uchun ishlatiladigan pishiq ip', soundHighlight: 'O‘rtasida R' },
      { word: 'Qiyshayish', meaning: 'Tik holatdan bir tomonga egilib qolish', soundHighlight: 'R tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Farida va Murod daryo bo‘yida nimani ko‘rib qolishdi?',
        options: ['Shamol tufayli qiyshayib qolgan yosh terak daraxtini', 'Katta qayiqni', 'Baliqchilarni'],
        correctIndex: 0,
        explanation: 'Kuchli bahor shamoli yosh terak daraxtini bir tomonga qiyshaytirib qo‘ygan edi.',
      },
      {
        id: 2,
        question: 'Bolalar kimni yordamga chaqirishdi?',
        options: ['Maktab bog‘boni Ro‘zi boboni', 'Do‘kondorni', 'Haydovchini'],
        correctIndex: 0,
        explanation: 'Bolalar daraxtni qutqarish uchun maktab bog‘boni Ro‘zi boboni chaqirishdi.',
      },
      {
        id: 3,
        question: 'Yosh terak qanday qutqarib qolindi?',
        options: ['Kesib tashlandi', 'Yog‘och tirgak va yumshoq arqon bilan tiklab mahkamlandi', 'Boshqa joyga ko‘chirildi'],
        correctIndex: 1,
        explanation: 'Ro‘zi bobo va bolalar terakni to‘g‘rilab, yog‘och tirgakka mahkamlashdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Bahor shamolidan keyin bolalar daryo bo‘yidan o‘tishdi', emoji: '🌬️' },
      { id: 2, order: 2, text: 'Qiyshayib qolgan yosh terak daraxtini ko‘rishdi', emoji: '🌱' },
      { id: 3, order: 3, text: 'Ro‘zi bobo bilan birga tirgak qo‘yib daraxtni tiklashdi', emoji: '🪵' },
      { id: 4, order: 4, text: 'Yozda daraxt yana tik va yashil bo‘lib o‘sdi', emoji: '🌳' },
    ],
    speakingPrompt: '«Farida», «Murod», «daryo», «terak» va «tirgak» so‘zlarida R tovushini aniq aytib bering.',
    moral: 'Tabiatga befarq bo‘lmaslik va vaqtida yordam berish bir daraxt hayotini saqlab qoladi.',
  },
  {
    id: 'g2-r-4',
    title: 'Karimning qizil velosipedi',
    targetSound: 'R',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🚲',
    summary: 'Karim ikki g‘ildirakli qizil velosiped haydashni o‘rganib, parkdagi yo‘lakda xavfsiz yurish qoidalariga amal qiladi.',
    text: `Karim tug‘ilgan kunida orzu qilgan qizil velosipedga ega bo‘ldi. Velosipedning rulida kichkina jarangdor qo‘ng‘irog‘i ham bor edi.

Avvaliga Karim muvozanatni saqlashga qiynaldi. Otasi velosiped o‘rindig‘idan ushlab, unga to‘g‘riga qarashni va pedallarni bir tekis aylantirishni o‘rgatdi.

Uchinchi kuni Karim o‘zi mustaqil haydab ketdi! U boshiga himoya dubulg‘asini kiyib, faqat maxsus velosiped yo‘lagida yurardi.

Karim do‘stlariga ham yo‘l harakati qoidalariga rioya qilish naqadar muhimligini aytib berdi.`,
    targetWords: ['Karim', 'orzu', 'rul', 'jarangdor', 'qo‘ng‘iroq', 'to‘g‘riga', 'harakat', 'rioya'],
    vocabulary: [
      { word: 'Jarangdor', meaning: 'Tiniq va chiroyli jaranglaydigan ovozli', soundHighlight: 'O‘rtasida va oxirida R' },
      { word: 'Muvozanat', meaning: 'Yiqilmasdan tekis turish va harakatlanish qobiliyati', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Dubulg‘a', meaning: 'Velosiped haydaganda boshni himoya qiladigan kaskacha', soundHighlight: 'R tovushi yo‘q' },
      { word: 'Rioya qilish', meaning: 'Qoidalarni buzmasdan aniq bajarish', soundHighlight: 'Boshida R' },
    ],
    questions: [
      {
        id: 1,
        question: 'Karimning yangi velosipedi rulida nima bor edi?',
        options: ['Jarangdor kichkina qo‘ng‘iroq', 'Katta savat', 'Soat'],
        correctIndex: 0,
        explanation: 'Velosipedning rulida kichkina jarangdor qo‘ng‘irog‘i bor edi.',
      },
      {
        id: 2,
        question: 'Karim nechanchi kuni mustaqil velosiped haydab ketdi?',
        options: ['Birinchi kuni', 'Uchinchi kuni', 'O‘ninchi kuni'],
        correctIndex: 1,
        explanation: 'Otasi yordamida mashq qilib, uchinchi kuni mustaqil haydab ketdi.',
      },
      {
        id: 3,
        question: 'Karim xavfsizlik uchun nimalarga amal qildi?',
        options: ['Dubulg‘a kiydi va maxsus velosiped yo‘lagida yurdi', 'Katta mashina yo‘liga chiqdi', 'Juda tez haydadi'],
        correctIndex: 0,
        explanation: 'Karim himoya dubulg‘asini kiyib, faqat maxsus velosiped yo‘lagida yurdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Karim tug‘ilgan kunida qizil velosiped oldi', emoji: '🎁' },
      { id: 2, order: 2, text: 'Otasi bilan muvozanat saqlashni mashq qildi', emoji: '👨‍👦' },
      { id: 3, order: 3, text: 'Uchinchi kuni mustaqil velosiped haydab ketdi', emoji: '🚲' },
      { id: 4, order: 4, text: 'Dubulg‘a kiyib xavfsiz yo‘lakda yurishni odat qildi', emoji: '⛑️' },
    ],
    speakingPrompt: '«Karim», «orzu», «jarangdor» va «rioya» so‘zlarida R tovushini aniq talaffuz qiling.',
    moral: 'Sabr bilan mashq qilish har qanday mahoratni o‘rganishga imkon beradi, xavfsizlik qoidasi esa eng muhimi.',
  },

  // ===================== 2-SINF: L TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g2-l-2',
    title: 'Laziza va loydan ko‘zacha',
    targetSound: 'L',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🏺',
    summary: 'Laziza kulolchilik to‘garagida yumshoq loydan kichkina ko‘zacha yasab, uni gul naqshlari bilan bezaydi.',
    text: `Maktabda yangi kulolchilik to‘garagi ochildi. Laziza birinchi mashg‘ulotdayoq yumshoq loy bilan ishlashni yoqtirib qoldi.

Ustoz bolalarga loyni qo‘lda ezib, aylanadigan charxda kichik idish yasashni ko‘rsatdi. Laziza avval piyola, so‘ng ingichka bo‘yinli ko‘zacha yasadi.

Ko‘zacha quriganidan keyin Laziza unga moviy va oltin rangli lola naqshlarini chizdi.

U o‘z qo‘li bilan yasagan kulolchilik ko‘zachasini onasiga bayram sovg‘asi qilib topshirdi.`,
    targetWords: ['Laziza', 'kulolchilik', 'loy', 'piyola', 'lola', 'oltin', 'bolalar', 'ko‘zacha'],
    vocabulary: [
      { word: 'Kulolchilik', meaning: 'Loydan idish-tovoq va bezak buyumlari yasash hunari', soundHighlight: 'O‘rtasida L' },
      { word: 'Loy', meaning: 'Suv bilan qorilgan yumshoq tuproq', soundHighlight: 'Boshida L' },
      { word: 'Charx', meaning: 'Kulol loyga shakl beradigan aylanuvchi dastgoh', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Naqsh', meaning: 'Idish yoki matoga tushiriladigan chiroyli bezak', soundHighlight: 'L tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Laziza maktabda qaysi to‘garakka qatnasha boshladi?',
        options: ['Kulolchilik to‘garagiga', 'Shaxmat to‘garagiga', 'Raqs to‘garagiga'],
        correctIndex: 0,
        explanation: 'Laziza maktabda yangi ochilgan kulolchilik to‘garagiga qatnashdi.',
      },
      {
        id: 2,
        question: 'Laziza qurigan ko‘zachaga qanday naqsh chizdi?',
        options: ['Yulduzcha', 'Moviy va oltin rangli lola naqshlarini', 'Qush rasmini'],
        correctIndex: 1,
        explanation: 'Laziza ko‘zachani moviy va oltin rangli lola naqshlari bilan bezadi.',
      },
      {
        id: 3,
        question: 'Laziza yasagan ko‘zachasini kimga sovg‘a qildi?',
        options: ['Onasiga', 'Sinfdoshiga', 'Kutubxonaga'],
        correctIndex: 0,
        explanation: 'Laziza o‘z qo‘li bilan yasagan ko‘zachasini onasiga bayram sovg‘asi qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Laziza maktabdagi kulolchilik to‘garagiga yozildi', emoji: '🏫' },
      { id: 2, order: 2, text: 'Yumshoq loydan kichkina ko‘zacha yasadi', emoji: '🏺' },
      { id: 3, order: 3, text: 'Ko‘zachaga moviy va oltin lola naqshlarini chizdi', emoji: '🎨' },
      { id: 4, order: 4, text: 'Tayyor ko‘zachani onasiga sovg‘a qildi', emoji: '💝' },
    ],
    speakingPrompt: '«Laziza», «kulolchilik», «loy» va «lola» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Milliy hunarmandchilikni o‘rganish bolada did, sabr va mehnatsevarlikni tarbiyalaydi.',
  },
  {
    id: 'g2-l-3',
    title: 'Luqmon va baliqchilar ko‘li',
    targetSound: 'L',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🐟',
    summary: 'Luqmon bobosi bilan ko‘l bo‘yiga borib, qarmoqqa ilingan kichkina oltin baliqchani yana suvga qo‘yib yuboradi.',
    text: `Yakshanba kuni ertalab Luqmon bobosi bilan sokin ko‘l bo‘yiga bordi. Ko‘l suvi ko‘zgudek tiniq, atrofida baland qamishlar shovullardi.

Bobosi qarmoqni suvga tashladi. Bir ozdan so‘ng qarmoq qalqovuchi qimirlab ketdi! Luqmon ehtiyotlab ipni tortdi va kichkina yaltiroq baliqchani ko‘rdi.

«Bobo, qarang, bu baliqcha hali juda kichkina ekan, uni qo‘yib yuboraylik!» dedi Luqmon. Bobosi mamnun jilmaydi.

Luqmon baliqchani asta suvga tushirdi. Baliqcha dumi bilan suv sachratib, ko‘l tubiga suzib ketdi.`,
    targetWords: ['Luqmon', 'ko‘l', 'baland', 'qalqovuch', 'baliqcha', 'oltin', 'yaltiroq', 'sokin'],
    vocabulary: [
      { word: 'Ko‘l', meaning: 'Atrofi quruqlik bilan o‘ralgan tabiiy suv havzasi', soundHighlight: 'Oxirida L' },
      { word: 'Qalqovuch', meaning: 'Baliq ilinganini bildiruvchi suv yuzidagi belgi', soundHighlight: 'O‘rtasida L' },
      { word: 'Tiniq', meaning: 'Loyqa emas, tubi ko‘rinadigan toza suv', soundHighlight: 'L tovushi yo‘q' },
      { word: 'Yaltiroq', meaning: 'Quyosh nurida chiroyli porlaydigan', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Luqmon yakshanba kuni bobosi bilan qayerga bordi?',
        options: ['Sokin ko‘l bo‘yiga', 'Tog‘ tepasiga', 'Bog‘ga'],
        correctIndex: 0,
        explanation: 'Luqmon bobosi bilan tiniq va sokin ko‘l bo‘yiga bordi.',
      },
      {
        id: 2,
        question: 'Qarmoqqa qanday baliq ilindi?',
        options: ['Katta laqqa baliq', 'Kichkina yaltiroq baliqcha', 'Toshbaqa'],
        correctIndex: 1,
        explanation: 'Qarmoqqa hali juda kichkina yaltiroq baliqcha ilindi.',
      },
      {
        id: 3,
        question: 'Luqmon baliqchani nima qildi?',
        options: ['Chelakka soldi', 'Rahmi kelib yana ko‘l suviga qo‘yib yubordi', 'Mushukchaga berdi'],
        correctIndex: 1,
        explanation: 'Luqmon baliqcha kichkina ekanini aytib, uni asta ko‘lga qo‘yib yubordi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Luqmon bobosi bilan sokin ko‘l bo‘yiga keldi', emoji: '🏞️' },
      { id: 2, order: 2, text: 'Qarmoq qalqovuchi qimirlab kichik baliqcha ilindi', emoji: '🎣' },
      { id: 3, order: 3, text: 'Luqmon baliqchani qo‘yib yuborishni taklif qildi', emoji: '🐟' },
      { id: 4, order: 4, text: 'Baliqcha quvonib ko‘l tubiga suzib ketdi', emoji: '💧' },
    ],
    speakingPrompt: '«Luqmon», «ko‘l», «baliqcha» va «yaltiroq» so‘zlarida L tovushini aniq aytib bering.',
    moral: 'Tabiat jonzotlariga rahmdil bo‘lish inson qalbining go‘zalligidan darak beradi.',
  },
  {
    id: 'g2-l-4',
    title: 'Latofat va gulqog‘oz alifbo',
    targetSound: 'L',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🔤',
    summary: 'Latofat 1-sinfga chiqadigan ukasi uchun rangli kartonlardan rasmli alifbo kartochkalari tayyorlaydi.',
    text: `Latofatning ukasi Alibek kelasi yili maktabga boradi. U harflarni tezroq o‘rganishni istardi.

Latofat rangli qog‘oz, yelim va qalamlarni olib stolga o‘tirdi. U har bir harf uchun alohida kartochka yasadi: «O» ga — olma, «L» ga — lola, «F» ga — fil rasmini chizib yopishtirdi.

Kechqurun ular «So‘zni top» o‘yinini o‘ynashdi. Alibek rasmlarga qarab o‘nta harfni darhol eslab qoldi!

Onasi Latofatni maqtab: «Sen juda sabrli va mehribon opasan!» dedi.`,
    targetWords: ['Latofat', 'Alibek', 'yelim', 'alifbo', 'olma', 'lola', 'fil', 'alohida'],
    vocabulary: [
      { word: 'Alifbo', meaning: 'Tildagi barcha harflarning tartibli ro‘yxati', soundHighlight: 'O‘rtasida L' },
      { word: 'Yelim', meaning: 'Qog‘oz va buyumlarni bir-biriga yopishtiruvchi vosita', soundHighlight: 'O‘rtasida L' },
      { word: 'Alohida', meaning: 'Har biri mustaqil, ajratilgan holda', soundHighlight: 'O‘rtasida L' },
      { word: 'Sabrli', meaning: 'Tinch va muloyimlik bilan o‘rgatadigan', soundHighlight: 'O‘rtasida L' },
    ],
    questions: [
      {
        id: 1,
        question: 'Latofat ukasi Alibek uchun nima tayyorladi?',
        options: ['Rasmli alifbo kartochkalarini', 'Qog‘oz samolyot', 'Yog‘och quti'],
        correctIndex: 0,
        explanation: 'Latofat ukasi harflarni tez o‘rganishi uchun rasmli alifbo kartochkalari yasadi.',
      },
      {
        id: 2,
        question: 'Latofat «L» harfi kartochkasiga qanday rasm chizdi?',
        options: ['Lola rasmini', 'Olma rasmini', 'Fil rasmini'],
        correctIndex: 0,
        explanation: 'Latofat «L» harfiga lola, «O» ga olma va «F» ga fil rasmini chizdi.',
      },
      {
        id: 3,
        question: 'O‘yin natijasida Alibek nechta harfni eslab qoldi?',
        options: ['Ikkita', 'O‘nta', 'Bitta'],
        correctIndex: 1,
        explanation: '«So‘zni top» o‘yini orqali Alibek o‘nta harfni darhol eslab qoldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Latofat ukasiga harflarni o‘rgatishga qaror qildi', emoji: '💡' },
      { id: 2, order: 2, text: 'Rangli qog‘oz va yelim bilan alifbo kartochkalari yasadi', emoji: '🔤' },
      { id: 3, order: 3, text: 'Alibek bilan «So‘zni top» o‘yinini o‘ynadi', emoji: '🎮' },
      { id: 4, order: 4, text: 'Alibek o‘nta harfni o‘rgandi, onasi Latofatni maqtadi', emoji: '🌟' },
    ],
    speakingPrompt: '«Latofat», «Alibek», «alifbo» va «lola» so‘zlarida L tovushini aniq talaffuz qiling.',
    moral: 'Bilgan bilimni kichiklarga o‘yin orqali o‘rgatish eng go‘zal mehr belgisidir.',
  },

  // ===================== 2-SINF: SH TOVUSHI (4 ta) =====================
  {
    id: 'g2-sh-1',
    title: 'Shohida va shifokor o‘yini',
    targetSound: 'SH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🩺',
    summary: 'Shohida o‘yinchoq ayiqchasini davolash o‘yinini o‘ynab, gigiyena va sog‘lom turmush qoidalarini o‘rganadi.',
    text: `Shohida katta bo‘lganda bolalar shifokori bo‘lishni orzu qiladi. Uning oq xalati va o‘yinchoq shifokor jomadoni bor.

Bugun Shohida ayiqchasi Mishani «ko‘rikdan» o‘tkazdi. «Misha, kecha sovuq suv ichdingmi? Keling, haroratingni o‘lchaymiz!» dedi u jiddiy ohangda.

Keyin Shohida ukasi Shavkatga ham tushuntirdi: «Har kuni qo‘lni sovunlab yuvish, sabzavot va meva yeyish kishini shamollashdan asraydi».

Onasi Shohidaning foydali maslahatlarini eshitib: «Haqiqiy yosh shifokor bo‘libsan-ku!» deb kulimsiradi.`,
    targetWords: ['Shohida', 'shifokor', 'Misha', 'Shavkat', 'yuvish', 'shamollash', 'yosh', 'maslahat'],
    vocabulary: [
      { word: 'Shifokor', meaning: 'Bemorlarni davolaydigan va sog‘liqni asraydigan mutaxassis', soundHighlight: 'Boshida SH' },
      { word: 'Shamollash', meaning: 'Sovuq qotish natijasida kelib chiqadigan kasallik', soundHighlight: 'Boshida va oxirida SH' },
      { word: 'Ko‘rik', meaning: 'Shifokorning bemor sog‘lig‘ini tekshirishi', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Harorat', meaning: 'Tana issiqlik darajasi', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shohida katta bo‘lganda qaysi kasbni tanlamoqchi?',
        options: ['Bolalar shifokori', 'Oshpaz', 'Uchuvchi'],
        correctIndex: 0,
        explanation: 'Shohida katta bo‘lganda bolalar shifokori bo‘lishni orzu qiladi.',
      },
      {
        id: 2,
        question: 'Shohida o‘yin davomida kimni ko‘rikdan o‘tkazdi?',
        options: ['Ayiqchasi Mishani', 'Kuchukchasini', 'Qo‘g‘irchoqni'],
        correctIndex: 0,
        explanation: 'Shohida o‘yinchoq ayiqchasi Mishani ko‘rikdan o‘tkazdi.',
      },
      {
        id: 3,
        question: 'Shamollashdan saqlanish uchun Shohida qanday maslahat berdi?',
        options: ['Qo‘lni sovunlab yuvish va meva-sabzavot yeyish', 'Ko‘p muzqaymoq yeyish', 'Uydan chiqmaslik'],
        correctIndex: 0,
        explanation: 'Shohida qo‘lni toza yuvish va foydali meva-sabzavot yeyish kerakligini tushuntirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shohida oq xalatini kiyib shifokor o‘yinini boshladi', emoji: '🩺' },
      { id: 2, order: 2, text: 'Ayiqchasi Mishaning haroratini o‘lchadi', emoji: '🧸' },
      { id: 3, order: 3, text: 'Ukasi Shavkatga ozodalik qoidalarini tushuntirdi', emoji: '🧼' },
      { id: 4, order: 4, text: 'Onasi Shohidaning bilimdonligini maqtadi', emoji: '👏' },
    ],
    speakingPrompt: '«Shohida», «shifokor», «Shavkat» va «shamollash» so‘zlarida SH tovushini aniq talaffuz qiling.',
    moral: 'Sog‘liqni saqlash qoidalarini bolalikdan bilish va bajarish kasalliklardan asraydi.',
  },
  {
    id: 'g2-sh-2',
    title: 'Shaharchadagi shirin nonvoyxona',
    targetSound: 'SH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🥖',
    summary: 'Shomurod erta tongda bobosi bilan mahalla nonvoyxonasiga borib, issiq shirmon non qanday yopilishini ko‘radi.',
    text: `Tong saharda ko‘chadan issiq nonning xushbo‘y hidi taralardi. Shomurod bobosi bilan mahalla burchagidagi shinam nonvoyxonaga kirdi.

Nonvoy usta Xoshim aka tandir yonida chaqqon ishlardi. U xamirga chiroyli chekich urib, ustiga kunjut sepdi va qizigan tandirga yopdi.

«Mana bu yumshoq va mazali shirmon non!» dedi Xoshim aka tandirdan qizarib chiqqan nonni uzatib.

Shomurod issiq nonni dasturxonga olib keldi va nonvoyning mashaqqatli mehnatini qadrlash kerakligini angladi.`,
    targetWords: ['Shomurod', 'xushbo‘y', 'shinam', 'Xoshim', 'shirmon', 'yumshoq', 'ishlardi', 'mashaqqatli'],
    vocabulary: [
      { word: 'Shirmon non', meaning: 'No‘xat suvi va sut bilan qoriladigan juda mazali milliy non', soundHighlight: 'Boshida SH' },
      { word: 'Chekich', meaning: 'Non o‘rtasiga naqsh tushiradigan yog‘och asbob', soundHighlight: 'SH tovushi yo‘q' },
      { word: 'Mashaqqatli', meaning: 'Ko‘p kuch va sabr talab qiladigan mehnat', soundHighlight: 'O‘rtasida SH' },
      { word: 'Shinam', meaning: 'Ozoda, issiq va ko‘rkam joy', soundHighlight: 'Boshida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shomurod tong saharda bobosi bilan qayerga kirdi?',
        options: ['Mahalladagi shinam nonvoyxonaga', 'Maktabga', 'Kutubxonaga'],
        correctIndex: 0,
        explanation: 'Shomurod bobosi bilan issiq non hidi taralgan nonvoyxonaga kirdi.',
      },
      {
        id: 2,
        question: 'Nonvoy usta Xoshim aka xamir ustiga nima sepdi?',
        options: ['Shakar', 'Kunjut', 'Tuz'],
        correctIndex: 1,
        explanation: 'Xoshim aka xamirga chekich urib, ustiga kunjut sepdi.',
      },
      {
        id: 3,
        question: 'Shomurod bu tashrifdan qanday muhim saboq oldi?',
        options: ['Nonvoyning mashaqqatli mehnatini qadrlash kerakligini', 'Non yopish juda osonligini', 'Faqat shirinlik yeyishni'],
        correctIndex: 0,
        explanation: 'Shomurod issiq non qanday mashaqqat bilan pishirilishini ko‘rib, nonni qadrlashni angladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shomurod bobosi bilan tongda nonvoyxonaga kirdi', emoji: '🌅' },
      { id: 2, order: 2, text: 'Usta Xoshim aka xamirga chekich urib tandirga yopdi', emoji: '🔥' },
      { id: 3, order: 3, text: 'Tandirdan qizarib pishgan issiq shirmon non chiqdi', emoji: '🥖' },
      { id: 4, order: 4, text: 'Shomurod nonni hurmat bilan dasturxonga keltirdi', emoji: '🍽️' },
    ],
    speakingPrompt: '«Shomurod», «shinam», «Xoshim» va «shirmon» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Non — rizq-ro‘zimiz; nonvoylar mehnatini hurmat qilish va nonni uvol qilmaslik kerak.',
  },
  {
    id: 'g2-sh-3',
    title: 'Shashka musobaqasidagi do‘stlik',
    targetSound: 'SH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🎲',
    summary: 'Shuhratjon va Alisher sinf shashka o‘yinida bellashib, halol o‘yin qoidalariga amal qilishadi.',
    text: `Tanaffusda 2-sinf o‘quvchilari sinf burchagida shashka o‘ynashdi. Shuhratjon oq donalarni, Alisher esa qora donalarni oldi.

O‘yin juda qiziqarli kechdi. Shuhratjon shoshilmasdan o‘ylab yurish qildi va ikkita qora donani urib oldi. Alisher ham bo‘sh kelmay, chiroyli javob yurishini topdi.

Oxirida Shuhratjon bitta dona farqi bilan g‘olib bo‘ldi. Alisher xafa bo‘lmay do‘stining qo‘lini siqdi: «Yaxshi o‘ynading, ertaga yana bellashamiz!»

Sinfdoshlari ularning samimiy do‘stligini ko‘rib qarsak chalishdi.`,
    targetWords: ['shashka', 'Shuhratjon', 'Alisher', 'shoshilmasdan', 'yurish', 'bellashamiz', 'yaxshi'],
    vocabulary: [
      { word: 'Shashka', meaning: 'Oq va qora katakli taxtada o‘ynaladigan aql o‘yini', soundHighlight: 'Boshida va o‘rtasida SH' },
      { word: 'Yurish', meaning: 'O‘yin donasini navbatdagi katakka surish', soundHighlight: 'Oxirida SH' },
      { word: 'Bellashish', meaning: 'Do‘stona musobaqalashish', soundHighlight: 'O‘rtasida va oxirida SH' },
      { word: 'Samimiy', meaning: 'Chin dildan, hasadsiz va do‘stona', soundHighlight: 'SH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Bolalar tanaffusda qaysi o‘yinni o‘ynashdi?',
        options: ['Shashka', 'Futbol', 'Bekinmachoq'],
        correctIndex: 0,
        explanation: 'Shuhratjon va Alisher sinf burchagida shashka o‘ynashdi.',
      },
      {
        id: 2,
        question: 'Shuhratjon g‘alaba qozonishida nima yordam berdi?',
        options: ['Shoshilmasdan o‘ylab yurish qilgani', 'Tez-tez donalarni surgani', 'Yordam so‘ragani'],
        correctIndex: 0,
        explanation: 'Shuhratjon shoshilmasdan puxta o‘ylab yurish qildi.',
      },
      {
        id: 3,
        question: 'O‘yin tugagach Alisher o‘zini qanday tutdi?',
        options: ['Xafa bo‘lib ketib qoldi', 'Do‘stining qo‘lini siqib tabrikladi', 'Donalarni sochib yubordi'],
        correctIndex: 1,
        explanation: 'Alisher halol o‘yin odobini ko‘rsatib, do‘stining qo‘lini siqib tabrikladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shuhratjon va Alisher shashka taxtasini qo‘yishdi', emoji: '🎲' },
      { id: 2, order: 2, text: 'Ikkovlon shoshilmasdan o‘ylab yurish qilishdi', emoji: '🤔' },
      { id: 3, order: 3, text: 'Shuhratjon bitta dona farqi bilan g‘olib bo‘ldi', emoji: '🏆' },
      { id: 4, order: 4, text: 'Alisher do‘stini tabriklab halol o‘yin namunasini ko‘rsatdi', emoji: '🤝' },
    ],
    speakingPrompt: '«Shashka», «Shuhratjon», «shoshilmasdan» va «yurish» so‘zlarida SH tovushini aniq ayting.',
    moral: 'Musobaqada yutish ham, mag‘lubiyatni mardlarcha qabul qilish ham haqiqiy odob belgisidir.',
  },
  {
    id: 'g2-sh-4',
    title: 'Shabnam tomchisi va quyosh',
    targetSound: 'SH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🌅',
    summary: 'Shahnoza erta tongda bog‘dagi barglarda yaltirab turgan shabnam tomchilarini kuzatib kichik she’r yozadi.',
    text: `Bahor tongida Shahnoza derazani ochdi. Tashqarida mayin shabada esib, qushlar xushovoz sayrardi.

U bog‘ga tushib, atirgul barglarida mitti marvariddek yaltirab turgan shabnam tomchilarini ko‘rdi. Quyosh nuri tushishi bilan tomchilar kamalakdek tovlanardi.

Shahnoza bu go‘zallikdan ilhomlanib, daftariga to‘rt qatorli kichik she’r yozdi.

Maktabda adabiyot darsida Shahnoza o‘z she’rini ifodali o‘qib berdi va sinfdoshlarining olqishiga sazovor bo‘ldi.`,
    targetWords: ['Shahnoza', 'tashqarida', 'shabada', 'qushlar', 'shabnam', 'she’r', 'tushishi', 'olqish'],
    vocabulary: [
      { word: 'Shabnam', meaning: 'Erta tongda barglarda hosil bo‘ladigan tiniq suv tomchisi', soundHighlight: 'Boshida SH' },
      { word: 'She’r', meaning: 'Qofiyali va ohangdor badiiy asar', soundHighlight: 'Boshida SH' },
      { word: 'Olqish', meaning: 'Yoqqan ish uchun qarsak va maqtov', soundHighlight: 'Oxirida SH' },
      { word: 'Tovlanish', meaning: 'Nur ostida turli ranglarda jilvalanish', soundHighlight: 'Oxirida SH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Shahnoza erta tongda atirgul barglarida nimani ko‘rdi?',
        options: ['Marvariddek yaltiragan shabnam tomchilarini', 'Qor uchqunini', 'Chumolilarni'],
        correctIndex: 0,
        explanation: 'Shahnoza atirgul barglarida yaltirab turgan shabnam tomchilarini ko‘rdi.',
      },
      {
        id: 2,
        question: 'Tabiat go‘zalligidan ilhomlangan Shahnoza nima yozdi?',
        options: ['To‘rt qatorli kichik she’r', 'Xat', 'E’lon'],
        correctIndex: 0,
        explanation: 'Shahnoza daftariga bahor va shabnam haqida to‘rt qatorli she’r yozdi.',
      },
      {
        id: 3,
        question: 'Sinfdoshlari Shahnozaning she’rini qanday kutib olishdi?',
        options: ['Olqishlar bilan', 'Eshitishmadi', 'Kulib qo‘yishdi'],
        correctIndex: 0,
        explanation: 'Shahnoza she’rni ifodali o‘qib, sinfdoshlarining olqishiga sazovor bo‘ldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Shahnoza erta tongda bog‘ga tushdi', emoji: '🌅' },
      { id: 2, order: 2, text: 'Barglarda kamalakdek tovlangan shabnamni ko‘rdi', emoji: '💧' },
      { id: 3, order: 3, text: 'Ilhomlanib daftariga kichik she’r yozdi', emoji: '✍️' },
      { id: 4, order: 4, text: 'Maktabda she’rini o‘qib olqishlarga sazovor bo‘ldi', emoji: '👏' },
    ],
    speakingPrompt: '«Shahnoza», «shabnam», «she’r» va «olqish» so‘zlarida SH tovushini tiniq aytib bering.',
    moral: 'Atrofdagi go‘zallikni ko‘ra bilish insonni ijodkor va nozik didli qiladi.',
  },

  // ===================== 2-SINF: S TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g2-s-2',
    title: 'Saida va sariq kungaboqar',
    targetSound: 'S',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🌻',
    summary: 'Saida hovli chetiga ekkan kungaboqar urug‘ini parvarish qilib, uning quyoshga qarab burilishini kuzatadi.',
    text: `Bahor oxirida Saida hovlining quyoshli chetiga uchta kungaboqar urug‘ini ekdi. U har kuni kechqurun tuproqqa salqin suv quyib turdi.

Ikki hafta o‘tib yashil novdachalar unib chiqdi. Yoz o‘rtasiga kelib ular Saidaning bo‘yidan ham baland o‘sib, katta sariq gullar ochdi.

Saida ajoyib bir sirni payqadi: ertalab kungaboqar sharqqa, kechqurun esa g‘arbga qarab turardi! Onasi aytdiki, bu gul doim quyosh nurini kuzatib boradi.

Kuzda Saida pishgan kungaboqar pistalarini qushlarga qishki ozuqa sifatida saqlab qo‘ydi.`,
    targetWords: ['Saida', 'sariq', 'salqin', 'suv', 'o‘sib', 'sir', 'pista', 'saqlab'],
    vocabulary: [
      { word: 'Kungaboqar', meaning: 'Guli quyoshga qarab buriladigan baland sariq o‘simlik', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Sir', meaning: 'Boshida noma’lum bo‘lgan qiziqarli xususiyat', soundHighlight: 'Boshida S' },
      { word: 'Saqlash', meaning: 'Keyin ishlatish uchun avaylab olib qo‘yish', soundHighlight: 'Boshida S' },
      { word: 'Novda', meaning: 'Urug‘dan yangi unib chiqqan yosh o‘simlik', soundHighlight: 'S tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Saida hovlining quyoshli chetiga nima ekdi?',
        options: ['Uchta kungaboqar urug‘ini', 'Bug‘doy', 'Atirgul'],
        correctIndex: 0,
        explanation: 'Saida bahor oxirida hovlining quyoshli chetiga uchta kungaboqar urug‘ini ekdi.',
      },
      {
        id: 2,
        question: 'Saida kungaboqarning qanday ajoyib sirini payqadi?',
        options: ['Gul doim quyoshga qarab burilib turishini', 'Kechasi o‘sishini', 'Rangi ko‘kka aylanishini'],
        correctIndex: 0,
        explanation: 'Saida kungaboqar ertalab sharqqa, kechqurun g‘arbga qarab quyoshni kuzatishini payqadi.',
      },
      {
        id: 3,
        question: 'Kuzda Saida kungaboqar pistalarini nima uchun saqlab qo‘ydi?',
        options: ['Qushlarga qishki ozuqa berish uchun', 'Sotish uchun', 'O‘yin uchun'],
        correctIndex: 0,
        explanation: 'Saida qishda qushlarni boqish uchun kungaboqar pistalarini saqlab qo‘ydi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Saida hovliga kungaboqar urug‘larini ekib sug‘ordi', emoji: '🌱' },
      { id: 2, order: 2, text: 'Yozda baland va chiroyli sariq kungaboqarlar ochildi', emoji: '🌻' },
      { id: 3, order: 3, text: 'Gulning quyosh ortidan burilish sirini bilib oldi', emoji: '☀️' },
      { id: 4, order: 4, text: 'Kuzda pistalarni qushlar uchun saqlab qo‘ydi', emoji: '🐦' },
    ],
    speakingPrompt: '«Saida», «sariq», «salqin», «sir» va «saqlab» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'Tabiatni kuzatish va parvarishlash bolaga ham bilim, ham mehr-shafqat o‘rgatadi.',
  },
  {
    id: 'g2-s-3',
    title: 'Sinf kutubxonasidagi sovg‘a',
    targetSound: 'S',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '📚',
    summary: 'Samira o‘zi o‘qib tugatgan ertak kitobini sinf kutubxonasiga sovg‘a qilib, kitob almashish an’anasini boshlaydi.',
    text: `2-sinf xonasida kichkina sinf kutubxonasi bor edi. Samira har hafta u yerdan yangi kitob olib o‘qirdi.

Bir kuni Samira uyda o‘qib tugatgan «Sehrli sandiq» ertak kitobini chiroyli qilib o‘radi va sinfga olib keldi. U kitobni sinf javoniga qo‘yib dedi: «Endi barcha sinfdoshlarim ham bu qiziqarli ertakni o‘qishlari mumkin!»

Bu fikr hamma bolalarga yoqdi. Ertasi kuni Sarvar, Sevara va Sobir ham uylaridan bittadan sevimli kitoblarini keltirishdi.

Bir hafta ichida sinf javoni turli-tuman ertak va hikoya kitoblariga to‘lib ketdi.`,
    targetWords: ['Samira', 'sinf', 'sehrli', 'sandiq', 'sinfdoshlar', 'Sarvar', 'Sevara', 'Sobir', 'sevimli'],
    vocabulary: [
      { word: 'Sinf kutubxonasi', meaning: 'O‘quvchilar birga foydalanadigan sinfdagi kitob javoni', soundHighlight: 'Boshida S' },
      { word: 'Sehrli', meaning: 'Ertaklarda uchraydigan mo‘jizali hodisa', soundHighlight: 'Boshida S' },
      { word: 'Sevimli', meaning: 'Juda yoqtiriladigan, qadrli', soundHighlight: 'Boshida S' },
      { word: 'An’ana', meaning: 'Hamma yoqtirib davom ettiradigan yaxshi odat', soundHighlight: 'S tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Samira sinf kutubxonasiga qaysi kitobni olib keldi?',
        options: ['«Sehrli sandiq» ertak kitobini', 'Matematika daftarini', 'Rasm albomini'],
        correctIndex: 0,
        explanation: 'Samira o‘zi o‘qib tugatgan «Sehrli sandiq» ertak kitobini sinf javoniga sovg‘a qildi.',
      },
      {
        id: 2,
        question: 'Samiraning tashabbusini kimlar qo‘llab-quvvatladi?',
        options: ['Sarvar, Sevara va Sobir ham sevimli kitoblarini olib kelishdi', 'Hech kim qo‘shilmadi', 'Faqat ustoz'],
        correctIndex: 0,
        explanation: 'Sinfdoshlariga bu g‘oya yoqib, ular ham bittadan sevimli kitoblarini olib kelishdi.',
      },
      {
        id: 3,
        question: 'Bir hafta ichida sinf kutubxonasida qanday o‘zgarish bo‘ldi?',
        options: ['Javon turli ertak va hikoya kitoblariga to‘lib ketdi', 'Kitoblar kamayib qoldi', 'Javon ko‘chirildi'],
        correctIndex: 0,
        explanation: 'Bolalarning hamjihatligi bilan sinf javoni qiziqarli kitoblarga to‘ldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Samira «Sehrli sandiq» kitobini o‘qib tugatdi', emoji: '📖' },
      { id: 2, order: 2, text: 'Kitobni sinf kutubxonasiga sovg‘a qilib olib keldi', emoji: '🎁' },
      { id: 3, order: 3, text: 'Sarvar, Sevara va Sobir ham o‘z kitoblarini qo‘shishdi', emoji: '🤝' },
      { id: 4, order: 4, text: 'Sinf javoni ajoyib kitoblar bilan boyib ketdi', emoji: '📚' },
    ],
    speakingPrompt: '«Samira», «sinf», «sehrli», «sandiq» va «sevimli» so‘zlarida S tovushini tiniq aytib bering.',
    moral: 'Yaxshi tashabbus boshqalarga ham o‘rnak bo‘ladi va butun jamoaga foyda keltiradi.',
  },
  {
    id: 'g2-s-4',
    title: 'Sayyoh chumchuq va issiq uya',
    targetSound: 'S',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🐦',
    summary: 'Sulton deraza tokchasida uya qurayotgan chumchuqqa yumshoq paxta va somon bo‘laklarini qoldiradi.',
    text: `Erta bahorda Sulton uyining ayvonida bir juft chaqqon chumchuq paydo bo‘ldi. Ular tokcha burchagiga uya qurish uchun xas-cho‘p tashishayotgan edi.

Sulton ularni cho‘chitmaslik uchun sekin kuzatdi. Chumchuqlar yumshoq to‘shama izlab uzoqqa uchib borib kelishardi.

Sulton onasidan ruxsat olib, hovlidagi skameyka ustiga ozgina toza paxta va mayin somon bo‘laklarini qo‘yib qo‘ydi.

Chumchuqlar darhol paxta va somonni olib, juda issiq va qulay uya qurishdi. Yozda u yerdan mitti polaponlarning quvnoq ovozi eshitila boshladi.`,
    targetWords: ['Sulton', 'sokin', 'sekin', 'skameyka', 'somon', 'issiq', 'sayroqi'],
    vocabulary: [
      { word: 'Somon', meaning: 'Bug‘doy poyasidan qoladigan yumshoq quruq poya', soundHighlight: 'Boshida S' },
      { word: 'Polapon', meaning: 'Tuxumdan yangi chiqqan kichkina qush bolasi', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Ayvon', meaning: 'Uy oldidagi ochiq va salqin maydoncha', soundHighlight: 'S tovushi yo‘q' },
      { word: 'Cho‘chitmaslik', meaning: 'Qo‘rqitib yubormasdan sokin turish', soundHighlight: 'O‘rtasida S' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chumchuqlar Sultonning uyida qayerga uya qura boshlashdi?',
        options: ['Ayvon tokchasi burchagiga', 'Darvoza ustiga', 'Oshxona ichiga'],
        correctIndex: 0,
        explanation: 'Bir juft chumchuq ayvondagi tokcha burchagiga uya qura boshladi.',
      },
      {
        id: 2,
        question: 'Sulton qushlarga qanday yordam berdi?',
        options: ['Skameyka ustiga toza paxta va mayin somon qo‘yib qo‘ydi', 'Qafas sotib oldi', 'Uya yasab berdi'],
        correctIndex: 0,
        explanation: 'Sulton qushlar uya qurishda qiynalmasligi uchun paxta va somon qoldirdi.',
      },
      {
        id: 3,
        question: 'Yozda uya ichidan kimlarning ovozi eshitildi?',
        options: ['Mitti polaponlarning quvnoq ovozi', 'Mushukchaning', 'Qarg‘aning'],
        correctIndex: 0,
        explanation: 'Issiq uyada mitti chumchuq polaponlari dunyoga keldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ayvonda bir juft chumchuq uya qura boshladi', emoji: '🐦' },
      { id: 2, order: 2, text: 'Sulton ularni cho‘chitmay sekin kuzatdi', emoji: '👀' },
      { id: 3, order: 3, text: 'Skameykaga toza paxta va mayin somon qoldirdi', emoji: '🌾' },
      { id: 4, order: 4, text: 'Yozda uyadan mitti polaponlar ovozi eshitildi', emoji: '🐣' },
    ],
    speakingPrompt: '«Sulton», «sekin», «skameyka», «somon» va «issiq» so‘zlarida S tovushini aniq talaffuz qiling.',
    moral: 'Tabiatga ozgina e’tibor va mehribonlik ko‘rsatish hayotni yanada go‘zal qiladi.',
  },

  // ===================== 2-SINF: CH TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g2-ch-2',
    title: 'Chiroyli chizmachilik darsi',
    targetSound: 'CH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '📐',
    summary: 'Chingiz chizg‘ich yordamida geometrik shakllardan kichik shaharcha maketini chizib sinfni hayratlantiradi.',
    text: `Bugun tasviriy san’at darsida ustoz bolalarga chizg‘ich bilan ishlashni o‘rgatdi. Topshiriq — uchburchak, to‘rtburchak va doiralardan uy rasmini chizish edi.

Chingiz chizg‘ichni tekis qo‘yib, avval kichik uy, keyin uning yoniga daraxtlar va chiroyli ko‘prikcha chizdi. Uchburchaklardan uyning tomini, kichik kvadratlardan esa derazachalarni yasadi.

Ustozi Chingizning daftarini ko‘rib: «Juda aniq va chiroyli chiqibdi! Haqiqiy yosh me’morsan!» deb maqtadi.

Chingiz do‘stlariga ham chizg‘ichni qanday tekis ushlashni bajonidil ko‘rsatib berdi.`,
    targetWords: ['Chingiz', 'chizg‘ich', 'uchburchak', 'to‘rtburchak', 'chizdi', 'ko‘prikcha', 'chiroyli'],
    vocabulary: [
      { word: 'Chizg‘ich', meaning: 'To‘g‘ri chiziq chizish va o‘lchash asbobi', soundHighlight: 'Boshida va oxirida CH' },
      { word: 'Uchburchak', meaning: 'Uchta tomoni va uchta burchagi bor shakl', soundHighlight: 'O‘rtasida CH' },
      { word: 'Me’mor', meaning: 'Binolar va shaharlar loyihasini chizuvchi mutaxassis', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Ko‘prikcha', meaning: 'Ariq yoki daryo ustidagi kichik o‘tish joyi', soundHighlight: 'Oxirida CH' },
    ],
    questions: [
      {
        id: 1,
        question: 'Tasviriy san’at darsida qaysi asbob bilan ishlash o‘rgatildi?',
        options: ['Chizg‘ich bilan', 'Pichoq bilan', 'Kompas bilan'],
        correctIndex: 0,
        explanation: 'Ustoz bolalarga chizg‘ich yordamida tekis shakllar chizishni o‘rgatdi.',
      },
      {
        id: 2,
        question: 'Chingiz uylarning tomini qaysi shakldan chizdi?',
        options: ['Uchburchaklardan', 'Doiralardan', 'Egri chiziqlardan'],
        correctIndex: 0,
        explanation: 'Chingiz uchburchaklardan uyning tomini, kvadratlardan derazachalarni chizdi.',
      },
      {
        id: 3,
        question: 'Ustozi Chingizni kimga o‘xshatdi?',
        options: ['Haqiqiy yosh me’morga', 'Haydovchiga', 'Sportchiga'],
        correctIndex: 0,
        explanation: 'Chizmalari tekis va chiroyli chiqqani uchun ustozi uni yosh me’mor deb maqtadi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Ustoz darsda chizg‘ich bilan shakllar chizishni tushuntirdi', emoji: '📐' },
      { id: 2, order: 2, text: 'Chingiz uchburchak va to‘rtburchaklardan uycha chizdi', emoji: '🏠' },
      { id: 3, order: 3, text: 'Ustozi uning aniq ishini ko‘rib yosh me’mor deb maqtadi', emoji: '⭐' },
      { id: 4, order: 4, text: 'Chingiz sinfdoshlariga chizg‘ich tutishni ko‘rsatdi', emoji: '🤝' },
    ],
    speakingPrompt: '«Chingiz», «chizg‘ich», «uchburchak» va «chiroyli» so‘zlarida CH tovushini aniq ayting.',
    moral: 'Aniqlik va tartib bilan bajarilgan har bir topshiriq chiroyli natija beradi.',
  },
  {
    id: 'g2-ch-3',
    title: 'Chorbog‘dagi chigirtka kuyi',
    targetSound: 'CH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🦗',
    summary: 'Chamanoy yozgi oqshomda bobosining chorbog‘ida chigirtkalar kuyini tinglab, tabiat tovushlarini farqlaydi.',
    text: `Yoz oqshomida Chamanoy bobosining salqin chorbog‘ida so‘rida o‘tirardi. Quyosh botib, atrofga yoqimli salqinlik tushdi.

Birdan butalar orasidan «chir-chir, chir-chir» degan bir maromdagi kuy eshitila boshladi. «Bobo, bu qaysi qush?» deb so‘radi Chamanoy.

Bobosi jilmayib tushuntirdi: «Bu qush emas, qizim, yashil chigirtka! U qanotchalarini bir-biriga ishqalab shunday ohang chiqaradi».

Chamanoy ko‘zlarini yumib, chigirtkalar, ariqcha suvi va barglar shitirlashidan iborat tabiat kuyini zavq bilan tingladi.`,
    targetWords: ['Chamanoy', 'chorbog‘', 'chigirtka', 'chir-chir', 'qanotcha', 'ariqcha', 'chiqaradi'],
    vocabulary: [
      { word: 'Chorbog‘', meaning: 'Daraxt va gullarga boy dam olish bog‘i', soundHighlight: 'Boshida CH' },
      { word: 'Qanotcha', meaning: 'Hasharotlarning kichik va yupqa qanoti', soundHighlight: 'Oxirida CH' },
      { word: 'Ohang', meaning: 'Yoqimli takrorlanuvchi musiqa yoki tovush', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'So‘ri', meaning: 'Hovli yoki bog‘dagi yog‘och dam olish supasi', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Yoz oqshomida butalar orasidan qanday ovoz eshitildi?',
        options: ['«Chir-chir» degan chigirtka kuyi', 'Mushuk miyovi', 'Yomg‘ir ovozi'],
        correctIndex: 0,
        explanation: 'Butalar orasidan yashil chigirtkaning «chir-chir» degan kuyi eshitildi.',
      },
      {
        id: 2,
        question: 'Chigirtka qanday qilib ohang chiqarar ekan?',
        options: ['Qanotchalarini bir-biriga ishqalab', 'Tumshug‘i bilan', 'Suvga urib'],
        correctIndex: 0,
        explanation: 'Bobosi chigirtka qanotchalarini bir-biriga ishqalab ohang chiqarishini tushuntirdi.',
      },
      {
        id: 3,
        question: 'Chamanoy tabiat kuyida yana qaysi tovushlarni eshitdi?',
        options: ['Ariqcha suvi va barglar shitirlashini', 'Mashina signalini', 'Qo‘ng‘iroqni'],
        correctIndex: 0,
        explanation: 'U chigirtkalar, ariqcha suvi va barglar shitirlashini zavq bilan tingladi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chamanoy oqshomda bobosining chorbog‘ida o‘tirdi', emoji: '🌆' },
      { id: 2, order: 2, text: 'Butalar orasidan «chir-chir» degan kuy eshitildi', emoji: '🦗' },
      { id: 3, order: 3, text: 'Bobosi chigirtka qanday ovoz chiqarishini tushuntirdi', emoji: '👴' },
      { id: 4, order: 4, text: 'Chamanoy tabiatning go‘zal kuyini tinglab zavqlandi', emoji: '🎶' },
    ],
    speakingPrompt: '«Chamanoy», «chorbog‘», «chigirtka» va «ariqcha» so‘zlarida CH tovushini aniq ayting.',
    moral: 'Tabiatni diqqat bilan tinglay olgan bola uning ko‘plab qiziqarli sirlarini kashf etadi.',
  },
  {
    id: 'g2-ch-4',
    title: 'Chaqqon cho‘poncha va qo‘zichoq',
    targetSound: 'CH',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🐑',
    summary: 'Kichkina cho‘poncha qirda podadan ajralib qolgan oq qo‘zichoqni izlab topib onasiga qaytaradi.',
    text: `Bahorda tog‘ etagidagi yashil qirda qo‘ylar o‘tlab yurardi. Bobosiga yordamga chiqqan Chaqqonbek kichkina oq qo‘zichoqni juda yaxshi ko‘rardi.

Bir payt u qarasa, oq qo‘zichoq podada ko‘rinmayapti! Chaqqonbek xavotirlanib, darhol atrofni qidira boshladi.

U kichik chashma bo‘yidagi yumshoq o‘tlar orasidan «ba-a» degan ingichka ovozni eshitdi. Qo‘zichoq gul hidlayman deb podadan uzoqlashib qolgan ekan.

Chaqqonbek qo‘zichoqni quchoqlab podaga olib keldi. Bobosi uning hushyorligi uchun maqtov aytdi.`,
    targetWords: ['Chaqqonbek', 'cho‘poncha', 'qo‘zichoq', 'chashma', 'ingichka', 'quchoqlab', 'chiqqan'],
    vocabulary: [
      { word: 'Qo‘zichoq', meaning: 'Qo‘yning kichkina yumshoq bolasi', soundHighlight: 'O‘rtasida CH' },
      { word: 'Chashma', meaning: 'Tog‘ etagidan chiqadigan toza buloq', soundHighlight: 'Boshida CH' },
      { word: 'Poda', meaning: 'Birga o‘tlab yuradigan qo‘ylar to‘dasi', soundHighlight: 'CH tovushi yo‘q' },
      { word: 'Hushyorlik', meaning: 'Diqqatli va sergak bo‘lish fazilati', soundHighlight: 'CH tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Chaqqonbek qirda nimani yo‘qotib qo‘ydi?',
        options: ['Kichkina oq qo‘zichoqni', 'Qalpog‘ini', 'Kuchukchasini'],
        correctIndex: 0,
        explanation: 'Oq qo‘zichoq gul hidlab yurib podadan ajralib qolgan edi.',
      },
      {
        id: 2,
        question: 'Chaqqonbek qo‘zichoqni qayerdan topdi?',
        options: ['Kichik chashma bo‘yidagi o‘tlar orasidan', 'Daraxt ustidan', 'Uy hovlisidan'],
        correctIndex: 0,
        explanation: 'U chashma bo‘yidagi yumshoq o‘tlar orasidan qo‘zichoq ovozini eshitib topdi.',
      },
      {
        id: 3,
        question: 'Bobosi Chaqqonbekni nima uchun maqtadi?',
        options: ['Tez yugurgani uchun', 'Hushyorligi va g‘amxo‘rligi uchun', 'Qo‘shiq aytgani uchun'],
        correctIndex: 1,
        explanation: 'Bobosi Chaqqonbek qo‘zichoqni tezda payqab qaytargani uchun uning hushyorligini maqtadi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Chaqqonbek bobosiga qirda qo‘y boqishda yordam berdi', emoji: '⛰️' },
      { id: 2, order: 2, text: 'Oq qo‘zichoq podadan ajralib qolganini payqadi', emoji: '🔍' },
      { id: 3, order: 3, text: 'Chashma bo‘yidagi o‘tlar orasidan uni topib oldi', emoji: '🐑' },
      { id: 4, order: 4, text: 'Qo‘zichoqni podaga qaytarib bobosidan maqtov oldi', emoji: '😊' },
    ],
    speakingPrompt: '«Chaqqonbek», «qo‘zichoq», «chashma» va «quchoqlab» so‘zlarida CH tovushini aniq talaffuz qiling.',
    moral: 'Mas’uliyatli va hushyor bo‘lish kichik do‘stlarimizni xavfdan asraydi.',
  },

  // ===================== 2-SINF: Z TOVUSHI (qo‘shimcha 3 ta) =====================
  {
    id: 'g2-z-2',
    title: 'Zulfiya va zarg‘aldoq qush',
    targetSound: 'Z',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🐤',
    summary: 'Zulfiya bog‘da chiroyli sariq zarg‘aldoq qushni uchratib, uning tabiatga foydasi haqida bilib oladi.',
    text: `Yoz boshida Zulfiya buvisining katta bog‘ida sayr qilib yurardi. Baland terak shoxida patlari oltindek sariq, qanotlari qora go‘zal qush sayrardi.

«Buvi, bu qanday chiroyli qush?» deb so‘radi Zulfiya hayrat bilan. Buvisi dedi: «Bu zarg‘aldoq qush! Uning ovozi nay kuyidek yoqimli bo‘ladi».

Buvisi yana aytdiki, zarg‘aldoq qush daraxt barglarini zararkunanda qurtlardan tozalab, bog‘bonlarga katta yordam berar ekan.

Zulfiya qushni cho‘chitmasdan kuzatdi va tabiatdagi har bir qushning o‘z foydali vazifasi borligini tushundi.`,
    targetWords: ['Zulfiya', 'zarg‘aldoq', 'go‘zal', 'zararkunanda', 'tozalab', 'kuzatdi', 'vazifa'],
    vocabulary: [
      { word: 'Zarg‘aldoq', meaning: 'Oltin-sariq patli, xushovoz foydali qush', soundHighlight: 'Boshida Z' },
      { word: 'Zararkunanda', meaning: 'Daraxt va ekinlarga zarar yetkazuvchi hasharot', soundHighlight: 'Boshida Z' },
      { word: 'Kuzatish', meaning: 'Diqqat bilan qarab o‘rganish', soundHighlight: 'O‘rtasida Z' },
      { word: 'Vazifa', meaning: 'Bajarilishi kerak bo‘lgan foydali yumush', soundHighlight: 'O‘rtasida Z' },
    ],
    questions: [
      {
        id: 1,
        question: 'Zulfiya terak shoxida qanday qushni ko‘rdi?',
        options: ['Sariq patli zarg‘aldoq qushni', 'Oq g‘ozni', 'Katta boyo‘g‘lini'],
        correctIndex: 0,
        explanation: 'Terak shoxida patlari sariq, ovozi naydek yoqimli zarg‘aldoq qush sayrardi.',
      },
      {
        id: 2,
        question: 'Zarg‘aldoq qush bog‘bonlarga qanday foyda keltiradi?',
        options: ['Daraxt barglarini zararkunanda qurtlardan tozalaydi', 'Suv tashiydi', 'Meva teradi'],
        correctIndex: 0,
        explanation: 'Zarg‘aldoq daraxt barglarini zararkunanda qurtlardan tozalab bog‘ni asraydi.',
      },
      {
        id: 3,
        question: 'Buvisi zarg‘aldoqning ovozini nimaga o‘xshatdi?',
        options: ['Nay kuyiga', 'Doira ovoziga', 'Shamolga'],
        correctIndex: 0,
        explanation: 'Buvisi zarg‘aldoqning ovozi nay kuyidek yoqimli ekanini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Zulfiya yoz boshida buvisining bog‘ida sayr qildi', emoji: '🌳' },
      { id: 2, order: 2, text: 'Terak shoxida sariq zarg‘aldoq qushni ko‘rib qoldi', emoji: '🐤' },
      { id: 3, order: 3, text: 'Buvisi qushning bog‘ga keltiradigan foydasini aytdi', emoji: '👵' },
      { id: 4, order: 4, text: 'Zulfiya qushni cho‘chitmay hurmat bilan kuzatdi', emoji: '✨' },
    ],
    speakingPrompt: '«Zulfiya», «zarg‘aldoq», «tozalab» va «kuzatdi» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Qushlar bog‘larimizning eng sodiq himoyachilaridir, ularni asrash hammamizning burchimiz.',
  },
  {
    id: 'g2-z-3',
    title: 'Zamonaviy zina va odob',
    targetSound: 'Z',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🏢',
    summary: 'Aziza ko‘p qavatli uy zinasida og‘ir sumka ko‘targan qo‘shni buviga yordam berib minnatdorchilik oladi.',
    text: `Aziza maktabdan qaytib, uyi joylashgan to‘rt qavatli bino zinasidan chiqayotgan edi.

Ikkinchi qavatda u uchinchi qavatda yashovchi Nazira buvini ko‘rib qoldi. Buvi do‘kondan sabzavot solingan og‘ir xaltani zo‘rg‘a ko‘tarib chiqayotgan edi.

Aziza darhol yugurib bordi: «Assalomu alaykum, Nazira buvi! Keling, xaltangizni men ko‘tarishib chiqay!»

U xaltani ehtiyotlab buvining eshigigacha eltib berdi. Nazira buvi xursand bo‘lib: «Baraka top, aziz qizim, doim shunday odobli bo‘l!» deb duo qildi.`,
    targetWords: ['Aziza', 'zina', 'Nazira', 'sabzavot', 'zo‘rg‘a', 'aziz', 'ozoda'],
    vocabulary: [
      { word: 'Zina', meaning: 'Qavatlarga chiqib-tushish uchun zinapoya', soundHighlight: 'Boshida Z' },
      { word: 'Zo‘rg‘a', meaning: 'Qiynalib, katta kuch sarflab', soundHighlight: 'Boshida Z' },
      { word: 'Sabzavot', meaning: 'Sabzi, kartoshka, piyoz kabi foydali mahsulotlar', soundHighlight: 'O‘rtasida Z' },
      { word: 'Aziz', meaning: 'Qadrli, hurmatga loyiq', soundHighlight: 'O‘rtasida va oxirida Z' },
    ],
    questions: [
      {
        id: 1,
        question: 'Aziza uy zinasida kimni uchratib qoldi?',
        options: ['Og‘ir xalta ko‘targan Nazira buvini', 'Sinfdoshini', 'Pochtachini'],
        correctIndex: 0,
        explanation: 'Aziza ikkinchi qavatda og‘ir xalta ko‘tarib chiqayotgan Nazira buvini ko‘rdi.',
      },
      {
        id: 2,
        question: 'Aziza buvini ko‘rganda qanday yo‘l tutdi?',
        options: ['Salom berib, xaltasini eshigigacha ko‘tarishib chiqdi', 'Indamay o‘tib ketdi', 'Shoshilib yugurib ketdi'],
        correctIndex: 0,
        explanation: 'Aziza darhol salom berib, og‘ir xaltani ko‘tarishib chiqishni taklif qildi.',
      },
      {
        id: 3,
        question: 'Nazira buvi Azizaning yordamiga qanday javob qaytardi?',
        options: ['Uni duo qilib odobli qiz ekanini aytdi', 'Hech narsa demadi', 'Xaltani bermadi'],
        correctIndex: 0,
        explanation: 'Nazira buvi xursand bo‘lib Azizani duo qildi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Aziza maktabdan qaytib bino zinasidan chiqdi', emoji: '🎒' },
      { id: 2, order: 2, text: 'Og‘ir sabzavot xaltasini ko‘targan Nazira buvini ko‘rdi', emoji: '🛍️' },
      { id: 3, order: 3, text: 'Salom berib xaltani eshigigacha ko‘tarishib berdi', emoji: '🤝' },
      { id: 4, order: 4, text: 'Nazira buvi Azizani mehr bilan duo qildi', emoji: '💛' },
    ],
    speakingPrompt: '«Aziza», «zina», «Nazira» va «sabzavot» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Keksalarga hurmat va yordam ko‘rsatish eng go‘zal insoniy fazilatdir.',
  },
  {
    id: 'g2-z-4',
    title: 'Zangori osmon va yulduzlar',
    targetSound: 'Z',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '✨',
    summary: 'Ziyod yozgi oqshomda otasi bilan hovlida yulduzlarni kuzatib, Katta Ayiq yulduz turkumini topadi.',
    text: `Issiq yoz kunidan keyin kechqurun zangori osmon asta qorong‘ilashdi. Ziyod otasi bilan hovlidagi gilamchaga o‘tirib osmonga qaradi.

Osmonda yuzlab mitti yulduzlar ko‘z qisgandek yaltirab turardi. «Ota, nega ba’zi yulduzlar bir-biriga yaqin chiziq hosil qilgan?» deb so‘radi Ziyod.

Otasi qo‘li bilan shimol tomonga ishora qildi: «Mana bu yettita yorqin yulduz — Katta Ayiq yulduz turkumi. Qadimda sayyohlar yulduzlarga qarab yo‘l topishgan».

Ziyod yettita yulduzni bittama-bitta sanab chiqdi va koinot haqida ko‘proq kitob o‘qishga qaror qildi.`,
    targetWords: ['Ziyod', 'zangori', 'yoz', 'yuzlab', 'yulduz', 'ko‘z', 'chiziq', 'kuzatdi'],
    vocabulary: [
      { word: 'Yulduz turkumi', meaning: 'Osmonda ma’lum shakl hosil qiluvchi yulduzlar guruhi', soundHighlight: 'Oxirida Z' },
      { word: 'Zangori', meaning: 'Tiniq ko‘k, osmon rangidagi', soundHighlight: 'Boshida Z' },
      { word: 'Sayyoh', meaning: 'Uzoq yurtlarga safar qiluvchi inson', soundHighlight: 'Z tovushi yo‘q' },
      { word: 'Koinot', meaning: 'Yer, quyosh va barcha yulduzlarni o‘z ichiga olgan ulkan fazo', soundHighlight: 'Z tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Otasi Ziyodga qaysi yulduz turkumini ko‘rsatdi?',
        options: ['Katta Ayiq yulduz turkumini', 'Faqat Oyni', 'Quyoshni'],
        correctIndex: 0,
        explanation: 'Otasi Ziyodga yettita yorqin yulduzdan iborat Katta Ayiq turkumini ko‘rsatdi.',
      },
      {
        id: 2,
        question: 'Qadimda sayyohlar yulduzlardan qanday foydalanishgan?',
        options: ['Yulduzlarga qarab yo‘l topishgan', 'Yulduzlarni sanab uxlashgan', 'Rasm chizishgan'],
        correctIndex: 0,
        explanation: 'Qadimda sayyohlar tunda yulduzlar joylashuviga qarab yo‘l topishgan.',
      },
      {
        id: 3,
        question: 'Suhbatdan keyin Ziyod nimaga qaror qildi?',
        options: ['Koinot haqida ko‘proq kitob o‘qishga', 'Tezroq uxlashga', 'Koptok o‘ynashga'],
        correctIndex: 0,
        explanation: 'Ziyod koinot va yulduzlar haqida ko‘proq kitob o‘qishga qiziqib qoldi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Kechqurun Ziyod otasi bilan hovlida osmonga qaradi', emoji: '🌌' },
      { id: 2, order: 2, text: 'Otasi Katta Ayiq yulduz turkumini ko‘rsatib berdi', emoji: '✨' },
      { id: 3, order: 3, text: 'Sayyohlar yulduzlarga qarab yo‘l topganini tushuntirdi', emoji: '🧭' },
      { id: 4, order: 4, text: 'Ziyod koinot haqida ko‘proq o‘qishga qaror qildi', emoji: '📚' },
    ],
    speakingPrompt: '«Ziyod», «zangori», «yulduz» va «yuzlab» so‘zlarida Z tovushini aniq talaffuz qiling.',
    moral: 'Savol berish va koinot sirlariga qiziqish bolani bilimli bo‘lishga undaydi.',
  },

  // ===================== 2-SINF: Q TOVUSHI (4 ta) =====================
  {
    id: 'g2-q-1',
    title: 'Qaldirg‘ochning loy uyasi',
    targetSound: 'Q',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🪺',
    summary: 'Qudrat ayvon shiftiga loydan uya qurayotgan qaldirg‘ochlarni kuzatib, ularning sabrli mehnatiga qoyil qoladi.',
    text: `Aprel oyida Qudratlarning uyiga ikkita chaqqon qaldirg‘och uchib keldi. Ular ayvon shiftining qulay burchagini tanlab, uya qura boshlashdi.

Qudrat har kuni darsdan qaytgach qushlarni kuzatardi. Qaldirg‘ochlar ariq qirg‘og‘idan tumshuqlarida kichkina loy bo‘laklarini tashib, ularni qatlam-qatlam qilib yopishtirardi.

Bir hafta deganda mustahkam va qulay loy uya tayyor bo‘ldi. Qudrat uyaga yaqinlashmasdan, uzoqdan qo‘l siltadi.

Onasi dedi: «Qaldirg‘och tinch va mehrli xonadonga uya quradi, ularga aslo ozor bermaslik kerak».`,
    targetWords: ['Qudrat', 'qaldirg‘och', 'qulay', 'qirg‘oq', 'qatlam', 'qoyil', 'qushlar'],
    vocabulary: [
      { word: 'Qaldirg‘och', meaning: 'Bahorda uchib kelib loydan uya quradigan chaqqon qush', soundHighlight: 'Boshida Q' },
      { word: 'Qatlam', meaning: 'Bir-birining ustiga terilgan qavat', soundHighlight: 'Boshida Q' },
      { word: 'Qoyil qolmoq', meaning: 'Biror mahoratni ko‘rib juda hayratlanmoq', soundHighlight: 'Boshida Q' },
      { word: 'Qulay', meaning: 'Yashash va dam olish uchun mos, shinam', soundHighlight: 'Boshida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qaldirg‘ochlar Qudratlarning uyida nimadan uya qurishdi?',
        options: ['Ariq qirg‘og‘idan tashilgan loy bo‘laklaridan', 'Qog‘ozdan', 'Toshdan'],
        correctIndex: 0,
        explanation: 'Qaldirg‘ochlar tumshuqlarida loy bo‘laklarini tashib mustahkam uya qurishdi.',
      },
      {
        id: 2,
        question: 'Qaldirg‘ochlar uyani necha vaqt ichida qurib bitirishdi?',
        options: ['Bir soatda', 'Bir hafta ichida', 'Bir oyda'],
        correctIndex: 1,
        explanation: 'Qaldirg‘ochlar tinmay mehnat qilib bir hafta ichida uyani tayyor qilishdi.',
      },
      {
        id: 3,
        question: 'Onasi qaldirg‘ochlar haqida qanday iliq fikr aytdi?',
        options: ['Qaldirg‘och tinch va mehrli xonadonga uya quradi', 'Qaldirg‘och faqat qishda keladi', 'Qaldirg‘och uya qurmaydi'],
        correctIndex: 0,
        explanation: 'Onasi qaldirg‘ochlar tinch va mehrli xonadonga uya qurishini aytdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Aprelda ikkita qaldirg‘och ayvonga uchib keldi', emoji: '🐦' },
      { id: 2, order: 2, text: 'Tumshuqlarida loy tashib qatlamlab uya qurishdi', emoji: '🪺' },
      { id: 3, order: 3, text: 'Bir haftada mustahkam loy uya tayyor bo‘ldi', emoji: '🏡' },
      { id: 4, order: 4, text: 'Qudrat qushlarga ozor bermay uzoqdan kuzatdi', emoji: '💛' },
    ],
    speakingPrompt: '«Qudrat», «qaldirg‘och», «qirg‘oq» va «qulay» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Sabr va izchil mehnat eng kichik qushga ham mustahkam uy qurishga kuch beradi.',
  },
  {
    id: 'g2-q-2',
    title: 'Qaynoq qatlama va buvi o‘giti',
    targetSound: 'Q',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🫓',
    summary: 'Qizlarxon buvisi bilan qatlama pishirib, non uvoqlarini isrof qilmaslik odobini o‘rganadi.',
    text: `Qizlarxon dam olish kuni buvisinikiga mehmonga keldi. Buvisi unga qat-qat bo‘lib pishadigan mazali qatlama tayyorlashni ko‘rsatdi.

Xamir yupqa yoyilib, qizigan tovada qarsildoq bo‘lib pishdi. Qaynoq qatlama hidi butun xonani tutib ketdi.

Dasturxon atrofida Qizlarxon non uvoqlarini qog‘ozga yig‘ib qo‘ydi. Buvisi bundan quvonib dedi: «Ofarin, qizim! Nonning bir uvoqchasini ham qadrlagan bola barakali bo‘ladi».

Qizlarxon yig‘ilgan uvoqlarni hovlidagi qanotli do‘stlar — chumchuqlarga sochib chiqdi.`,
    targetWords: ['Qizlarxon', 'qatlama', 'qaynoq', 'qarsildoq', 'qadrlagan', 'qanotli', 'qizigan'],
    vocabulary: [
      { word: 'Qatlama', meaning: 'Xamiri qat-qat qilib yoyib pishiriladigan milliy taom', soundHighlight: 'Boshida Q' },
      { word: 'Qarsildoq', meaning: 'Yeganda yengil qarsillab turadigan pishiq', soundHighlight: 'Boshida va oxirida Q' },
      { word: 'Qaynoq', meaning: 'Hozirgina pishgan, juda issiq', soundHighlight: 'Boshida va oxirida Q' },
      { word: 'Isrof qilmaslik', meaning: 'Oziq-ovqatni uvol qilmay qadrlash', soundHighlight: 'O‘rtasida Q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Buvisi Qizlarxonga qanday milliy taom tayyorlashni ko‘rsatdi?',
        options: ['Qarsildoq qatlama', 'Palov', 'Somsa'],
        correctIndex: 0,
        explanation: 'Buvisi Qizlarxonga qat-qat qilib pishiriladigan qatlama tayyorlashni ko‘rsatdi.',
      },
      {
        id: 2,
        question: 'Dasturxon atrofida Qizlarxonning qaysi ishi buvisini quvontirdi?',
        options: ['Non uvoqlarini isrof qilmay ehtiyotlab yig‘ib qo‘ygani', 'Tez ovqatlangani', 'Ko‘p gapirgani'],
        correctIndex: 0,
        explanation: 'Qizlarxon non uvoqlarini qadrlab yig‘ib qo‘ygani buvisini juda quvontirdi.',
      },
      {
        id: 3,
        question: 'Qizlarxon yig‘ilgan non uvoqlarini kimga berdi?',
        options: ['Hovlidagi chumchuqlarga', 'Tashlab yubordi', 'Stolda qoldirdi'],
        correctIndex: 0,
        explanation: 'Qizlarxon yig‘ilgan uvoqlarni hovlidagi chumchuqlarga sochib chiqdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qizlarxon dam olish kuni buvisinikiga keldi', emoji: '🏡' },
      { id: 2, order: 2, text: 'Buvisi bilan qaynoq qarsildoq qatlama pishirdi', emoji: '🫓' },
      { id: 3, order: 3, text: 'Dasturxondagi non uvoqlarini ehtiyotlab yig‘di', emoji: '🤲' },
      { id: 4, order: 4, text: 'Uvoqlarni hovlidagi qushlarga sochib berdi', emoji: '🐦' },
    ],
    speakingPrompt: '«Qizlarxon», «qatlama», «qaynoq» va «qadrlagan» so‘zlarida Q tovushini aniq ayting.',
    moral: 'Ne’matlarni isrof qilmaslik va qadrlash oilaga fayz va baraka keltiradi.',
  },
  {
    id: 'g2-q-3',
    title: 'Qo‘g‘irchoq teatri ertagi',
    targetSound: 'Q',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🎭',
    summary: '2-sinf o‘quvchilari Qunduz bilan birga qo‘g‘irchoq teatri sahnalashtirib, 1-sinf bolalariga namoyish etishadi.',
    text: `Maktabda bolalar bayrami munosabati bilan 2-sinf o‘quvchilari qo‘g‘irchoq teatri tayyorlashdi. Qunduz oq quyoncha, Otabek esa aqlli qarg‘a rolini oldi.

Bolalar qalin kartondan sahna pardasi va qog‘oz daraxtlar yasashdi. Qunduz har kuni o‘z so‘zlarini tiniq va ifodali aytishni mashq qildi.

Namoyish kuni 1-sinf o‘quvchilari zaldagi qatorlarga o‘tirib tomosha qilishdi. Sahna juda qiziqarli o‘tdi!

Oxirida tomoshabinlar gulduros qarsaklar chalishdi. Qunduz va do‘stlari birgalikdagi mehnatlari samarasidan quvonishdi.`,
    targetWords: ['Qunduz', 'qo‘g‘irchoq', 'quyoncha', 'aqlli', 'qarg‘a', 'qalin', 'qator', 'qarsak'],
    vocabulary: [
      { word: 'Qo‘g‘irchoq teatri', meaning: 'Qo‘g‘irchoqlar yordamida ko‘rsatiladigan bolalar tomoshasi', soundHighlight: 'Boshida va oxirida Q' },
      { word: 'Qator', meaning: 'Zaldagi tartibli o‘rindiqlar safi', soundHighlight: 'Boshida Q' },
      { word: 'Gulduros qarsak', meaning: 'Hamma birgalikda qattiq va mamnuniyat bilan chalgan qarsak', soundHighlight: 'O‘rtasida Q' },
      { word: 'Ifodali', meaning: 'His-hayajon va aniq ohang bilan aytilgan nutq', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qunduz qo‘g‘irchoq teatrida qaysi qahramon rolini ijro etdi?',
        options: ['Oq quyoncha rolini', 'Tulki rolini', 'Ayiq rolini'],
        correctIndex: 0,
        explanation: 'Qunduz oq quyoncha, Otabek esa aqlli qarg‘a rolini ijro etdi.',
      },
      {
        id: 2,
        question: 'Bolalar sahna pardasini nimadan yasashdi?',
        options: ['Qalin kartondan', 'Temirdan', 'Shishadan'],
        correctIndex: 0,
        explanation: 'Bolalar qalin kartondan sahna pardasi va qog‘oz daraxtlar yasashdi.',
      },
      {
        id: 3,
        question: 'Tomoshani kimlar tomosha qilib qarsak chalishdi?',
        options: ['1-sinf o‘quvchilari', 'Faqat ustozlar', 'Hech kim'],
        correctIndex: 0,
        explanation: '1-sinf o‘quvchilari tomoshadan zavqlanib gulduros qarsaklar chalishdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: '2-sinf bolalari qo‘g‘irchoq teatri tayyorlashga kirishdi', emoji: '🎭' },
      { id: 2, order: 2, text: 'Qalin kartondan sahna va qog‘oz daraxtlar yasashdi', emoji: '✂️' },
      { id: 3, order: 3, text: 'Qunduz o‘z so‘zlarini ifodali aytishni mashq qildi', emoji: '🗣️' },
      { id: 4, order: 4, text: '1-sinf bolalari tomoshani ko‘rib gulduros qarsak chaldi', emoji: '👏' },
    ],
    speakingPrompt: '«Qunduz», «qo‘g‘irchoq», «aqlli» va «qarsak» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Jamoa bo‘lib tayyorlangan ijodiy ish boshqalarga quvonch ulashadi.',
  },
  {
    id: 'g2-q-4',
    title: 'Qayiqda qiziqarli sayohat',
    targetSound: 'Q',
    grade: '2-sinf',
    durationMinutes: 4,
    emojiCover: '🚣',
    summary: 'Qosim otasi bilan istirohat bog‘i ko‘lida qayiqda suzib, oqqushlarni yaqindan tomosha qiladi.',
    text: `Yakshanba kuni Qosim otasi bilan katta istirohat bog‘iga bordi. Bog‘ markazida tiniq va keng ko‘l mavjlanib turardi.

Ular xavfsizlik nimchalarini kiyib, ko‘k qayiqqa o‘tirishdi. Otasi eshkaklarni bir maromda eshib, qayiqni ko‘l o‘rtasiga olib chiqdi.

Ko‘l yuzida ikkita oppoq oqqush mag‘rur suzib yurardi. Qosim ularga qarab: «Qarang, oqqushlarning bo‘yni qanday uzun va chiroyli!» dedi.

Sayohatdan so‘ng Qosim ko‘l qirg‘og‘iga chiqib, oqqushlarni asrash kerakligini tushundi.`,
    targetWords: ['Qosim', 'qayiq', 'oqqush', 'qirg‘oq', 'qiziqarli', 'qarab', 'qanday'],
    vocabulary: [
      { word: 'Oqqush', meaning: 'Uzun bo‘yinli, qor-oq patli go‘zal suv qushi', soundHighlight: 'O‘rtasida Q' },
      { word: 'Eshkak', meaning: 'Qayiqni suvda yurgizadigan yog‘och kurakcha', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Nimcha', meaning: 'Suvda xavfsizlikni ta’minlaydigan maxsus kiyim', soundHighlight: 'Q tovushi yo‘q' },
      { word: 'Mavjlanish', meaning: 'Suv yuzining yengil to‘lqinlanib turishi', soundHighlight: 'Q tovushi yo‘q' },
    ],
    questions: [
      {
        id: 1,
        question: 'Qosim va otasi qayiqqa o‘tirishdan oldin nima kiyishdi?',
        options: ['Xavfsizlik nimchalarini', 'Qishki palto', 'Yomg‘irpo‘sh'],
        correctIndex: 0,
        explanation: 'Ular suvda xavfsiz bo‘lish uchun avval xavfsizlik nimchalarini kiyishdi.',
      },
      {
        id: 2,
        question: 'Ular ko‘l yuzida qaysi qushlarni yaqindan ko‘rishdi?',
        options: ['Ikkita oppoq oqqushni', 'Burgutlarni', 'Qarg‘alarni'],
        correctIndex: 0,
        explanation: 'Ko‘l yuzida ikkita oppoq oqqush mag‘rur suzib yurardi.',
      },
      {
        id: 3,
        question: 'Qayiqni suvda nima yordamida harakatlantirishdi?',
        options: ['Eshkaklar yordamida', 'Motor bilan', 'Arqon bilan'],
        correctIndex: 0,
        explanation: 'Otasi eshkaklarni bir maromda eshib qayiqni suzdirdi.',
      },
    ],
    sequenceItems: [
      { id: 1, order: 1, text: 'Qosim otasi bilan istirohat bog‘i ko‘liga keldi', emoji: '🏞️' },
      { id: 2, order: 2, text: 'Xavfsizlik nimchasini kiyib ko‘k qayiqqa o‘tirishdi', emoji: '🚣' },
      { id: 3, order: 3, text: 'Ko‘l o‘rtasida oppoq oqqushlarni tomosha qilishdi', emoji: '🦢' },
      { id: 4, order: 4, text: 'Mamnun kayfiyatda qirg‘oqqa qaytib chiqishdi', emoji: '☀️' },
    ],
    speakingPrompt: '«Qosim», «qayiq», «oqqush» va «qirg‘oq» so‘zlarida Q tovushini aniq talaffuz qiling.',
    moral: 'Suv havzalarida xavfsizlik qoidalariga amal qilish va tabiat go‘zalligini asrash zarur.',
  },
];

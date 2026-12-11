/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BackendUserLanguage } from '../database/user.schema.ts';
import type {
  CourseCoverAccent,
  CourseLevel,
  CourseLinkedExerciseView,
  CourseVisibility,
} from '../database/course.schema.ts';

export interface CourseTemplateLesson {
  title: string;
  summary: string;
  contentText: string;
  linkedExerciseView?: CourseLinkedExerciseView;
  targetSound?: string;
  homeworkPrompt?: string;
  durationMin: number;
}

export interface CourseTemplateModule {
  title: string;
  description: string;
  lessons: CourseTemplateLesson[];
}

export interface CourseTemplateDefinition {
  key: string;
  visibility: CourseVisibility;
  targetSound: string;
  level: CourseLevel;
  coverAccent: CourseCoverAccent;
  estimatedDays: number;
  title: string;
  description: string;
  modules: CourseTemplateModule[];
}

interface LocalizedTemplatePack {
  key: string;
  visibility: CourseVisibility;
  targetSound: string;
  level: CourseLevel;
  coverAccent: CourseCoverAccent;
  estimatedDays: number;
  locales: Record<
    BackendUserLanguage,
    {
      title: string;
      description: string;
      modules: CourseTemplateModule[];
    }
  >;
}

const TEMPLATE_PACKS: LocalizedTemplatePack[] = [
  {
    key: 'r-sound-14-days',
    visibility: 'open',
    targetSound: 'R',
    level: 'boshlangich',
    coverAccent: 'emerald',
    estimatedDays: 14,
    locales: {
      uz: {
        title: 'R tovushini 14 kunda qo‘yish',
        description:
          'Artikulyatsiya gimnastikasi, bo‘g‘inlar va ravon so‘zlar orqali R tovushini bosqichma-bosqich shakllantirish kursi.',
        modules: [
          {
            title: '1-modul: Til uchi tayyorgarligi va tebranish',
            description: 'Til mushaklarini mustahkamlash va D-D-D ritmi orqali R tovushini uyg‘otish.',
            lessons: [
              {
                title: '1-dars: Artikulyatsiya oynasi va til gimnastikasi',
                summary: '«Otcha», «Qo‘ziqorin» va «Baraban» mashqlari bilan til uchini tayyorlash.',
                contentText:
                  'Oyna qarshisida og‘izni keng ochib, til uchini yuqori tishlar ortiga ko‘taring. Har bir mashqni 8–10 marta sekin va aniq bajaring.',
                linkedExerciseView: 'artikulyatsiya',
                targetSound: 'R',
                homeworkPrompt: 'Har kuni ertalab va kechqurun 5 daqiqa «Baraban» mashqini bajaring.',
                durationMin: 15,
              },
              {
                title: '2-dars: R tovushini izolyatsiya va bo‘g‘inlarda aytish',
                summary: 'RA, RO, RU, RI bo‘g‘inlarini aniq talaffuz qilish.',
                contentText:
                  'Chuqur nafas olib, til uchini yuqori milkka tekkizgan holda kuchli havo oqimi bilan «R-r-r-ra», «R-r-r-ro» deb ayting.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'R',
                homeworkPrompt: 'Talaffuz modulida R tovushining 1–2-bosqichlarini 80%+ aniqlikda yakunlang.',
                durationMin: 20,
              },
            ],
          },
          {
            title: '2-modul: So‘z va gaplarda mustahkamlash',
            description: 'R tovushini kundalik so‘zlar va tez aytishlarda avtomatlashtirish.',
            lessons: [
              {
                title: '3-dars: R tovushli so‘zlarni eshitib ajratish',
                summary: 'So‘z boshi, o‘rtasi va oxirida R tovushini topish.',
                contentText:
                  '«Raketa», «Arava», «Anor», «Daraxt» so‘zlarini bo‘g‘inlab o‘qing va R tovushi qaysi o‘rinda kelganini belgilang.',
                linkedExerciseView: 'tovush',
                targetSound: 'R',
                homeworkPrompt: 'Tovushni top mashqidan 10 ta so‘zni xatosiz bajaring.',
                durationMin: 15,
              },
              {
                title: '4-dars: Tez aytishlar va yakuniy nutq sinovi',
                summary: 'Metronom yordamida ravon va aniq talaffuzni mustahkamlash.',
                contentText:
                  'Sekin sur’atdan boshlab har bir tez aytishni 3 marta aniq ayting, so‘ng metronom tezligini asta oshiring.',
                linkedExerciseView: 'tez_aytish',
                targetSound: 'R',
                homeworkPrompt: 'Sevimli tez aytishingizni ovozga yozib ustozga yuboring.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      ru: {
        title: 'Постановка звука Р за 14 дней',
        description:
          'Пошаговый открытый курс по артикуляционной гимнастике, слогам и автоматизации звука Р в речи.',
        modules: [
          {
            title: 'Модуль 1: Артикуляция и запуск вибрации',
            description: 'Укрепление кончика языка и подготовка воздушной струи.',
            lessons: [
              {
                title: 'Урок 1: Артикуляционная гимнастика у зеркала',
                summary: 'Упражнения «Лошадка», «Грибок» и «Барабанщик».',
                contentText:
                  'Выполняйте упражнения перед зеркалом по 8–10 повторов, удерживая кончик языка у верхних альвеол.',
                linkedExerciseView: 'artikulyatsiya',
                targetSound: 'R',
                homeworkPrompt: 'Занимайтесь у зеркала по 5 минут утром и вечером.',
                durationMin: 15,
              },
              {
                title: 'Урок 2: Звук Р в слогах РА, РО, РУ, РЫ',
                summary: 'Закрепление вибрации в прямых и обратных слогах.',
                contentText:
                  'Сделайте спокойный вдох и на сильном выдохе проговорите слоговые цепочки с опорой на звук Д.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'R',
                homeworkPrompt: 'Пройдите уровни 1–2 по звуку Р с точностью выше 80%.',
                durationMin: 20,
              },
            ],
          },
          {
            title: 'Модуль 2: Автоматизация в словах и фразах',
            description: 'Перенос чистого звука Р в самостоятельную речь.',
            lessons: [
              {
                title: 'Урок 3: Определение звука Р в словах',
                summary: 'Поиск звука Р в начале, середине и конце слова.',
                contentText:
                  'Внимательно слушайте слова и называйте позицию звука Р, выделяя его голосом.',
                linkedExerciseView: 'tovush',
                targetSound: 'R',
                homeworkPrompt: 'Выполните 10 заданий в модуле «Найди звук».',
                durationMin: 15,
              },
              {
                title: 'Урок 4: Скороговорки с метрономом',
                summary: 'Плавность и чёткость речи на разных скоростях.',
                contentText:
                  'Проговаривайте скороговорки сначала медленно, затем постепенно увеличивайте темп.',
                linkedExerciseView: 'tez_aytish',
                targetSound: 'R',
                homeworkPrompt: 'Запишите лучшую скороговорку на аудио для логопеда.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      en: {
        title: '14-Day R-Sound Mastery Course',
        description:
          'Structured open speech therapy course covering articulation warm-ups, syllables, and fluent R pronunciation.',
        modules: [
          {
            title: 'Module 1: Tongue Strength & Articulation',
            description: 'Prepare tongue tip elevation and steady airflow for crisp R vibration.',
            lessons: [
              {
                title: 'Lesson 1: Mirror Articulation Warm-Up',
                summary: 'Practice Horse, Mushroom, and Drummer tongue drills.',
                contentText:
                  'Sit in front of the mirror and complete 8–10 slow repetitions keeping the jaw relaxed and tongue tip lifted.',
                linkedExerciseView: 'artikulyatsiya',
                targetSound: 'R',
                homeworkPrompt: 'Practice 5 minutes every morning and evening.',
                durationMin: 15,
              },
              {
                title: 'Lesson 2: R-Sound Syllables & Sound Drills',
                summary: 'Build clear RA, RO, RU, RI syllables.',
                contentText:
                  'Take a steady breath and articulate each syllable cleanly with guided voice feedback.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'R',
                homeworkPrompt: 'Complete levels 1–2 for sound R with 80%+ accuracy.',
                durationMin: 20,
              },
            ],
          },
          {
            title: 'Module 2: Words & Everyday Fluency',
            description: 'Transfer clear R pronunciation into full words and tongue twisters.',
            lessons: [
              {
                title: 'Lesson 3: Phonemic Hearing for Sound R',
                summary: 'Identify sound R at the start, middle, and end of words.',
                contentText:
                  'Listen closely to each word and mark where the R sound occurs.',
                linkedExerciseView: 'tovush',
                targetSound: 'R',
                homeworkPrompt: 'Complete 10 phonemic hearing cards accurately.',
                durationMin: 15,
              },
              {
                title: 'Lesson 4: Metronome Tongue Twisters',
                summary: 'Build smooth rhythm and confident articulation.',
                contentText:
                  'Start at a slow tempo and gradually speed up while keeping every R crisp.',
                linkedExerciseView: 'tez_aytish',
                targetSound: 'R',
                homeworkPrompt: 'Record your best tongue twister and send it to your therapist.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      kaa: {
        title: 'R сесин 14 күнде қойыў курсы',
        description:
          'Артикуляция гимнастикасы, буўынлар ҳәм сөзлер арқалы R сесин басқышпа-басқыш қәлиплестириў курсы.',
        modules: [
          {
            title: '1-модуль: Тил ушын таярлаў',
            description: 'Тил булшық етлерин беккемлеў ҳәм R сесин оятыў.',
            lessons: [
              {
                title: '1-сабақ: Айна алдында артикуляция шынығыўы',
                summary: '«Атша», «Қозықарын» ҳәм «Барабан» шынығыўлары.',
                contentText:
                  'Айна алдында аўызды кең ашып, ҳәр бир шынығыўды 8–10 мәрте ақырын орынлаң.',
                linkedExerciseView: 'artikulyatsiya',
                targetSound: 'R',
                homeworkPrompt: 'Күнине 5 минут азанда ҳәм кеште қайталаң.',
                durationMin: 15,
              },
              {
                title: '2-сабақ: Буўынларда R сесин айтыў',
                summary: 'РА, РО, РУ, РИ буўынларын анық айтыў.',
                contentText:
                  'Терең дем алып, тил ушын жоқары тис артына қойып буўынларды анық айтың.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'R',
                homeworkPrompt: 'Талаффуз модулинде R сесиниң 1–2-басқышларын орынлаң.',
                durationMin: 20,
              },
            ],
          },
          {
            title: '2-модуль: Сөз ҳәм гәплерде беккемлеў',
            description: 'R сесин сөзлер ҳәм тез айтысларда еркин қолланыў.',
            lessons: [
              {
                title: '3-сабақ: Сөзлерде R сесин табыў',
                summary: 'Сөз басы, ортасы ҳәм ақырында R сесин ажыратыў.',
                contentText: 'Берилген сөзлерди тыңлап, R сесиниң орнын анықлаң.',
                linkedExerciseView: 'tovush',
                targetSound: 'R',
                homeworkPrompt: 'Сести тап шынығыўынан 10 сөзди орынлаң.',
                durationMin: 15,
              },
              {
                title: '4-сабақ: Тез айтыслар ҳәм жуўмақлаўшы сынақ',
                summary: 'Метроном жәрдеминде анық сөйлеўди беккемлеў.',
                contentText: 'Ақырын пәттен баслап тез айтысларды анық қайталаң.',
                linkedExerciseView: 'tez_aytish',
                targetSound: 'R',
                homeworkPrompt: 'Тез айтысты аудиоға жазып логопедке жибериң.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
    },
  },
  {
    key: 'preschool-fluent-speech',
    visibility: 'open',
    targetSound: 'ALL',
    level: 'boshlangich',
    coverAccent: 'sky',
    estimatedDays: 21,
    locales: {
      uz: {
        title: 'Maktabgacha ravon nutq va hikoya',
        description:
          '5–7 yoshli bolalarning so‘z boyligini oshirish, to‘g‘ri gap tuzish va rasmlar asosida bog‘lanishli hikoya aytish ochiq kursi.',
        modules: [
          {
            title: '1-modul: So‘z boyligi va so‘z tuzish',
            description: 'Predmetlarni nomlash, turkumlash va bo‘g‘inlardan so‘z yig‘ish.',
            lessons: [
              {
                title: '1-dars: Rasmini nomla va guruhla',
                summary: 'Mevalar, hayvonlar va kasblar bo‘yicha faol lug‘atni boyitish.',
                contentText:
                  'Har bir rasmni nomlab, uning rangi, shakli va vazifasi haqida 1 ta qisqa ta’rif ayting.',
                linkedExerciseView: 'rasm',
                homeworkPrompt: 'Rasmini nomla bo‘limida kamida 12 ta kartochkani bajaring.',
                durationMin: 15,
              },
              {
                title: '2-dars: Bo‘g‘inlardan so‘z tuzish',
                summary: '2 va 3 bo‘g‘inli so‘zlarni to‘g‘ri tartibda yig‘ish.',
                contentText:
                  'Bo‘g‘inlarni qarsak bilan sanab o‘qing va to‘liq so‘z hosil qiling.',
                linkedExerciseView: 'soz',
                homeworkPrompt: 'So‘z tuzish o‘yinida 10 ta so‘zni yakunlang.',
                durationMin: 15,
              },
            ],
          },
          {
            title: '2-modul: Gap va bog‘lanishli hikoya',
            description: 'Kengaytirilgan gaplar tuzish va ketma-ket hikoya aytish.',
            lessons: [
              {
                title: '3-dars: To‘g‘ri gap tuzish ustaxonasi',
                summary: 'Ega, kesim va ikkinchi darajali bo‘laklarni bog‘lash.',
                contentText:
                  'Berilgan so‘zlardan mantiqiy gap tuzing va uni ravon o‘qib bering.',
                linkedExerciseView: 'gap',
                homeworkPrompt: 'Gap tuzish modulida 8 ta gapni to‘g‘ri yig‘ing.',
                durationMin: 20,
              },
              {
                title: '4-dars: Interaktiv hikoyachalar va qayta hikoyalash',
                summary: 'Eshitgan hikoyani savollar asosida qayta so‘zlab berish.',
                contentText:
                  'Hikoyani diqqat bilan tinglang, voqealar ketma-ketligini tering va o‘z so‘zingiz bilan aytib bering.',
                linkedExerciseView: 'hikoyachalar',
                homeworkPrompt: '1 ta hikoyachani to‘liq o‘qib savollarga javob bering.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      ru: {
        title: 'Связная речь и подготовка к школе',
        description:
          'Открытый курс для детей 5–7 лет: расширение словаря, построение предложений и пересказ историй.',
        modules: [
          {
            title: 'Модуль 1: Словарь и структура слова',
            description: 'Называние предметов и составление слов из слогов.',
            lessons: [
              {
                title: 'Урок 1: Назови картинку и опиши предмет',
                summary: 'Обогащение активного словарного запаса.',
                contentText: 'Назовите картинку и подберите 2 признака к каждому предмету.',
                linkedExerciseView: 'rasm',
                homeworkPrompt: 'Пройдите 12 карточек в модуле «Назови картинку».',
                durationMin: 15,
              },
              {
                title: 'Урок 2: Сборка слов из слогов',
                summary: 'Слоговой анализ 2- и 3-сложных слов.',
                contentText: 'Прохлопайте слоги и соберите целое слово без ошибок.',
                linkedExerciseView: 'soz',
                homeworkPrompt: 'Соберите 10 слов в конструкторе слов.',
                durationMin: 15,
              },
            ],
          },
          {
            title: 'Модуль 2: Предложение и связный рассказ',
            description: 'Логичное построение фраз и пересказ.',
            lessons: [
              {
                title: 'Урок 3: Построение красивых предложений',
                summary: 'Согласование слов в предложении.',
                contentText: 'Составьте предложение по схеме и произнесите его плавно.',
                linkedExerciseView: 'gap',
                homeworkPrompt: 'Выполните 8 заданий в модуле предложений.',
                durationMin: 20,
              },
              {
                title: 'Урок 4: Интерактивные сказки и пересказ',
                summary: 'Ответы на вопросы и последовательный пересказ.',
                contentText: 'Прослушайте историю, расставьте картинки по порядку и перескажите.',
                linkedExerciseView: 'hikoyachalar',
                homeworkPrompt: 'Завершите 1 интерактивную сказку с вопросами.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      en: {
        title: 'Preschool Fluent Speech & Storytelling',
        description:
          'Open course for ages 5–7 focused on vocabulary expansion, clear sentence building, and connected storytelling.',
        modules: [
          {
            title: 'Module 1: Vocabulary & Word Building',
            description: 'Picture naming and syllable blending.',
            lessons: [
              {
                title: 'Lesson 1: Picture Naming & Describing',
                summary: 'Expand everyday vocabulary with clear descriptions.',
                contentText: 'Name each image and describe its color, shape, and purpose.',
                linkedExerciseView: 'rasm',
                homeworkPrompt: 'Complete 12 cards in Picture Naming.',
                durationMin: 15,
              },
              {
                title: 'Lesson 2: Building Words from Syllables',
                summary: 'Assemble 2- and 3-syllable words accurately.',
                contentText: 'Clap each syllable before blending them into a smooth word.',
                linkedExerciseView: 'soz',
                homeworkPrompt: 'Assemble 10 words in the Word Builder.',
                durationMin: 15,
              },
            ],
          },
          {
            title: 'Module 2: Sentences & Storytelling',
            description: 'From complete sentences to structured retelling.',
            lessons: [
              {
                title: 'Lesson 3: Sentence Construction Workshop',
                summary: 'Arrange words into grammatically complete sentences.',
                contentText: 'Build the sentence and read it aloud smoothly.',
                linkedExerciseView: 'gap',
                homeworkPrompt: 'Complete 8 sentence exercises.',
                durationMin: 20,
              },
              {
                title: 'Lesson 4: Interactive Stories & Retelling',
                summary: 'Sequence story scenes and retell in your own words.',
                contentText: 'Listen to the story, order the scenes, and answer comprehension prompts.',
                linkedExerciseView: 'hikoyachalar',
                homeworkPrompt: 'Finish 1 full interactive story.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      kaa: {
        title: 'Мектепке шекемги раўан сөйлеў ҳәм ертек',
        description:
          '5–7 жаслы балалардың сөз байлығын арттырыў, дурыс гәп дүзиў ҳәм гүрриң айтыў ашық курсы.',
        modules: [
          {
            title: '1-модуль: Сөз байлығы ҳәм сөз дүзиў',
            description: 'Сүўретлерди атаў ҳәм буўынлардан сөз жыйыў.',
            lessons: [
              {
                title: '1-сабақ: Сүўретин ата',
                summary: 'Күнделикли сөзлерди байытыў.',
                contentText: 'Ҳәр бир сүўретти атап, қысқаша сыпатлама бериң.',
                linkedExerciseView: 'rasm',
                homeworkPrompt: '12 карточканы орынлаң.',
                durationMin: 15,
              },
              {
                title: '2-сабақ: Буўынлардан сөз дүзиў',
                summary: '2 ҳәм 3 буўынлы сөзлерди дурыс қураў.',
                contentText: 'Буўынларды санап оқың ҳәм толық сөз жасаң.',
                linkedExerciseView: 'soz',
                homeworkPrompt: '10 сөзди қәтесиз дүзиң.',
                durationMin: 15,
              },
            ],
          },
          {
            title: '2-модуль: Гәп ҳәм байланыслы гүрриң',
            description: 'Толық гәплер ҳәм ертек айтыў.',
            lessons: [
              {
                title: '3-сабақ: Гәп дүзиў шынығыўы',
                summary: 'Сөзлерди логикалық байланыстырыў.',
                contentText: 'Берилген сөзлерден дурыс гәп дүзип оқып бериң.',
                linkedExerciseView: 'gap',
                homeworkPrompt: '8 гәпти дурыс дүзиң.',
                durationMin: 20,
              },
              {
                title: '4-сабақ: Ертеклер ҳәм қайта айтып бериў',
                summary: 'Ўақыяларды рети менен сөйлеп бериў.',
                contentText: 'Ертекти тыңлап, сораўларға жуўап бериң.',
                linkedExerciseView: 'hikoyachalar',
                homeworkPrompt: '1 ертекти толық тамамлаң.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
    },
  },
  {
    key: 's-sh-ch-l-closed-intensive',
    visibility: 'closed',
    targetSound: 'S',
    level: 'orta',
    coverAccent: 'indigo',
    estimatedDays: 28,
    locales: {
      uz: {
        title: 'S, SH, CH, L korreksion intensiv (Yopiq guruh)',
        description:
          'Logoped nazoratida mini-guruh va individual o‘quvchilar uchun hushtak va shivirlovchi tovushlarni farqlash yopiq dasturi.',
        modules: [
          {
            title: '1-modul: Kirish diagnostikasi va S/SH farqlash',
            description: 'Individual profilni aniqlash va S–SH tovushlarini ajratish.',
            lessons: [
              {
                title: '1-dars: Kirish nutq diagnostikasi',
                summary: '5 ta nutq yo‘nalishi bo‘yicha boshlang‘ich ko‘rsatkichlarni qayd etish.',
                contentText:
                  'Diagnostika testini sokin xonada ota-ona ko‘magisiz bajaring. Natijalar logoped kartasiga avtomatik tushadi.',
                linkedExerciseView: 'diagnostika',
                homeworkPrompt: 'Kirish diagnostikasini yakunlang.',
                durationMin: 20,
              },
              {
                title: '2-dars: S va SH tovushlarini juftlikda mashq qilish',
                summary: '«Savat — Shakar», «Soch — Shox» juftliklarida aniq talaffuz.',
                contentText:
                  'S tovushida lab tabassumda, SH tovushida esa lab oldinga cho‘ziladi va til kosacha shaklida ko‘tariladi.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'SH',
                homeworkPrompt: 'S va SH talaffuz bosqichlarini navbatma-navbat mashq qiling.',
                durationMin: 25,
              },
            ],
          },
          {
            title: '2-modul: CH va L tovushlarini avtomatlashtirish',
            description: 'Murakkab bo‘g‘in va gaplarda toza talaffuzga chiqish.',
            lessons: [
              {
                title: '3-dars: L tovushini aniq qo‘yish',
                summary: 'Til uchini yuqori tishlar ortida ushlab L tovushini mustahkamlash.',
                contentText:
                  '«Lola», «Olma», «Bola» so‘zlarida L tovushini yumshatmasdan aniq talaffuz qiling.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'L',
                homeworkPrompt: 'L tovushi bo‘yicha 3 ta bosqichni bajaring.',
                durationMin: 20,
              },
              {
                title: '4-dars: Yakuniy farqlash nazorati',
                summary: 'Barcha 4 tovushni aralashtirilgan so‘zlarda tekshirish.',
                contentText:
                  'Logoped bergan nazorat so‘zlarini ovozga yozing va jonli mashg‘ulotda tekshiring.',
                linkedExerciseView: 'tovush',
                targetSound: 'CH',
                homeworkPrompt: 'Nazorat mashqini bajarib audio hisobot yuboring.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      ru: {
        title: 'Коррекционный интенсив С, Ш, Ч, Л (Закрытая группа)',
        description:
          'Закрытая программа под контролем логопеда для дифференциации свистящих, шипящих и сонорного Л.',
        modules: [
          {
            title: 'Модуль 1: Входная диагностика и С/Ш',
            description: 'Фиксация исходного уровня и различение звуков С–Ш.',
            lessons: [
              {
                title: 'Урок 1: Входная речевая диагностика',
                summary: 'Оценка 5 ключевых речевых параметров.',
                contentText: 'Пройдите диагностику в спокойной обстановке для настройки плана.',
                linkedExerciseView: 'diagnostika',
                homeworkPrompt: 'Завершите входную диагностику.',
                durationMin: 20,
              },
              {
                title: 'Урок 2: Дифференциация С и Ш',
                summary: 'Контрастные пары и артикуляционный контроль.',
                contentText: 'Контролируйте положение губ и языка при переключении между С и Ш.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'SH',
                homeworkPrompt: 'Отработайте пары слов со звуками С и Ш.',
                durationMin: 25,
              },
            ],
          },
          {
            title: 'Модуль 2: Автоматизация Ч и Л',
            description: 'Закрепление звуков в словах и фразах.',
            lessons: [
              {
                title: 'Урок 3: Чёткий звук Л в словах',
                summary: 'Контроль подъёма кончика языка.',
                contentText: 'Произносите твёрдый звук Л без замены на В или У.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'L',
                homeworkPrompt: 'Выполните 3 этапа по звуку Л.',
                durationMin: 20,
              },
              {
                title: 'Урок 4: Итоговый контроль дифференциации',
                summary: 'Проверка всех 4 звуков в смешанных заданиях.',
                contentText: 'Выполните контрольное задание и подготовьтесь к занятию с логопедом.',
                linkedExerciseView: 'tovush',
                targetSound: 'CH',
                homeworkPrompt: 'Отправьте итоговое аудиозадание логопеду.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      en: {
        title: 'S, SH, CH, L Clinical Intensive (Closed Group)',
        description:
          'Private therapist-led small-group program for differentiating sibilants and automating sound L.',
        modules: [
          {
            title: 'Module 1: Baseline & S/SH Differentiation',
            description: 'Record baseline speech metrics and separate S vs SH.',
            lessons: [
              {
                title: 'Lesson 1: Baseline Speech Diagnostic',
                summary: 'Evaluate all 5 core speech areas before starting.',
                contentText: 'Complete the baseline check quietly so your therapist can tailor exercises.',
                linkedExerciseView: 'diagnostika',
                homeworkPrompt: 'Complete the baseline diagnostic.',
                durationMin: 20,
              },
              {
                title: 'Lesson 2: S vs SH Minimal Pairs',
                summary: 'Switch cleanly between lip smile (S) and lip rounding (SH).',
                contentText: 'Alternate S and SH words slowly with mirror feedback.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'SH',
                homeworkPrompt: 'Practice S and SH levels back-to-back.',
                durationMin: 25,
              },
            ],
          },
          {
            title: 'Module 2: CH & L Automation',
            description: 'Stabilize crisp CH and L across words and phrases.',
            lessons: [
              {
                title: 'Lesson 3: Crisp L Articulation',
                summary: 'Maintain tongue-tip contact behind upper teeth.',
                contentText: 'Pronounce L clearly in initial, medial, and final positions.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'L',
                homeworkPrompt: 'Complete 3 levels for sound L.',
                durationMin: 20,
              },
              {
                title: 'Lesson 4: Final Differentiation Check',
                summary: 'Review all four target sounds in mixed sets.',
                contentText: 'Complete the final sound discrimination check.',
                linkedExerciseView: 'tovush',
                targetSound: 'CH',
                homeworkPrompt: 'Submit your final audio recording for review.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      kaa: {
        title: 'S, SH, CH, L коррекциялық интенсив (Жабық топар)',
        description:
          'Логопед қадағалаўындағы жабық топар ушын S, SH, CH ҳәм L сеслерин ажыратыў бағдарламасы.',
        modules: [
          {
            title: '1-модуль: Диагностика ҳәм S/SH ажыратыў',
            description: 'Басланыўшы дәрежени анықлаў.',
            lessons: [
              {
                title: '1-сабақ: Кирисиў диагностикасы',
                summary: '5 бағдар бойынша баҳалаў.',
                contentText: 'Диагностика тестин тыныш орталықта орынлаң.',
                linkedExerciseView: 'diagnostika',
                homeworkPrompt: 'Диагностиканы жуўмақлаң.',
                durationMin: 20,
              },
              {
                title: '2-сабақ: S ҳәм SH сеслерин салыстырыў',
                summary: 'Жуп сөзлерде анық айтыў.',
                contentText: 'Ерин ҳәм тил жағдайын айна арқалы қадағалаң.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'SH',
                homeworkPrompt: 'S ҳәм SH шынығыўларын орынлаң.',
                durationMin: 25,
              },
            ],
          },
          {
            title: '2-модуль: CH ҳәм L сеслерин беккемлеў',
            description: 'Сөз ҳәм гәплерде анық талаффуз.',
            lessons: [
              {
                title: '3-сабақ: L сесин анық айтыў',
                summary: 'Тил ушын жоқары тис артына қойыў.',
                contentText: 'L сесин сөз басы ҳәм ортасында анық айтың.',
                linkedExerciseView: 'talaffuz',
                targetSound: 'L',
                homeworkPrompt: 'L сеси бойынша 3 басқышты тамамлаң.',
                durationMin: 20,
              },
              {
                title: '4-сабақ: Жуўмақлаўшы қадағалаў',
                summary: '4 сести аралас сөзлерде тексериў.',
                contentText: 'Жуўмақлаўшы тапсырманы орынлап логопедке жибериң.',
                linkedExerciseView: 'tovush',
                targetSound: 'CH',
                homeworkPrompt: 'Аудио есабат жибериң.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
    },
  },
  {
    key: 'fluency-rhythm-closed',
    visibility: 'closed',
    targetSound: 'ALL',
    level: 'yuqori',
    coverAccent: 'amber',
    estimatedDays: 21,
    locales: {
      uz: {
        title: 'Ravon nutq va nafas ritmi (Individual yopiq kurs)',
        description:
          'Nutq sur’atini me’yorlashtirish, diafragmal nafas va xotirjam hikoya aytish ko‘nikmalarini rivojlantiruvchi yopiq kurs.',
        modules: [
          {
            title: '1-modul: Nafas nazorati va sokin start',
            description: 'Tinch nafas olish va so‘zni yumshoq boshlash texnikasi.',
            lessons: [
              {
                title: '1-dars: Nafas va artikulyatsiya uyg‘unligi',
                summary: 'Burundan sokin nafas olib, og‘izdan ravon chiqarish.',
                contentText:
                  'Yelkalarni bo‘shashtirib, 4 soniya nafas oling va uzun ravon oqim bilan unli tovushlarni kuylab ayting.',
                linkedExerciseView: 'artikulyatsiya',
                homeworkPrompt: 'Har kuni 3 marta nafas-ovoz mashqini bajaring.',
                durationMin: 15,
              },
              {
                title: '2-dars: Metronom bilan ritmik nutq',
                summary: 'Shoshmasdan bo‘g‘in ritmini saqlab gapirish.',
                contentText:
                  'Metronomni sekin sur’atga (60 BPM) qo‘yib, har bir bo‘g‘inni xotirjam va tekis ayting.',
                linkedExerciseView: 'tez_aytish',
                homeworkPrompt: '60 BPM sur’atda 3 ta matnni o‘qib mashq qiling.',
                durationMin: 20,
              },
              {
                title: '3-dars: Erkin hikoya tuzish va ishonchli nutq',
                summary: 'Qisqa pauzalar bilan ravon hikoya so‘zlash.',
                contentText:
                  'Har bir gap orasida 1 soniya nafas pauzasini saqlab, rasm asosida 5 ta gaplik hikoya tuzing.',
                linkedExerciseView: 'hikoya',
                homeworkPrompt: '1 ta hikoya tuzib ovozli yozuvini ustozga yuboring.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      ru: {
        title: 'Плавная речь и дыхательный ритм (Закрытый курс)',
        description:
          'Индивидуальный закрытый курс для стабилизации темпа речи, диафрагмального дыхания и уверенного рассказа.',
        modules: [
          {
            title: 'Модуль 1: Дыхание, темп и плавность',
            description: 'Мягкое начало фразы и ровный речевой ритм.',
            lessons: [
              {
                title: 'Урок 1: Речевое дыхание и расслабление',
                summary: 'Спокойный вдох и плавный длинный выдох.',
                contentText: 'Расслабьте плечи, сделайте мягкий вдох и протяжно пропойте гласные.',
                linkedExerciseView: 'artikulyatsiya',
                homeworkPrompt: 'Выполняйте дыхательную гимнастику 3 раза в день.',
                durationMin: 15,
              },
              {
                title: 'Урок 2: Ритмическая речь с метрономом',
                summary: 'Ровный темп без спешки на 60 BPM.',
                contentText: 'Проговаривайте фразы спокойно, сохраняя ровную паузу между словами.',
                linkedExerciseView: 'tez_aytish',
                homeworkPrompt: 'Отработайте 3 текста под метроном 60 BPM.',
                durationMin: 20,
              },
              {
                title: 'Урок 3: Свободный рассказ с паузами',
                summary: 'Уверенное построение рассказа из 5 предложений.',
                contentText: 'Делайте короткую дыхательную паузу перед каждой новой фразой.',
                linkedExerciseView: 'hikoya',
                homeworkPrompt: 'Составьте рассказ и отправьте аудио логопеду.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      en: {
        title: 'Fluent Speech & Breathing Rhythm (Closed Course)',
        description:
          'Individual closed program to build calm diaphragmatic breathing, steady speech pacing, and confident storytelling.',
        modules: [
          {
            title: 'Module 1: Calm Breathing & Steady Pacing',
            description: 'Gentle voice onset and relaxed rhythmic speech.',
            lessons: [
              {
                title: 'Lesson 1: Diaphragmatic Breathing Warm-Up',
                summary: 'Smooth inhalation and steady vowel flow.',
                contentText: 'Relax your shoulders, breathe in gently for 4 seconds, and exhale on smooth vowels.',
                linkedExerciseView: 'artikulyatsiya',
                homeworkPrompt: 'Practice calm breathing 3 times daily.',
                durationMin: 15,
              },
              {
                title: 'Lesson 2: Rhythmic Pacing with Metronome',
                summary: 'Maintain relaxed speech rhythm at 60 BPM.',
                contentText: 'Set the metronome to a calm tempo and speak smoothly without rushing.',
                linkedExerciseView: 'tez_aytish',
                homeworkPrompt: 'Practice 3 paced passages at 60 BPM.',
                durationMin: 20,
              },
              {
                title: 'Lesson 3: Confident Story Building',
                summary: 'Tell a 5-sentence story using calm breathing pauses.',
                contentText: 'Take a relaxed breath before each sentence and speak clearly.',
                linkedExerciseView: 'hikoya',
                homeworkPrompt: 'Build one story and send a voice recording to your therapist.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
      kaa: {
        title: 'Раўан сөйлеў ҳәм дем алыў ритми (Жабық курс)',
        description:
          'Сөйлеў пәтин тәртипке салыў, тыныш дем алыў ҳәм исенимли гүрриң айтыў ушын жеке жабық курс.',
        modules: [
          {
            title: '1-модуль: Дем алыў ҳәм тыныш пәт',
            description: 'Жумсақ баслаў ҳәм бирдей ритмде сөйлеў.',
            lessons: [
              {
                title: '1-сабақ: Дем алыў ҳәм артикуляция',
                summary: 'Тыныш дем алып раўан шығарыў.',
                contentText: 'Ийинлерди бос қойып, 4 секунд дем алың ҳәм созыңқы сеслерди айтың.',
                linkedExerciseView: 'artikulyatsiya',
                homeworkPrompt: 'Күнине 3 мәрте қайталаң.',
                durationMin: 15,
              },
              {
                title: '2-сабақ: Метроном менен ритмли сөйлеў',
                summary: 'Асықпай 60 BPM пәтинде оқыў.',
                contentText: 'Ҳәр бир буўынды асықпай бирдей пәтте айтың.',
                linkedExerciseView: 'tez_aytish',
                homeworkPrompt: '3 текстти 60 BPM пәтинде оқың.',
                durationMin: 20,
              },
              {
                title: '3-сабақ: Еркин гүрриң дүзиў',
                summary: 'Қысқа паузалар менен гүрриң айтыў.',
                contentText: 'Ҳәр бир гәп арасында қысқа дем алыў паузасын сақлаң.',
                linkedExerciseView: 'hikoya',
                homeworkPrompt: '1 гүрриң дүзип логопедке жибериң.',
                durationMin: 20,
              },
            ],
          },
        ],
      },
    },
  },
];

export function getCourseTemplates(lang: BackendUserLanguage): CourseTemplateDefinition[] {
  return TEMPLATE_PACKS.map((pack) => {
    const loc = pack.locales[lang] || pack.locales.uz;
    return {
      key: pack.key,
      visibility: pack.visibility,
      targetSound: pack.targetSound,
      level: pack.level,
      coverAccent: pack.coverAccent,
      estimatedDays: pack.estimatedDays,
      title: loc.title,
      description: loc.description,
      modules: loc.modules,
    };
  });
}

export function findCourseTemplate(
  templateKey: string,
  lang: BackendUserLanguage
): CourseTemplateDefinition | null {
  const cleanKey = String(templateKey || '').trim();
  const pack = TEMPLATE_PACKS.find((p) => p.key === cleanKey);
  if (!pack) return null;
  const loc = pack.locales[lang] || pack.locales.uz;
  return {
    key: pack.key,
    visibility: pack.visibility,
    targetSound: pack.targetSound,
    level: pack.level,
    coverAccent: pack.coverAccent,
    estimatedDays: pack.estimatedDays,
    title: loc.title,
    description: loc.description,
    modules: loc.modules,
  };
}

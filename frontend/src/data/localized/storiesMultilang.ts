/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Story } from '../../types';
import { AppLanguage } from '../../i18n/types';

export const MULTILANG_STORIES: Record<Exclude<AppLanguage, 'uz'>, Story[]> = {
  ru: [
    {
      id: 'ru-story-r',
      title: 'Рома и радужная ракета',
      targetSound: 'Р',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🚀',
      summary: 'Рома и его сестра Ира мастерят яркую ракету из картона и отправляются в весёлое воображаемое путешествие.',
      text: `Ранним утром Рома проснулся с отличной идеей. Он решил построить большую красную ракету из коробки и цветной бумаги.

Его сестра Ира принесла краски, карандаши и ровную линейку. Вместе они нарисовали на ракете яркую радугу и звёзды.

— Три, два, один, старт! — радостно крикнул Рома. — Р-р-р, ракета летит к добрым звёздам!

Вечером родители похвалили детей за дружную работу и вкусный пирог с грушами ждал их на столе.`,
      targetWords: ['Рома', 'ракета', 'радуга', 'ранним', 'красная', 'карандаши', 'грушами'],
      vocabulary: [
        { word: 'Ракета', meaning: 'Быстрый космический корабль для полётов к звёздам', soundHighlight: 'В начале Р' },
        { word: 'Радуга', meaning: 'Разноцветная дуга на небе после дождя', soundHighlight: 'В начале Р' },
        { word: 'Дружный', meaning: 'Когда ребята помогают друг другу с радостью', soundHighlight: 'В середине Р' },
      ],
      questions: [
        {
          id: 1,
          question: 'Что решил построить Рома ранним утром?',
          options: ['Бумажный кораблик', 'Большую красную ракету', 'Снежную крепость'],
          correctIndex: 1,
          explanation: 'Рома смастерил большую красную ракету из коробки и цветной бумаги.',
        },
        {
          id: 2,
          question: 'Что дети нарисовали на ракете?',
          options: ['Яркую радугу и звёзды', 'Зелёный лес', 'Высокий мост'],
          correctIndex: 0,
          explanation: 'Рома и Ира украсили ракету яркой радугой и звёздами.',
        },
        {
          id: 3,
          question: 'Какой пирог ждал ребят вечером?',
          options: ['С капустой', 'С грушами', 'С творогом'],
          correctIndex: 1,
          explanation: 'Вечером родителей и детей ждал вкусный пирог с грушами.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Рома придумал построить красную ракету', emoji: '💡' },
        { id: 2, order: 2, text: 'Ира принесла краски и карандаши', emoji: '🎨' },
        { id: 3, order: 3, text: 'Дети запустили весёлый космический полёт', emoji: '🚀' },
        { id: 4, order: 4, text: 'Семья собралась за столом с грушевым пирогом', emoji: '🥧' },
      ],
      speakingPrompt: 'Чётко произнеси слова «Рома», «ракета», «радуга» и «красная» и расскажи 2 предложения о полёте.',
      moral: 'Дружная работа и фантазия превращают обычный день в настоящее приключение.',
    },
    {
      id: 'ru-story-l',
      title: 'Белка Луша и сладкое яблоко',
      targetSound: 'Л',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🐿️',
      summary: 'Добрая белка Луша находит спелое яблоко в солнечном лесу и делится им с маленьким бельчонком.',
      text: `В светлом зелёном лесу жила ловкая белка Луша. Каждое утро она прыгала по веткам ёлки и улыбалась солнцу.

Однажды под старой яблоней Луша увидела большое спелое яблоко. Оно было золотистым и очень сладким.

Вдруг прибежал маленький бельчонок Лёня. Луша ласково разделила яблоко пополам и угостила друга.

После вкусного завтрака друзья весело играли на поляне до самого вечера.`,
      targetWords: ['Луша', 'белка', 'лес', 'яблоко', 'сладкое', 'ласково', 'поляна'],
      vocabulary: [
        { word: 'Ловкая', meaning: 'Быстрая, умелая и аккуратная в движениях', soundHighlight: 'В начале Л' },
        { word: 'Поляна', meaning: 'Открытое солнечное место среди леса', soundHighlight: 'В середине Л' },
        { word: 'Ласково', meaning: 'С добротой, теплом и нежностью', soundHighlight: 'В начале Л' },
      ],
      questions: [
        {
          id: 1,
          question: 'Что нашла белка Луша под старой яблоней?',
          options: ['Большую шишку', 'Спелое сладкое яблоко', 'Гриб'],
          correctIndex: 1,
          explanation: 'Под яблоней лежало большое спелое золотистое яблоко.',
        },
        {
          id: 2,
          question: 'Как поступила Луша, когда пришёл бельчонок Лёня?',
          options: ['Разделила яблоко пополам', 'Спрятала его в дупло', 'Убежала в лес'],
          correctIndex: 0,
          explanation: 'Добрая Луша ласково поделилась яблоком со своим другом.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Луша проснулась в светлом лесу', emoji: '🌲' },
        { id: 2, order: 2, text: 'Нашла спелое сладкое яблоко', emoji: '🍎' },
        { id: 3, order: 3, text: 'Поделилась угощением с Лёней', emoji: '🐿️' },
        { id: 4, order: 4, text: 'Друзья весело играли на поляне', emoji: '☀️' },
      ],
      speakingPrompt: 'Повтори плавно слова «Луша», «лес», «яблоко», «поляна» и перескажи добрый поступок белки.',
      moral: 'Делиться с друзьями — значит дарить радость вдвойне.',
    },
    {
      id: 'ru-story-ts',
      title: 'Цыплёнок Цыпа и солнечный цветок',
      targetSound: 'Ц',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🐥',
      summary: 'Любопытный цыплёнок Цыпа гуляет по двору, находит жёлтый цветок и считает разноцветные пуговицы.',
      text: `Утром у колодца проснулся пушистый цыплёнок Цыпа. Над крыльцом светило тёплое солнце, а в саду распустился яркий цветок.

Цыпа подошёл к цапле у пруда и вежливо поздоровался. Рядом на дорожке сидели гусеница и синица.

Вместе с хозяйкой Цыпа склевал зерно из блюдца и посмотрел на цветной цирк на картинке.

Вечером цыплёнок вернулся к курице и звонко пропищал: «Цып-цып, какой чудесный день!»`,
      targetWords: ['цыплёнок', 'Цыпа', 'солнце', 'цветок', 'цапля', 'синица', 'блюдца', 'цирк'],
      vocabulary: [
        { word: 'Синица', meaning: 'Маленькая звонкая птичка с жёлтой грудкой', soundHighlight: 'В конце Ц' },
        { word: 'Блюдце', meaning: 'Небольшая тарелочка под чашку', soundHighlight: 'В середине Ц' },
        { word: 'Цапля', meaning: 'Высокая стройная птица, живущая у воды', soundHighlight: 'В начале Ц' },
      ],
      questions: [
        {
          id: 1,
          question: 'Что распустилось утром в саду?',
          options: ['Яркий цветок', 'Большой гриб', 'Тыква'],
          correctIndex: 0,
          explanation: 'В саду у крыльца распустился яркий цветок.',
        },
        {
          id: 2,
          question: 'Каких птиц встретил цыплёнок Цыпа?',
          options: ['Цаплю и синицу', 'Пингвина', 'Попугая'],
          correctIndex: 0,
          explanation: 'Цыпа встретил цаплю у пруда и синицу на дорожке.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Цыплёнок Цыпа проснулся у колодца', emoji: '🐥' },
        { id: 2, order: 2, text: 'Увидел яркий цветок и синицу', emoji: '🌼' },
        { id: 3, order: 3, text: 'Поклевал зерно из блюдца', emoji: '🌾' },
        { id: 4, order: 4, text: 'Вечером радостно вернулся к курице', emoji: '🐔' },
      ],
      speakingPrompt: 'Чётко произнеси звук «Ц» в словах «цыплёнок», «цветок», «синица», «солнце» и составь два предложения.',
      moral: 'Внимательный взгляд замечает красоту вокруг каждый день.',
    },
    {
      id: 'ru-story-ch',
      title: 'Черепашка Чика и волшебный чайник',
      targetSound: 'Ч',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🐢',
      summary: 'Черепашка Чика приглашает друзей на тёплый вечерний чай с печеньем и читает им сказку.',
      text: `Вечером маленькая черепашка Чика поставила на стол блестящий чайник и четыре чистые чашки.

В гости пришли весёлый зайчонок и бельчонок с мячиком. Чика угостила друзей ароматным чаем и хрустящим печеньем.

За окном тикали настенные часы, а в комнате звучал добрый смех. Потом Чика достала любимую книжечку и прочитала чудесную сказку.

Друзья поблагодарили черепашку и пообещали чаще приходить на вечерние чтения.`,
      targetWords: ['черепашка', 'Чика', 'чайник', 'четыре', 'чашки', 'печеньем', 'часы', 'чудесную'],
      vocabulary: [
        { word: 'Чайник', meaning: 'Посуда, в которой заваривают вкусный чай', soundHighlight: 'В начале Ч' },
        { word: 'Чудесный', meaning: 'Удивительный, добрый и очень красивый', soundHighlight: 'В начале Ч' },
        { word: 'Печенье', meaning: 'Сладкая хрустящая выпечка к чаю', soundHighlight: 'В середине Ч' },
      ],
      questions: [
        {
          id: 1,
          question: 'Сколько чашек поставила черепашка Чика на стол?',
          options: ['Две чашки', 'Четыре чистые чашки', 'Десять чашек'],
          correctIndex: 1,
          explanation: 'Чика поставила на стол блестящий чайник и четыре чистые чашки.',
        },
        {
          id: 2,
          question: 'Чем черепашка занялась с друзьями после чая?',
          options: ['Прочитала чудесную сказку', 'Пошла спать', 'Уехала на поезде'],
          correctIndex: 0,
          explanation: 'Чика достала книжечку и прочитала друзьям чудесную сказку.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Чика поставила чайник и четыре чашки', emoji: '🍵' },
        { id: 2, order: 2, text: 'Пришли зайчонок и бельчонок с мячиком', emoji: '🐢' },
        { id: 3, order: 3, text: 'Друзья пили чай с печеньем', emoji: '🍪' },
        { id: 4, order: 4, text: 'Черепашка прочитала чудесную сказку', emoji: '📖' },
      ],
      speakingPrompt: 'Мягко и чётко скажи слова «черепашка», «чайник», «чашка», «часы» и перескажи историю.',
      moral: 'Тёплое гостеприимство и чтение вместе делают дружбу крепче.',
    },
    {
      id: 'ru-story-zh',
      title: 'Ёжик Женя и жёлтый жук',
      targetSound: 'Ж',
      grade: '3-sinf',
      durationMinutes: 4,
      emojiCover: '🦔',
      summary: 'Любознательный ёжик Женя знакомится с жёлтым жуком и помогает ему найти дорогу к цветочному лугу.',
      text: `На солнечной опушке жил-был дружный ёжик Женя. Однажды он бежал по тропинке и услышал звонкое жужжание: «Ж-ж-ж!»

На широком листе сидел жёлтый жук. После сильного дождя он заблудился и не мог найти свой любимый цветочный луг.

Ёжик Женя дружелюбно показал жуку дорогу вдоль ручья и жёлтых одуванчиков.

Жук радостно закружился в воздухе и поблагодарил надёжного друга за помощь.`,
      targetWords: ['ёжик', 'Женя', 'жук', 'жёлтый', 'жужжание', 'дружный', 'дождя'],
      vocabulary: [
        { word: 'Опушка', meaning: 'Край леса, где много света и цветов', soundHighlight: 'Связано с лесом' },
        { word: 'Жужжание', meaning: 'Звонкий звук крыльев жука или пчелы', soundHighlight: 'Два звука Ж' },
        { word: 'Надёжный', meaning: 'Тот, кому можно доверять в любую минуту', soundHighlight: 'В середине Ж' },
      ],
      questions: [
        {
          id: 1,
          question: 'Почему жёлтый жук не мог найти свой луг?',
          options: ['Он заблудился после дождя', 'Он уснул', 'Он забыл дорогу домой'],
          correctIndex: 0,
          explanation: 'После сильного дождя жук сбился с пути.',
        },
        {
          id: 2,
          question: 'Как помог ёжик Женя?',
          options: ['Показал дорогу вдоль ручья', 'Подарил яблоко', 'Спрятал под кустом'],
          correctIndex: 0,
          explanation: 'Женя дружелюбно провёл жука вдоль ручья к цветочному лугу.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Ёжик Женя услышал звонкое жужжание', emoji: '🦔' },
        { id: 2, order: 2, text: 'Увидел заблудившегося жёлтого жука', emoji: '🐝' },
        { id: 3, order: 3, text: 'Проводил друга вдоль ручья', emoji: '🌊' },
        { id: 4, order: 4, text: 'Жук радостно вернулся на луг', emoji: '🌻' },
      ],
      speakingPrompt: 'Звонко произнеси звук «Ж» в словах «ёжик», «Женя», «жук», «жёлтый» и расскажи финал.',
      moral: 'Настоящая дружба начинается с маленького доброго поступка.',
    },
    {
      id: 'ru-story-shch',
      title: 'Щенок и берёзовая роща',
      targetSound: 'Щ',
      grade: '4-sinf',
      durationMinutes: 4,
      emojiCover: '🐶',
      summary: 'Весёлый щенок отправляется с хозяином в берёзовую рощу и учится бережно относиться к лесным жителям.',
      text: `Утром щенок по кличке Пушок отправился вместе со своим товарищем Мишей в светлую берёзовую рощу.

В роще звонко щебетали птицы, а в траве рос свежий зелёный щавель. Щенок весело бегал, но никого не пугал и не шумел.

Вдруг закапал тёплый летний дождик. Миша надел жёлтый плащ и укрыл щенка под широким зонтом.

Дома их ждал ароматный борщ и миска хрустящих овощей. Вечером Миша аккуратно вычесал щенка мягкой щёткой.`,
      targetWords: ['щенок', 'роща', 'товарищ', 'щебетали', 'щавель', 'плащ', 'борщ', 'овощей', 'щёткой'],
      vocabulary: [
        { word: 'Роща', meaning: 'Небольшой светлый лиственный лес', soundHighlight: 'В середине Щ' },
        { word: 'Щавель', meaning: 'Съедобная зелёная трава с приятной кислинкой', soundHighlight: 'В начале Щ' },
        { word: 'Товарищ', meaning: 'Верный друг и спутник', soundHighlight: 'В конце Щ' },
      ],
      questions: [
        {
          id: 1,
          question: 'Куда отправились Миша и щенок утром?',
          options: ['На море', 'В берёзовую рощу', 'На стадион'],
          correctIndex: 1,
          explanation: 'Они пошли гулять в светлую берёзовую рощу.',
        },
        {
          id: 2,
          question: 'Что Миша надел, когда начался дождик?',
          options: ['Зимнюю шубу', 'Жёлтый плащ', 'Шарф'],
          correctIndex: 1,
          explanation: 'Миша надел жёлтый плащ и укрыл щенка под зонтом.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Миша и щенок пришли в берёзовую рощу', emoji: '🌳' },
        { id: 2, order: 2, text: 'Слушали щебет птиц среди щавеля', emoji: '🐦' },
        { id: 3, order: 3, text: 'Укрылись от дождика в плаще и под зонтом', emoji: '☔' },
        { id: 4, order: 4, text: 'Дома пообедали и причесали щенка щёткой', emoji: '🐶' },
      ],
      speakingPrompt: 'Мягко произнеси звук «Щ» в словах «щенок», «роща», «плащ», «щётка» и расскажи историю.',
      moral: 'Забота о питомце делает нас внимательными и ответственными.',
    },
  ],

  en: [
    {
      id: 'en-story-r',
      title: 'Ruby and the Red Rocket',
      targetSound: 'R',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🚀',
      summary: 'Ruby builds a bright red paper rocket and zooms on an imaginary ride past rainbows and stars.',
      text: `Early on a bright morning, Ruby drew a gleaming red rocket on crisp white paper.

Her brother Ryan brought rulers, crayons, and ribbons. Together they painted a rainbow ribbon around the rocket’s nose.

"Three, two, one, roar!" cried Ruby. Their rocket raced smoothly over rivers, green trees, and starry skies.

After their adventure, Grandpa served crunchy carrots and sweet red berries on the porch.`,
      targetWords: ['Ruby', 'red', 'rocket', 'Ryan', 'rainbow', 'rivers', 'carrots', 'berries'],
      vocabulary: [
        { word: 'Gleaming', meaning: 'Shining brightly and cleanly', soundHighlight: 'Clear R' },
        { word: 'Ribbon', meaning: 'A colorful band used for decoration', soundHighlight: 'Starts with R' },
        { word: 'Crunchy', meaning: 'Making a crisp sound when you bite it', soundHighlight: 'Middle R' },
      ],
      questions: [
        {
          id: 1,
          question: 'What did Ruby draw early in the morning?',
          options: ['A blue boat', 'A gleaming red rocket', 'A yellow bus'],
          correctIndex: 1,
          explanation: 'Ruby drew a gleaming red rocket on crisp white paper.',
        },
        {
          id: 2,
          question: 'What snack did Grandpa serve after the adventure?',
          options: ['Carrots and red berries', 'Soup and bread', 'Ice cream'],
          correctIndex: 0,
          explanation: 'Grandpa served crunchy carrots and sweet red berries.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Ruby drew a bright red rocket', emoji: '🖍️' },
        { id: 2, order: 2, text: 'Ryan helped paint a rainbow ribbon', emoji: '🌈' },
        { id: 3, order: 3, text: 'They launched an imaginary space ride', emoji: '🚀' },
        { id: 4, order: 4, text: 'Grandpa served crunchy carrots and berries', emoji: '🍓' },
      ],
      speakingPrompt: 'Say "Ruby", "red", "rocket", and "rainbow" clearly, then share two sentences about their trip.',
      moral: 'Teamwork and imagination can take you anywhere in the universe.',
    },
    {
      id: 'en-story-w',
      title: 'Wendy’s Windy Waterfall Walk',
      targetSound: 'W',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🌊',
      summary: 'Wendy wears a warm sweater, walks through green woods with Will, and watches a sparkling waterfall.',
      text: `On a crisp Wednesday morning, Wendy looked out her window and saw white clouds drifting over the woods.

She put on her warm wool sweater and walked along the winding trail with her friend Will. Cool wind whispered through the willow leaves.

Soon they heard rushing water and found a wide silver waterfall splashing into calm waves.

After their wonderful walk, they shared sweet watermelon slices on a wooden bench.`,
      targetWords: ['Wendy', 'window', 'white', 'woods', 'warm', 'walked', 'wind', 'water', 'waterfall', 'watermelon'],
      vocabulary: [
        { word: 'Winding', meaning: 'Twisting and turning gently like a forest trail', soundHighlight: 'Starts with W' },
        { word: 'Waterfall', meaning: 'Water tumbling cleanly down over rocks', soundHighlight: 'Starts with W' },
        { word: 'Whispered', meaning: 'Spoke very softly like a light breeze', soundHighlight: 'Starts with W' },
      ],
      questions: [
        {
          id: 1,
          question: 'What did Wendy and Will find in the woods?',
          options: ['A wide silver waterfall', 'A snowy hill', 'A yellow bus'],
          correctIndex: 0,
          explanation: 'They followed the rushing water to a wide silver waterfall.',
        },
        {
          id: 2,
          question: 'What snack did they share on the wooden bench?',
          options: ['Sweet watermelon slices', 'Hot soup', 'Dry crackers'],
          correctIndex: 0,
          explanation: 'After their walk, they enjoyed sweet watermelon slices together.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Wendy looked out her window at white clouds', emoji: '🪟' },
        { id: 2, order: 2, text: 'Walked the winding trail with Will', emoji: '🌲' },
        { id: 3, order: 3, text: 'Watched the sparkling waterfall splash', emoji: '🌊' },
        { id: 4, order: 4, text: 'Shared sweet watermelon on a bench', emoji: '🍉' },
      ],
      speakingPrompt: 'Round your lips smoothly for "Wendy", "window", "water", and "wind" as you retell the walk.',
      moral: 'Exploring nature with a friend brings wonder to every morning.',
    },
    {
      id: 'en-story-v',
      title: 'Victor’s Velvet Violin',
      targetSound: 'V',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🎻',
      summary: 'Victor opens his velvet case, practices his violin for the village festival, and plays a lively melody.',
      text: `Every evening in his peaceful village, Victor opened a purple velvet case and lifted his gleaming violin.

He practiced seven lovely notes while his sister Vera arranged purple violets in a crystal vase by the window.

On Friday afternoon, Victor played a vibrant melody in the village garden. Everyone clapped and waved when the final note faded.

Victor bowed with a big smile, proud of his brave effort.`,
      targetWords: ['village', 'Victor', 'velvet', 'violin', 'seven', 'Vera', 'violets', 'vase', 'vibrant'],
      vocabulary: [
        { word: 'Velvet', meaning: 'Very soft, smooth fabric inside a music case', soundHighlight: 'Double V' },
        { word: 'Vibrant', meaning: 'Full of bright energy and clear sound', soundHighlight: 'Starts with V' },
        { word: 'Violets', meaning: 'Small purple garden flowers', soundHighlight: 'Starts with V' },
      ],
      questions: [
        {
          id: 1,
          question: 'What instrument did Victor practice every evening?',
          options: ['A drum', 'A gleaming violin', 'A trumpet'],
          correctIndex: 1,
          explanation: 'Victor practiced his violin from its purple velvet case.',
        },
        {
          id: 2,
          question: 'What did Vera place in the crystal vase?',
          options: ['Purple violets', 'Green leaves', 'Red apples'],
          correctIndex: 0,
          explanation: 'Vera arranged fresh purple violets in a crystal vase.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Victor opened his velvet violin case', emoji: '🎻' },
        { id: 2, order: 2, text: 'Vera put purple violets in a vase', emoji: '💐' },
        { id: 3, order: 3, text: 'Victor played at the village garden', emoji: '🎶' },
        { id: 4, order: 4, text: 'Everyone clapped and cheered warmly', emoji: '👏' },
      ],
      speakingPrompt: 'Touch your top teeth gently to your lower lip for "Victor", "violin", "velvet", and "vase".',
      moral: 'Daily practice turns small steps into confident music.',
    },
    {
      id: 'en-story-z',
      title: 'Zoe’s Zigzag Zoo Visit',
      targetSound: 'Z',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🦓',
      summary: 'Zoe zips up her cozy jacket and follows a zigzag path at the zoo to spot zebras and buzzing bees.',
      text: `On a breezy Saturday, Zoe zipped up her cozy yellow jacket and visited the city zoo with her cousin Zach.

They followed a funny zigzag stone path past buzzing honeybees and bright garden flowers.

Near the sunny meadow, six striped zebras zoomed gracefully across the green grass. Zoe was amazed at how fast they ran!

Before leaving, Zoe and Zach solved a zebra puzzle and took a prize sticker home.`,
      targetWords: ['breezy', 'Zoe', 'zipped', 'cozy', 'zoo', 'Zach', 'zigzag', 'buzzing', 'zebras', 'puzzle'],
      vocabulary: [
        { word: 'Zigzag', meaning: 'A playful path turning sharply left and right', soundHighlight: 'Double Z' },
        { word: 'Cozy', meaning: 'Warm, soft, and comfortable to wear', soundHighlight: 'Middle Z' },
        { word: 'Amazed', meaning: 'Filled with happy surprise and wonder', soundHighlight: 'Middle Z' },
      ],
      questions: [
        {
          id: 1,
          question: 'Which striped animals did Zoe see zooming across the grass?',
          options: ['Six striped zebras', 'Sleepy bears', 'Tall giraffes'],
          correctIndex: 0,
          explanation: 'Six striped zebras zoomed across the sunny meadow.',
        },
        {
          id: 2,
          question: 'What did Zoe and Zach solve before leaving the zoo?',
          options: ['A math test', 'A zebra puzzle', 'A treasure map'],
          correctIndex: 1,
          explanation: 'They solved a fun zebra puzzle and earned a prize sticker.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Zoe zipped up her cozy jacket', emoji: '🧥' },
        { id: 2, order: 2, text: 'Walked the zigzag path past buzzing bees', emoji: '🐝' },
        { id: 3, order: 3, text: 'Watched six zebras zoom in the meadow', emoji: '🦓' },
        { id: 4, order: 4, text: 'Solved a zebra puzzle for a prize', emoji: '🧩' },
      ],
      speakingPrompt: 'Buzz your voice clearly on Z in "Zoe", "zoo", "zebra", and "zigzag" and tell your favorite part.',
      moral: 'Curiosity and joy make every trip an unforgettable discovery.',
    },
    {
      id: 'en-story-th',
      title: 'Theo and the Three Feathers',
      targetSound: 'TH',
      grade: '3-sinf',
      durationMinutes: 4,
      emojiCover: '🐦',
      summary: 'Theo and his younger brother walk down a forest path and discover three colorful bird feathers.',
      text: `On Thursday afternoon, Theo and his little brother walked carefully along the mossy forest path.

Near a thick oak tree, Theo spotted three smooth feathers resting together on a stone. One was blue, one was brown, and one was bright gold.

"Think about which birds dropped these!" Theo said thoughtfully. They thanked nature for the gentle surprise and sketched all three feathers in their notebook.

Back home, Mother hung their artwork right above their study desk.`,
      targetWords: ['Thursday', 'Theo', 'brother', 'path', 'thick', 'three', 'feathers', 'think', 'thanked'],
      vocabulary: [
        { word: 'Mossy', meaning: 'Covered with soft green forest moss', soundHighlight: 'Nature word' },
        { word: 'Thoughtfully', meaning: 'With calm thinking and curiosity', soundHighlight: 'Starts with TH' },
        { word: 'Smooth', meaning: 'Soft and even with no rough bumps', soundHighlight: 'Ends with TH' },
      ],
      questions: [
        {
          id: 1,
          question: 'How many feathers did Theo find on the stone?',
          options: ['Two', 'Three', 'Five'],
          correctIndex: 1,
          explanation: 'Theo discovered three colorful feathers resting together.',
        },
        {
          id: 2,
          question: 'What did the brothers do with their discovery?',
          options: ['Sketched them in a notebook', 'Hid them in a box', 'Left them in the rain'],
          correctIndex: 0,
          explanation: 'They sketched all three feathers and Mother hung the drawing.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Walked down the forest path on Thursday', emoji: '🛤️' },
        { id: 2, order: 2, text: 'Found three smooth colorful feathers', emoji: '🐦' },
        { id: 3, order: 3, text: 'Drew the feathers in their notebook', emoji: '📓' },
        { id: 4, order: 4, text: 'Mother hung their picture at home', emoji: '🖼️' },
      ],
      speakingPrompt: 'Peek your tongue gently between your teeth for "Theo", "three", "feather", and "path" as you retell.',
      moral: 'Curiosity turns a simple walk into a science adventure.',
    },
    {
      id: 'en-story-ng',
      title: 'Morning Song of the Singing King',
      targetSound: 'NG',
      grade: '4-sinf',
      durationMinutes: 4,
      emojiCover: '🔔',
      summary: 'On a bright spring morning, a cheerful young king rings the garden bell and joins birds singing in the trees.',
      text: `Every spring morning, a kind young king walked into his sunny garden holding a gleaming golden ring and a silver bell.

When he gave the bell a gentle ring, tiny songbirds flapped their bright wings and began singing a joyful morning song.

Children playing on the garden swing heard the ringing melody and started humming along. The long branches swayed gently in the breeze.

Bringing music to the village every morning made the whole kingdom feel strong and happy.`,
      targetWords: ['spring', 'morning', 'king', 'ring', 'wings', 'singing', 'song', 'swing', 'ringing', 'strong'],
      vocabulary: [
        { word: 'Songbird', meaning: 'A small musical bird that sings sweet tunes', soundHighlight: 'Contains NG' },
        { word: 'Ringing', meaning: 'Making a clear bell sound through the air', soundHighlight: 'Double NG' },
        { word: 'Spring', meaning: 'The bright season when flowers bloom', soundHighlight: 'Ends with NG' },
      ],
      questions: [
        {
          id: 1,
          question: 'What happened when the king rang the silver bell?',
          options: ['Songbirds began singing a morning song', 'It started snowing', 'Everyone went indoors'],
          correctIndex: 0,
          explanation: 'The songbirds flapped their wings and sang a joyful morning song.',
        },
        {
          id: 2,
          question: 'Where were the children playing when they heard the melody?',
          options: ['On the garden swing', 'Inside a boat', 'At the train station'],
          correctIndex: 0,
          explanation: 'Children on the garden swing heard the ringing bell and hummed along.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'The young king walked out on a spring morning', emoji: '👑' },
        { id: 2, order: 2, text: 'Gave the silver bell a gentle ring', emoji: '🔔' },
        { id: 3, order: 3, text: 'Songbirds flapped their wings and sang', emoji: '🐦' },
        { id: 4, order: 4, text: 'Children on the swing hummed along happily', emoji: '🎵' },
      ],
      speakingPrompt: 'Let the back of your tongue hum softly on NG in "spring", "morning", "king", "ring", and "song".',
      moral: 'Sharing joyful music brings people together every single day.',
    },
  ],

  kaa: [
    {
      id: 'kaa-story-r',
      title: 'Рәўшан ҳәм дәрья бойындағы араба',
      targetSound: 'Р',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🛒',
      summary: 'Рәўшан атасына жәрдемлесип, дәрья бойындағы бағдан қызыл анарларды арабада тасыйды.',
      text: `Ерте таңда салқын самал есип турды. Рәўшан атасы менен бирге дәрья бойындағы бағға барды.

Бағда қызыл анарлар ҳәм шийрин алмуртлар пискен еди. Рәўшан кишкене арабаны айдап, терген мийўелерди әпиўайылап салды.

Аспанда ракета сыяқлы тез ушқан қарлығашлар көринди. Рәўшан қуўанып: «Бәрекелла, қандай гөззал таң!» деди.

Кешке үйге қайтып, бүткил шаңарақ бирге шийрин анарлардан дәм татты.`,
      targetWords: ['Рәўшан', 'дәрья', 'араба', 'анар', 'ракета', 'қарлығаш', 'бәрекелла'],
      vocabulary: [
        { word: 'Араба', meaning: 'Мийўе ямаса жүк тасыйтуғын дөңгелекли қурал', soundHighlight: 'Ортасында Р' },
        { word: 'Дәрья', meaning: 'Суўы мол ағатуғын үлкен өзен', soundHighlight: 'Ортасында Р' },
        { word: 'Қарлығаш', meaning: 'Бәҳәр хабаршысы болған ширайлы қуш', soundHighlight: 'Ортасында Р' },
      ],
      questions: [
        {
          id: 1,
          question: 'Рәўшан атасы менен қай жерге барды?',
          options: ['Дәрья бойындағы бағға', 'Қала орайына', 'Спорт майданына'],
          correctIndex: 0,
          explanation: 'Рәўшан атасы менен дәрья бойындағы мийўели бағға барды.',
        },
        {
          id: 2,
          question: 'Олар бағдан нелерди терди?',
          options: ['Қызыл анар ҳәм алмурт', 'Қаўын ҳәм қарбыз', 'Картошка'],
          correctIndex: 0,
          explanation: 'Олар бағдан қызыл анарлар ҳәм шийрин алмуртлар терди.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Рәўшан атасы менен бағға келди', emoji: '🌳' },
        { id: 2, order: 2, text: 'Арабаға қызыл анарларды салды', emoji: '🍎' },
        { id: 3, order: 3, text: 'Аспанда ушқан қарлығашларды көрди', emoji: '🐦' },
        { id: 4, order: 4, text: 'Шаңарақ пенен бирге анар жеди', emoji: '🏡' },
      ],
      speakingPrompt: '«Рәўшан», «араба», «анар», «дәрья» сөзлерин анық айтып, 2 гәп дүзип бериң.',
      moral: 'Үлкенлерге жәрдем бериў — ең жақсы әдеп ҳәм мийнетсүйгишлик.',
    },
    {
      id: 'kaa-story-ng',
      title: 'Таңғы қоңыраў ҳәм кең дала',
      targetSound: 'Ң',
      grade: '1-sinf',
      durationMinutes: 3,
      emojiCover: '🔔',
      summary: 'Таң атысы менен мектеп қоңыраўы шалынып, балалар кең дала бойлап қуўаныш пенен жолға шығады.',
      text: `Ерте таңда кең дала үстинде алтын қуяш көтерилди. Аўыл мектебинде қоңыраў жараңлап, оқыўшыларды сабаққа шақырды.

Жаңа оқыў күни басланды. Мәңги жасыл тереклер астында оқыўшылар бир-бирине жақсы тилек айтып, аңсат шынығыўлар иследи.

Сабақта муғаллим теңиз ҳәм кең аспан ҳаққында қызықлы гүрриң айтып берди. Ҳәмме тыныш тыңлап отырды.

Кешке үйге қайтқанда, балалар шаңарағына бүгинги жаңалықларын мақтаныш пенен айтып берди.`,
      targetWords: ['таң', 'кең', 'қоңыраў', 'жаңа', 'теңиз', 'тыңлап', 'шаңарақ'],
      vocabulary: [
        { word: 'Қоңыраў', meaning: 'Мектепте сабақтың басланғанын билдиретуғын жараңлы сес', soundHighlight: 'Ортасында Ң' },
        { word: 'Кең', meaning: 'Ашық, үлкен ҳәм еркин майдан', soundHighlight: 'Ақырында Ң' },
        { word: 'Шаңарақ', meaning: 'Бирге жасайтуғын мийримли жақын инсанлар', soundHighlight: 'Ортасында Ң' },
      ],
      questions: [
        {
          id: 1,
          question: 'Таңда аўыл мектебинде не жараңлады?',
          options: ['Мектеп қоңыраўы', 'Автобус сигналы', 'Самал'],
          correctIndex: 0,
          explanation: 'Аўыл мектебинде таңғы қоңыраў жараңлап оқыўшыларды шақырды.',
        },
        {
          id: 2,
          question: 'Муғаллим сабақта не ҳаққында гүрриң айтып берди?',
          options: ['Теңиз ҳәм кең аспан ҳаққында', 'Қысқы ойынлар ҳаққында', 'Машиналар ҳаққында'],
          correctIndex: 0,
          explanation: 'Муғаллим теңиз ҳәм кең аспан ҳаққында қызықлы гүрриң айтты.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Кең далада таңғы қуяш көтерилди', emoji: '🌅' },
        { id: 2, order: 2, text: 'Мектеп қоңыраўы жараңлады', emoji: '🔔' },
        { id: 3, order: 3, text: 'Муғаллим теңиз ҳаққында гүрриң айтты', emoji: '🌊' },
        { id: 4, order: 4, text: 'Балалар шаңарағына жаңалықларын айтты', emoji: '🏡' },
      ],
      speakingPrompt: '«Таң», «кең», «қоңыраў», «шаңарақ» сөзлерин жумсақ «Ң» дыбысы менен айтып 2 гәп дүзиң.',
      moral: 'Билим алыўға ынта ҳәм шаңарақ пенен бөлисиў — қуўаныш дереги.',
    },
    {
      id: 'kaa-story-h',
      title: 'Ҳәўлидеги ҳәрре ҳәм бәҳәр гүли',
      targetSound: 'Ҳ',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🌸',
      summary: 'Ҳасан ҳәўлидеги гүллерге суў қуйып, мийнеткеш ҳәррелердиң гүлден шире жыйыўын бақлайды.',
      text: `Бәҳәрде ҳаўа таза ҳәм жыллы еди. Ҳасан ерте турып, ҳәўлидеги ширайлы гүллерге суў қуйды.

Сол ўақытта алтын қанатлы ҳәрре ушып келип, гүл үстине қонды. Ол ҳәр бир гүлден шийрин шире жыйнап жүр еди.

Ҳасан ҳәррени қорқытпастан, тыныш бақлап турды. «Ҳәрре қандай мийнеткеш ҳәм ҳәрекетшең екен!» — деди ол.

Кешке анасы Ҳасанға таза пал менен шай демлеп, тәбиятқа ҳүрмет көрсеткени ушын мақтады.`,
      targetWords: ['бәҳәр', 'ҳаўа', 'Ҳасан', 'ҳәўли', 'ҳәрре', 'ҳәрекетшең', 'ҳүрмет'],
      vocabulary: [
        { word: 'Ҳәўли', meaning: 'Үйдиң алдындағы гүллер ҳәм ағашлар егилген майдан', soundHighlight: 'Басында Ҳ' },
        { word: 'Ҳәрре', meaning: 'Гүллерден шийрин пал жыйнайтуғын мийнеткеш жәнлик', soundHighlight: 'Басында Ҳ' },
        { word: 'Ҳүрмет', meaning: 'Үлкенлерге ҳәм тәбиятқа меҳир-итибар көрсетиў', soundHighlight: 'Басында Ҳ' },
      ],
      questions: [
        {
          id: 1,
          question: 'Ҳасан ерте турып ҳәўлиде не иследи?',
          options: ['Гүллерге суў қуйды', 'Қар тазалады', 'Футбол ойнады'],
          correctIndex: 0,
          explanation: 'Ҳасан бәҳәр таңында ҳәўлидеги гүллерге суў қуйды.',
        },
        {
          id: 2,
          question: 'Гүл үстине қандай мийнеткеш жәнлик қонды?',
          options: ['Алтын қанатлы ҳәрре', 'Қус', 'Гүбелек'],
          correctIndex: 0,
          explanation: 'Гүлден шире жыйнайтуғын алтын қанатлы ҳәрре қонды.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Бәҳәрде таза ҳаўада Ҳасан оянды', emoji: '☀️' },
        { id: 2, order: 2, text: 'Ҳәўлидеги гүллерге суў қуйды', emoji: '🌸' },
        { id: 3, order: 3, text: 'Мийнеткеш ҳәррени бақлады', emoji: '🐝' },
        { id: 4, order: 4, text: 'Анасы пал менен шай демледи', emoji: '🍯' },
      ],
      speakingPrompt: 'Жумсақ «Ҳ» дыбысы менен «ҳаўа», «ҳәўли», «ҳәрре», «бәҳәр» сөзлерин айтып 2 гәп дүзиң.',
      moral: 'Мийнеткешлик ҳәм тәбиятқа ҳүрмет инсанды безейди.',
    },
    {
      id: 'kaa-story-w',
      title: 'Таў етегиндеги таза суў',
      targetSound: 'Ў',
      grade: '2-sinf',
      durationMinutes: 4,
      emojiCover: '🏔️',
      summary: 'Даўлет атасы менен бирге бийик таў етегине саяхатқа шығып, таза булақ суўынан ишеди.',
      text: `Жаздың ашық күни Даўлет атасы менен бийик таў етегине барды. Жол бойында сары қаўынлар ҳәм жасыл аўыл көринип тур еди.

Таў баўырында сылдырап ағып турған таза суў булағы бар еди. Даўлет қолларын жуўып, салқын суўдан қана ишти.

Жанындағы ағашта кишкене қуслар даўыс шығарып сайрады. Олар таза ҳаўада бираз дем алып, таў сүўретин салды.

Үйге қайтып, Даўлет бул әжайып саяхатты досларына мақтаныш пенен айтып берди.`,
      targetWords: ['Даўлет', 'таў', 'қаўын', 'аўыл', 'суў', 'жуўып', 'даўыс', 'ҳаўа'],
      vocabulary: [
        { word: 'Таў', meaning: 'Жер бетинен бийик көтерилген тәбийғый төбелик', soundHighlight: 'Ақырында Ў' },
        { word: 'Суў', meaning: 'Тиришилик ушын ең зәрүр таза суйықлық', soundHighlight: 'Ақырында Ў' },
        { word: 'Аўыл', meaning: 'Таза ҳаўалы ҳәм миймандос елди мекен', soundHighlight: 'Ортасында Ў' },
      ],
      questions: [
        {
          id: 1,
          question: 'Даўлет атасы менен қай жерге саяхатқа барды?',
          options: ['Бийик таў етегине', 'Қала базарына', 'Кинотеатрға'],
          correctIndex: 0,
          explanation: 'Даўлет атасы менен бийик таў етегине саяхатқа барды.',
        },
        {
          id: 2,
          question: 'Таў баўырында олар нени тапты?',
          options: ['Таза булақ суўын', 'Қайықты', 'Поездды'],
          correctIndex: 0,
          explanation: 'Таў баўырында сылдырап ағып турған таза суў булағы бар еди.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Даўлет атасы менен таўға жол алды', emoji: '🏔️' },
        { id: 2, order: 2, text: 'Салқын булақ суўынан ишти', emoji: '💧' },
        { id: 3, order: 3, text: 'Таза ҳаўада таў сүўретин салды', emoji: '🎨' },
        { id: 4, order: 4, text: 'Саяхатты досларына айтып берди', emoji: '😊' },
      ],
      speakingPrompt: 'Еринлерди домалақлап «таў», «суў», «аўыл», «қаўын» сөзлерин анық айтып гүрриңди қайталаң.',
      moral: 'Туўған жердиң таўы мен суўын қәдирлеў — ўатансүйгишлик.',
    },
    {
      id: 'kaa-story-q',
      title: 'Қуўаныш, қайық ҳәм алтын балық',
      targetSound: 'Қ',
      grade: '3-sinf',
      durationMinutes: 4,
      emojiCover: '🚣',
      summary: 'Қуўаныш көл бойында ақ қайық сүўретин қызыл қәлем менен салады ҳәм аққуўларды көреди.',
      text: `Қуяшлы жаз күни Қуўаныш көл жағасына барып, дәптери менен реңли қәлемлерин ашты.

Тынық көлде ақ қайық әсте жүзип баратыр еди. Жанында еки гөззал аққуў ҳәм кишкене балықлар көринди.

Қуўаныш қызыл ҳәм көк қәлем менен қайықты, қуяшты ҳәм ушып баратырған қарлығашты салды.

Мектепте муғаллим оның сүўретин мақтап, класс көргизбесине қойды.`,
      targetWords: ['Қуўаныш', 'қуяш', 'қәлем', 'қайық', 'аққуў', 'балық', 'қарлығаш'],
      vocabulary: [
        { word: 'Қайық', meaning: 'Суўда ескек пенен жүзетуғын қурал', soundHighlight: 'Еки Қ дыбысы' },
        { word: 'Аққуў', meaning: 'Көлдиң ең гөззал ақ қусы', soundHighlight: 'Еки Қ дыбысы' },
        { word: 'Қәлем', meaning: 'Сүўрет салыў ҳәм жазыў қуралы', soundHighlight: 'Басында Қ' },
      ],
      questions: [
        {
          id: 1,
          question: 'Қуўаныш көлде нелерди көрди?',
          options: ['Ақ қайық, аққуў ҳәм балықлар', 'Поезд ҳәм машина', 'Айыў ҳәм түлки'],
          correctIndex: 0,
          explanation: 'Көлде ақ қайық, еки аққуў ҳәм кишкене балықлар көринди.',
        },
        {
          id: 2,
          question: 'Муғаллим Қуўаныштың сүўретин қай жерге қойды?',
          options: ['Класс көргизбесине', 'Шкафтың ишине', 'Қорапқа'],
          correctIndex: 0,
          explanation: 'Муғаллим оның сүўретин мақтап, класс көргизбесине қойды.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Қуўаныш көл жағасына келип қәлемлерин ашты', emoji: '✏️' },
        { id: 2, order: 2, text: 'Ақ қайық ҳәм аққуўларды тамашалады', emoji: '🚣' },
        { id: 3, order: 3, text: 'Қайық ҳәм қарлығаш сүўретин салды', emoji: '🎨' },
        { id: 4, order: 4, text: 'Сүўрет класс көргизбесине қойылды', emoji: '🏆' },
      ],
      speakingPrompt: 'Терең «Қ» дыбысын анық шығарып «Қуўаныш», «қәлем», «қайық», «балық» сөзлери менен 2 гәп айтың.',
      moral: 'Талант ҳәм ынта менен исленген жумыс ҳәр дайым баҳаланады.',
    },
    {
      id: 'kaa-story-gh',
      title: 'Бағман ата ҳәм ақ ғазлар',
      targetSound: 'Ғ',
      grade: '4-sinf',
      durationMinutes: 4,
      emojiCover: '🦆',
      summary: 'Бағман ата тоғай жағасындағы бағында ағашлар егеди, балалар болса ақ ғазларға қарайды.',
      text: `Дәрья жағасындағы жасыл тоғай қасында бағман атаның үлкен бағы бар еди.

Бәҳәрде бағман ата жаңа ағаш нәллерин екди, гүллердиң ғумшалары ашыла баслады.

Ақлығы Ғайрат көл жағасында жүзип жүрген ақ ғазларға дән сеўип, оларға ғамхорлық етти.

«Еккен ҳәр бир ағашымыз келешек ушын сая болады», — деди бағман ата мийримли күлип.`,
      targetWords: ['бағман', 'тоғай', 'жаға', 'ағаш', 'ғумша', 'Ғайрат', 'ғазлар', 'ғамхорлық'],
      vocabulary: [
        { word: 'Бағман', meaning: 'Бағ ҳәм мийўели тереклерди өсириўши уста', soundHighlight: 'Ортасында Ғ' },
        { word: 'Ғумша', meaning: 'Енди ашылайын деп турған гүл буртағы', soundHighlight: 'Басында Ғ' },
        { word: 'Тоғай', meaning: 'Ағашлар көп өсетуғын жасыл аймақ', soundHighlight: 'Ортасында Ғ' },
      ],
      questions: [
        {
          id: 1,
          question: 'Бағман ата бәҳәрде не екди?',
          options: ['Жаңа ағаш нәллерин', 'Тек шөп', 'Тас терди'],
          correctIndex: 0,
          explanation: 'Бағман ата бағында жаңа ағаш нәллерин екди.',
        },
        {
          id: 2,
          question: 'Ғайрат кимлерге ғамхорлық етти?',
          options: ['Ақ ғазларға', 'Қасқырларға', 'Арысланларға'],
          correctIndex: 0,
          explanation: 'Ғайрат көл жағасындағы ақ ғазларға дән сеўип қарады.',
        },
      ],
      sequenceItems: [
        { id: 1, order: 1, text: 'Тоғай жағасындағы бағда бәҳәр келди', emoji: '🌳' },
        { id: 2, order: 2, text: 'Бағман ата жаңа ағаш нәллерин екди', emoji: '🌱' },
        { id: 3, order: 3, text: 'Ғайрат ақ ғазларға дән септи', emoji: '🦆' },
        { id: 4, order: 4, text: 'Бағда гүл ғумшалары ашылды', emoji: '🌷' },
      ],
      speakingPrompt: '«Ғ» дыбысын жумсақ ҳәм анық айтып, «бағман», «ағаш», «ғаз», «ғумша» сөзлери менен 2 гәп айтың.',
      moral: 'Терек егиў ҳәм тәбиятқа ғамхорлық етиў — ең саўаплы ис.',
    },
  ],
};

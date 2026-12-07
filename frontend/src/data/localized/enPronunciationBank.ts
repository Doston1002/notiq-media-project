/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CompactSoundBank } from './pronunciationTypes';

/**
 * Full clinical English Speech-Language Pathology (SLP) "Late 8+" curriculum:
 * 12 target sounds across 5 articulatory groups × 8 progressive stages × 3 exercises (288 total).
 *
 * Groups:
 * 1. en-interdental: TH (/θ/ think & /ð/ this)
 * 2. en-rhotic:      R (/ɹ/ bunched/retroflex)
 * 3. en-lateral:     L (/l/ light initial & dark final L)
 * 4. en-sibilants:   S, Z, SH (/ʃ/), ZH (/ʒ/), CH (/tʃ/), J (/dʒ/)
 * 5. en-nasal-lip:   NG (/ŋ/), W (/w/), V (/v/)
 */
export const EN_PRONUNCIATION_BANKS: CompactSoundBank[] = [
  // =========================================================================
  // GROUP 1: INTERDENTAL — TH (/θ/ & /ð/)
  // =========================================================================
  {
    sound: 'TH',
    groupId: 'en-interdental',
    title: 'Sound «TH» (Voiceless /θ/ & Voiced /ð/)',
    color: 'from-rose-500 to-red-600',
    icon: '👍',
    description: 'Gentle tongue-between-teeth airflow for think (/θ/) and this (/ð/)',
    phoneticHint: 'Place the tip of your tongue gently between your front teeth and blow softly — no S, Z, F, or D!',
    levels: {
      1: [
        ['Th-th-th (quiet /θ/)', '🌬️', undefined, 'Quiet snake breeze between the teeth: th-th-th!'],
        ['Th-th-th (voiced /ð/)', '🐝', undefined, 'Turn your voice on gently between the teeth: th-th-th!'],
        ['Ath-oth-uth', '👍', undefined, 'Keep the tongue tip peeking smoothly between teeth!'],
      ],
      2: [
        ['Tha-tho-thu', '🎵', ['Tha', 'tho', 'thu']],
        ['Thee-thi-thay', '🎶', ['Thee', 'thi', 'thay']],
        ['Thoo-the-tha', '✨', ['Thoo', 'the', 'tha']],
      ],
      3: [
        ['Think', '💭', ['Think'], 'I think about happy stories every day.'],
        ['This', '👉', ['This'], 'This bright flower smells so sweet.'],
        ['Thumb', '👍', ['Thumb'], 'Give a big thumb up for great work!'],
      ],
      4: [
        ['Mother', '👩', ['Moth', 'er']],
        ['Father', '👨', ['Fath', 'er']],
        ['Birthday', '🎂', ['Birth', 'day']],
      ],
      5: [
        ['Bath', '🛁', ['Bath']],
        ['Teeth', '😁', ['Teeth']],
        ['Smooth', '🐚', ['Smooth']],
      ],
      6: [
        ['Three thick books', '📚'],
        ['This sunny weather', '☀️'],
        ['Brush both teeth', '😁'],
      ],
      7: [
        ['My mother and father love this weather.', '🌤️'],
        ['Theo thinks about three birthday gifts.', '🎁'],
        ['They found a smooth shell on the path.', '🐚'],
      ],
      8: [
        ['Three thin thinkers think thoughtful thoughts.', '💭'],
        ['This brother and that brother read together.', '📖'],
        ['Thirty-three thousand feathers float in the breeze.', '🍃'],
      ],
    },
  },

  // =========================================================================
  // GROUP 2: ENGLISH RHOTIC — R (/ɹ/)
  // =========================================================================
  {
    sound: 'R',
    groupId: 'en-rhotic',
    title: 'Sound «R» (English /ɹ/)',
    color: 'from-amber-500 to-orange-600',
    icon: '🚀',
    description: 'Bunched or curled-back tongue R without lip rounding (rabbit, not wabbit)',
    phoneticHint: 'Pull the sides of your tongue up toward your back teeth and keep your lips relaxed — do not round them like W!',
    levels: {
      1: [
        ['Err-err-err', '🦁', undefined, 'Friendly puppy growl with relaxed lips: err-err!'],
        ['Rrr-ah', '🚀', undefined, 'Lift the tongue back and release smoothly: rrr-ah!'],
        ['Ar-or-er', '⭐', undefined, 'Hold the steady English R color: ar-or-er!'],
      ],
      2: [
        ['Ra-ro-ru', '🎵', ['Ra', 'ro', 'ru']],
        ['Ree-rye-ray', '🌈', ['Ree', 'rye', 'ray']],
        ['Ar-er-or', '🚗', ['Ar', 'er', 'or']],
      ],
      3: [
        ['Rabbit', '🐰', ['Rab', 'bit'], 'A fluffy white rabbit hops across the grass.'],
        ['Rocket', '🚀', ['Rock', 'et'], 'The red rocket zooms toward the stars.'],
        ['Rainbow', '🌈', ['Rain', 'bow'], 'A bright rainbow shines after the rain.'],
      ],
      4: [
        ['Carrot', '🥕', ['Car', 'rot']],
        ['Parrot', '🦜', ['Par', 'rot']],
        ['Cherry', '🍒', ['Cher', 'ry']],
      ],
      5: [
        ['Car', '🚗', ['Car']],
        ['Star', '⭐', ['Star']],
        ['Bear', '🐻', ['Bear']],
      ],
      6: [
        ['Red racing rocket', '🚀'],
        ['Running fluffy rabbit', '🐰'],
        ['Bright morning star', '⭐'],
      ],
      7: [
        ['Ruby the rabbit eats a crunchy carrot.', '🥕'],
        ['The green parrot rides on a red train.', '🦜'],
        ['A bright rainbow rises over the river.', '🌈'],
      ],
      8: [
        ['Red lorry, yellow lorry, rolling down the road.', '🚚'],
        ['Round and round the rugged rocks the rabbit ran.', '🐰'],
        ['Riley reads really rare rocket stories.', '🚀'],
      ],
    },
  },

  // =========================================================================
  // GROUP 3: LATERAL — LIGHT & DARK L (/l/)
  // =========================================================================
  {
    sound: 'L',
    groupId: 'en-lateral',
    title: 'Sound «L» (Light & Dark /l/)',
    color: 'from-emerald-500 to-green-600',
    icon: '🦁',
    description: 'Clear initial L (lion, lamp) and final dark L (ball, milk, bell)',
    phoneticHint: 'Touch the tip of your tongue cleanly to the ridge behind your top front teeth — hold it clearly even at the end of ball and milk!',
    levels: {
      1: [
        ['Lll-lll', '🔔', undefined, 'Press the tongue tip behind the top teeth and sing: lll!'],
        ['La-la-la', '🎵', undefined, 'Light bouncy tongue taps: la-la-la!'],
        ['All-oll-ull', '⚽', undefined, 'Smooth dark L ending with tongue tip lifted: all-oll-ull!'],
      ],
      2: [
        ['La-lo-lu', '🍋', ['La', 'lo', 'lu']],
        ['Lee-lay-lye', '🍃', ['Lee', 'lay', 'lye']],
        ['Al-el-il-ol', '🔔', ['Al', 'el', 'il', 'ol']],
      ],
      3: [
        ['Lion', '🦁', ['Li', 'on'], 'The friendly lion rests under a tall tree.'],
        ['Lemon', '🍋', ['Lem', 'on'], 'A fresh yellow lemon tastes bright and tangy.'],
        ['Lamp', '💡', ['Lamp'], 'The warm bedside lamp glows softly at night.'],
      ],
      4: [
        ['Yellow', '💛', ['Yel', 'low']],
        ['Balloon', '🎈', ['Bal', 'loon']],
        ['Milk', '🥛', ['Milk']],
      ],
      5: [
        ['Ball', '⚽', ['Ball']],
        ['Bell', '🔔', ['Bell']],
        ['Apple', '🍎', ['Ap', 'ple']],
      ],
      6: [
        ['Little yellow ball', '⚽'],
        ['Cold glass of milk', '🥛'],
        ['Tall golden bell', '🔔'],
      ],
      7: [
        ['Lily drinks cool milk and eats a sweet apple.', '🥛'],
        ['The little lion rolls a bright yellow ball.', '🦁'],
        ['A silver bell rings beside the tall hill.', '🔔'],
      ],
      8: [
        ['Little Lucy likes lovely yellow lemons.', '🍋'],
        ['All tall owls call softly by the cool pool.', '🦉'],
        ['Billy built a big blue ball and rolled it down the hill.', '⚽'],
      ],
    },
  },

  // =========================================================================
  // GROUP 4: SIBILANTS & AFFRICATES — S, Z, SH, ZH, CH, J
  // =========================================================================
  {
    sound: 'S',
    groupId: 'en-sibilants',
    title: 'Sound «S» (Crisp Sibilant /s/)',
    color: 'from-sky-500 to-blue-600',
    icon: '☀️',
    description: 'Clean alveolar S stream kept behind the teeth (no interdental lisp)',
    phoneticHint: 'Keep your tongue tip tucked right behind your closed front teeth, smile gently, and let a thin cool air stream hiss: s-s-s!',
    levels: {
      1: [
        ['S-s-s', '🐍', undefined, 'Keep your tongue behind the teeth like a quiet breeze: s-s-s!'],
        ['As-os-us', '⭐', undefined, 'Finish cleanly with teeth close together: as-os-us!'],
        ['S-s-sa', '☀️', undefined, 'Crisp and clear start: s-s-sa!'],
      ],
      2: [
        ['Sa-so-su', '☀️', ['Sa', 'so', 'su']],
        ['See-say-sigh', '🌊', ['See', 'say', 'sigh']],
        ['As-es-is', '🚌', ['As', 'es', 'is']],
      ],
      3: [
        ['Sun', '☀️', ['Sun'], 'The warm golden sun wakes up the garden.'],
        ['Star', '⭐', ['Star'], 'A bright silver star twinkles in the sky.'],
        ['Sock', '🧦', ['Sock'], 'Sam found his matching striped sock.'],
      ],
      4: [
        ['Pencil', '✏️', ['Pen', 'cil']],
        ['Basket', '🧺', ['Bas', 'ket']],
        ['Castle', '🏰', ['Cas', 'tle']],
      ],
      5: [
        ['Bus', '🚌', ['Bus']],
        ['Glass', '🥛', ['Glass']],
        ['Grass', '🌿', ['Grass']],
      ],
      6: [
        ['Sunny summer sky', '☀️'],
        ['Seven silver stars', '⭐'],
        ['Soft green grass', '🌿'],
      ],
      7: [
        ['Sam sees seven stars shining over the sea.', '⭐'],
        ['The yellow school bus stops beside the grass.', '🚌'],
        ['Sara packs sweet snacks inside her basket.', '🧺'],
      ],
      8: [
        ['Six sleek swans swam swiftly southwards.', '🦢'],
        ['Sammy sells sweet strawberries on sunny Sundays.', '🍓'],
        ['Seven silly seals spin shiny silver saucers.', '⭐'],
      ],
    },
  },
  {
    sound: 'Z',
    groupId: 'en-sibilants',
    title: 'Sound «Z» (Voiced Sibilant /z/)',
    color: 'from-cyan-500 to-teal-600',
    icon: '🦓',
    description: 'Voiced buzzing Z kept neatly behind closed teeth',
    phoneticHint: 'Use the exact same behind-the-teeth tongue spot as S, then switch on your buzzing bee voice: z-z-z!',
    levels: {
      1: [
        ['Z-z-z', '🐝', undefined, 'Buzz like a busy garden bee with tongue behind teeth: z-z-z!'],
        ['Za-z-z', '🦓', undefined, 'Keep the buzz steady and smooth: za-z-z!'],
        ['Az-oz-uz', '⚡', undefined, 'Feel the gentle vibration on your throat: az-oz-uz!'],
      ],
      2: [
        ['Za-zo-zu', '🦓', ['Za', 'zo', 'zu']],
        ['Zee-zay-zigh', '🐝', ['Zee', 'zay', 'zigh']],
        ['Az-ez-iz', '🧩', ['Az', 'ez', 'iz']],
      ],
      3: [
        ['Zebra', '🦓', ['Ze', 'bra'], 'The striped zebra trots happily at the zoo.'],
        ['Zoo', '🦁', ['Zoo'], 'We saw pandas and giraffes at the city zoo.'],
        ['Zero', '0️⃣', ['Ze', 'ro'], 'Count down from five to zero before lift-off!'],
      ],
      4: [
        ['Puzzle', '🧩', ['Puz', 'zle']],
        ['Lizard', '🦎', ['Liz', 'ard']],
        ['Music', '🎵', ['Mu', 'sic']],
      ],
      5: [
        ['Buzz', '🐝', ['Buzz']],
        ['Nose', '👃', ['Nose']],
        ['Prize', '🏆', ['Prize']],
      ],
      6: [
        ['Busy buzzing bee', '🐝'],
        ['Zebra at the zoo', '🦓'],
        ['Cozy puzzle prize', '🧩'],
      ],
      7: [
        ['Zoe solves a colorful zebra puzzle at home.', '🧩'],
        ['A little green lizard rests near the daisy.', '🦎'],
        ['Busy bees buzz around the fragrant roses.', '🌹'],
      ],
      8: [
        ['Zany zebras zig and zag across the sunny zoo.', '🦓'],
        ['Fuzzy wuzzy bees buzz softly near cozy daisies.', '🐝'],
        ['Zack plays jazzy music and wins a shiny prize.', '🏆'],
      ],
    },
  },
  {
    sound: 'SH',
    groupId: 'en-sibilants',
    title: 'Sound «SH» (Hushing /ʃ/)',
    color: 'from-blue-500 to-indigo-600',
    icon: '🚢',
    description: 'Rounded-lip, smooth hushing airflow /ʃ/ (ship, shell, fish)',
    phoneticHint: 'Round your lips gently forward, lift the middle of your tongue slightly, and blow a soft quiet ocean hush: sh-sh-sh!',
    levels: {
      1: [
        ['Sh-sh-sh', '🤫', undefined, 'Gentle ocean wave whisper with rounded lips: sh-sh-sh!'],
        ['Ash-osh-ush', '🐚', undefined, 'Smooth quiet hush at the end: ash-osh-ush!'],
        ['Sh-sh-sha', '🚢', undefined, 'Soft and steady air stream: sh-sh-sha!'],
      ],
      2: [
        ['Sha-sho-shu', '🐚', ['Sha', 'sho', 'shu']],
        ['Shee-shay-shy', '🚢', ['Shee', 'shay', 'shy']],
        ['Ash-esh-ish', '🐟', ['Ash', 'esh', 'ish']],
      ],
      3: [
        ['Ship', '🚢', ['Ship'], 'A bright white ship sails across the blue bay.'],
        ['Shell', '🐚', ['Shell'], 'We picked up a shiny seashell on the shore.'],
        ['Shoe', '👟', ['Shoe'], 'Put on your favorite running shoe to play.'],
      ],
      4: [
        ['Sunshine', '☀️', ['Sun', 'shine']],
        ['Mushroom', '🍄', ['Mush', 'room']],
        ['Ocean', '🌊', ['O', 'cean']],
      ],
      5: [
        ['Fish', '🐟', ['Fish']],
        ['Brush', '🖌️', ['Brush']],
        ['Wish', '⭐', ['Wish']],
      ],
      6: [
        ['Shiny sea shell', '🐚'],
        ['Fresh splashy fish', '🐟'],
        ['Warm morning sunshine', '☀️'],
      ],
      7: [
        ['A shiny orange fish swims near the ship.', '🐟'],
        ['Sasha paints a mushroom with a soft brush.', '🖌️'],
        ['She makes a happy wish under the sunshine.', '☀️'],
      ],
      8: [
        ['She sells shiny seashells by the seashore.', '🐚'],
        ['Short ships splash swiftly past the shallow shoal.', '🚢'],
        ['Fresh fish flash in the shimmering ocean sunshine.', '🐟'],
      ],
    },
  },
  {
    sound: 'ZH',
    groupId: 'en-sibilants',
    title: 'Sound «ZH» (Voiced Hushing /ʒ/)',
    color: 'from-indigo-500 to-violet-600',
    icon: '💎',
    description: 'Smooth voiced /ʒ/ sound in measure, treasure, vision, and beige',
    phoneticHint: 'Make the exact rounded-lip SH shape, then turn on your smooth humming voice — like the middle of treasure and measure!',
    levels: {
      1: [
        ['Zh-zh-zh', '💎', undefined, 'Round your lips like SH and hum smoothly: zh-zh-zh!'],
        ['Azh-ezh-uzh', '📏', undefined, 'Keep the voiced hush smooth and continuous: azh-ezh-uzh!'],
        ['Zha-zhe-zho', '📺', undefined, 'Gentle steady vibration without stopping the air!'],
      ],
      2: [
        ['Zha-zho-zhu', '💎', ['Zha', 'zho', 'zhu']],
        ['Zhee-zhay-zhe', '📏', ['Zhee', 'zhay', 'zhe']],
        ['Azh-ozh-izh', '🎨', ['Azh', 'ozh', 'izh']],
      ],
      3: [
        ['Genre', '📚', ['Gen', 're'], 'Adventure is my favorite book genre.'],
        ['Gigi', '👧', ['Gi', 'gi'], 'Gigi loves painting colorful picture maps.'],
        ['Jacques', '👦', ['Jacques'], 'Jacques found a bright map of the island.'],
      ],
      4: [
        ['Treasure', '💎', ['Trea', 'sure']],
        ['Measure', '📏', ['Mea', 'sure']],
        ['Television', '📺', ['Tel', 'e', 'vi', 'sion']],
      ],
      5: [
        ['Beige', '🎨', ['Beige']],
        ['Garage', '🏠', ['Ga', 'rage']],
        ['Collage', '🖼️', ['Col', 'lage']],
      ],
      6: [
        ['Golden treasure chest', '💎'],
        ['Careful ruler measure', '📏'],
        ['Bright paper collage', '🖼️'],
      ],
      7: [
        ['We measure the golden treasure box with pleasure.', '💎'],
        ['A bright collage hangs near the beige garage.', '🖼️'],
        ['She watched a nature show on television.', '📺'],
      ],
      8: [
        ['It is a pure pleasure to measure unusual treasure.', '💎'],
        ['Gigi made a beige collage on her usual leisure day.', '🖼️'],
        ['Clear vision helps us treasure every joyful occasion.', '✨'],
      ],
    },
  },
  {
    sound: 'CH',
    groupId: 'en-sibilants',
    title: 'Sound «CH» (Voiceless Affricate /tʃ/)',
    color: 'from-violet-500 to-purple-600',
    icon: '🚂',
    description: 'Crisp voiceless puff /tʃ/ (chair, cherry, teacher, peach)',
    phoneticHint: 'Tap the tongue tip right behind your top teeth, round your lips, and burst out a quick train puff: ch-ch-ch!',
    levels: {
      1: [
        ['Ch-ch-ch', '🚂', undefined, 'Little train puffing along the track: choo-choo-choo!'],
        ['Ach-och-uch', '🍑', undefined, 'Quick crisp ending puff: ach-och-uch!'],
        ['Ch-ch-cha', '🍒', undefined, 'Bounce the sound cleanly without voice: ch-ch-cha!'],
      ],
      2: [
        ['Cha-cho-chu', '🚂', ['Cha', 'cho', 'chu']],
        ['Chee-chay-chy', '🧀', ['Chee', 'chay', 'chy']],
        ['Ach-ech-ich', '🍑', ['Ach', 'ech', 'ich']],
      ],
      3: [
        ['Chair', '🪑', ['Chair'], 'Charlie sits on the cozy wooden chair.'],
        ['Cheese', '🧀', ['Cheese'], 'The little mouse nibbles a slice of cheese.'],
        ['Cherry', '🍒', ['Cher', 'ry'], 'A sweet red cherry sits on top of the cake.'],
      ],
      4: [
        ['Teacher', '👩‍🏫', ['Teach', 'er']],
        ['Kitchen', '🍳', ['Kitch', 'en']],
        ['Picture', '🖼️', ['Pic', 'ture']],
      ],
      5: [
        ['Peach', '🍑', ['Peach']],
        ['Watch', '⌚', ['Watch']],
        ['Beach', '🏖️', ['Beach']],
      ],
      6: [
        ['Cheerful wooden chair', '🪑'],
        ['Sweet juicy peach', '🍑'],
        ['Sunny sandy beach', '🏖️'],
      ],
      7: [
        ['Our teacher checks a cheerful picture book.', '👩‍🏫'],
        ['Charlie eats cheese and cherries in the kitchen.', '🍒'],
        ['Children catch a beach ball near the bench.', '🏖️'],
      ],
      8: [
        ['Cheerful chickens chirp near the cherry orchard.', '🐥'],
        ['Charlie chose a crunchy peach for his lunch box.', '🍑'],
        ['Check the shiny watch before catching the coach.', '⌚'],
      ],
    },
  },
  {
    sound: 'J',
    groupId: 'en-sibilants',
    title: 'Sound «J» (Voiced Affricate /dʒ/)',
    color: 'from-fuchsia-500 to-pink-600',
    icon: '🦒',
    description: 'Voiced bounce /dʒ/ (jump, giraffe, orange, bridge)',
    phoneticHint: 'Start in the exact same spot as CH, then switch on your voice for a bouncy voiced pop: j-j-j!',
    levels: {
      1: [
        ['J-j-j', '🦘', undefined, 'Bouncy voiced spring jump: j-j-j!'],
        ['Ja-j-j', '🍓', undefined, 'Turn your voice on right from the start: ja-j-j!'],
        ['Aj-oj-uj', '🌉', undefined, 'Clean voiced pop at the end: aj-oj-uj!'],
      ],
      2: [
        ['Ja-jo-ju', '🦒', ['Ja', 'jo', 'ju']],
        ['Jee-jay-jy', '🍊', ['Jee', 'jay', 'jy']],
        ['Aj-ej-ij', '🌉', ['Aj', 'ej', 'ij']],
      ],
      3: [
        ['Jump', '🦘', ['Jump'], 'Jack can jump high over the garden rope.'],
        ['Giraffe', '🦒', ['Gi', 'raffe'], 'The gentle giraffe eats leaves from tall trees.'],
        ['Juice', '🧃', ['Juice'], 'Fresh orange juice tastes cool and sweet.'],
      ],
      4: [
        ['Magic', '✨', ['Mag', 'ic']],
        ['Pajamas', '🌙', ['Pa', 'ja', 'mas']],
        ['Vegetable', '🥕', ['Veg', 'e', 'ta', 'ble']],
      ],
      5: [
        ['Orange', '🍊', ['Or', 'ange']],
        ['Bridge', '🌉', ['Bridge']],
        ['Badge', '🏅', ['Badge']],
      ],
      6: [
        ['Gentle tall giraffe', '🦒'],
        ['Sweet orange juice', '🍊'],
        ['Large stone bridge', '🌉'],
      ],
      7: [
        ['Jenny drinks orange juice after a joyful jump.', '🍊'],
        ['The gentle giraffe jogs past the large bridge.', '🦒'],
        ['Jack earned a golden magic star badge.', '🏅'],
      ],
      8: [
        ['Jolly giraffes jump joyfully over giant hedges.', '🦒'],
        ['Jack and Jill enjoy juicy jam jars in June.', '🍓'],
        ['Gentle joggers cross the huge bridge with joy.', '🌉'],
      ],
    },
  },

  // =========================================================================
  // GROUP 5: NASAL & LIP — NG (/ŋ/), W (/w/), V (/v/)
  // =========================================================================
  {
    sound: 'NG',
    groupId: 'en-nasal-lip',
    title: 'Sound «NG» (Velar Nasal /ŋ/)',
    color: 'from-purple-500 to-violet-600',
    icon: '🔔',
    description: 'Smooth back-of-tongue nasal ring /ŋ/ (sing, ring, morning)',
    phoneticHint: 'Keep your tongue tip down, lift the back of your tongue to the soft palate, and hum gently through your nose: ng-ng-ng!',
    levels: {
      1: [
        ['Ng-ng-ng', '🔔', undefined, 'Hum like a ringing golden bell through your nose: ng-ng-ng!'],
        ['Ang-ong-ung', '🎵', undefined, 'Keep the tongue tip relaxed down: ang-ong-ung!'],
        ['Ing-ing-ing', '💍', undefined, 'Smooth gentle ring without a hard G pop!'],
      ],
      2: [
        ['Ing-ang-ong', '🔔', ['Ing', 'ang', 'ong']],
        ['Ung-eng-ing', '🎵', ['Ung', 'eng', 'ing']],
        ['Sing-ring-wing', '🐦', ['Sing', 'ring', 'wing']],
      ],
      3: [
        ['Sing', '🎤', ['Sing'], 'Birds sing cheerful songs every sunny morning.'],
        ['Ring', '💍', ['Ring'], 'Hear the silver school bell ring clearly.'],
        ['King', '👑', ['King'], 'The kind king built a garden for everyone.'],
      ],
      4: [
        ['Morning', '🌅', ['Morn', 'ing']],
        ['Finger', '☝️', ['Fin', 'ger']],
        ['Kangaroo', '🦘', ['Kan', 'ga', 'roo']],
      ],
      5: [
        ['Wing', '🐦', ['Wing']],
        ['Song', '🎵', ['Song']],
        ['Swing', '🎠', ['Swing']],
      ],
      6: [
        ['Singing morning song', '🎤'],
        ['Ringing golden bell', '🔔'],
        ['Swinging strong wing', '🐦'],
      ],
      7: [
        ['The young king sings a happy morning song.', '👑'],
        ['Birds are flying with strong shiny wings.', '🐦'],
        ['Kids love swinging and painting in spring.', '🎨'],
      ],
      8: [
        ['Singing spring birds bring ringing morning songs.', '🐦'],
        ['Strong young kings hang shiny rings on long strings.', '👑'],
        ['Swinging and singing makes every morning exciting.', '🎵'],
      ],
    },
  },
  {
    sound: 'W',
    groupId: 'en-nasal-lip',
    title: 'Sound «W» (Rounded Lip Glide /w/)',
    color: 'from-teal-500 to-cyan-600',
    icon: '🌊',
    description: 'Smooth rounded-lip W (/w/) clearly distinct from tooth-lip V',
    phoneticHint: 'Round both lips forward into a tiny kiss circle — no teeth touching your bottom lip — then glide open: w-w-wa!',
    levels: {
      1: [
        ['Oo-wah', '🌊', undefined, 'Round both lips into a small circle and open smoothly: oo-wah!'],
        ['W-w-w', '💨', undefined, 'Soft wind blowing with rounded lips: w-w-w!'],
        ['Wah-woh-woo', '🐳', undefined, 'Keep your teeth away from your lower lip!'],
      ],
      2: [
        ['Wa-wo-wu', '🌊', ['Wa', 'wo', 'wu']],
        ['Wee-way-why', '🐳', ['Wee', 'way', 'why']],
        ['Awa-owo-iwi', '🥝', ['Awa', 'owo', 'iwi']],
      ],
      3: [
        ['Water', '💧', ['Wa', 'ter'], 'Cool clear water sparkles in the glass.'],
        ['Whale', '🐳', ['Whale'], 'A friendly blue whale swims in the deep wave.'],
        ['Window', '🏠', ['Win', 'dow'], 'Warm sunlight shines through the open window.'],
      ],
      4: [
        ['Kiwi', '🥝', ['Ki', 'wi']],
        ['Flower', '🌸', ['Flow', 'er']],
        ['Sandwich', '🥪', ['Sand', 'wich']],
      ],
      5: [
        ['Cow', '🐄', ['Cow']],
        ['Snow', '❄️', ['Snow']],
        ['Bow', '🎀', ['Bow']],
      ],
      6: [
        ['Warm ocean wave', '🌊'],
        ['White winter window', '🏠'],
        ['Wonderful sweet kiwi', '🥝'],
      ],
      7: [
        ['Wendy watches white snow fall outside the window.', '❄️'],
        ['A blue whale glides through the warm water.', '🐳'],
        ['William shares a fresh sandwich and a kiwi.', '🥪'],
      ],
      8: [
        ['Warm winds whisper wildly over the wide water.', '🌊'],
        ['Willy the whale waves warmly every Wednesday.', '🐳'],
        ['White winter snowflakes whirl past the wooden window.', '❄️'],
      ],
    },
  },
  {
    sound: 'V',
    groupId: 'en-nasal-lip',
    title: 'Sound «V» (Voiced Labiodental /v/)',
    color: 'from-pink-500 to-rose-600',
    icon: '🎻',
    description: 'Top teeth gently on lower lip with voice (/v/), distinct from W',
    phoneticHint: 'Rest your top front teeth lightly on your bottom lip and switch on your buzzing voice: v-v-v — do not round both lips like W!',
    levels: {
      1: [
        ['V-v-v', '🎻', undefined, 'Top teeth gently on the bottom lip with a smooth buzz: v-v-v!'],
        ['Va-v-v', '🚐', undefined, 'Keep the gentle lip-tooth buzz steady: va-v-v!'],
        ['Av-ov-uv', '🧤', undefined, 'Feel the tickle on your bottom lip: av-ov-uv!'],
      ],
      2: [
        ['Va-vo-vu', '🎻', ['Va', 'vo', 'vu']],
        ['Vee-vay-vye', '🚐', ['Vee', 'vay', 'vye']],
        ['Av-ev-iv', '🧤', ['Av', 'ev', 'iv']],
      ],
      3: [
        ['Violin', '🎻', ['Vi', 'o', 'lin'], 'Vera plays a lovely melody on her violin.'],
        ['Van', '🚐', ['Van'], 'The bright blue van drives across the valley.'],
        ['Vest', '🦺', ['Vest'], 'Victor wears a bright safety vest on his bike.'],
      ],
      4: [
        ['Seven', '7️⃣', ['Sev', 'en']],
        ['River', '🏞️', ['Riv', 'er']],
        ['Clover', '🍀', ['Clo', 'ver']],
      ],
      5: [
        ['Five', '5️⃣', ['Five']],
        ['Glove', '🧤', ['Glove']],
        ['Wave', '🌊', ['Wave']],
      ],
      6: [
        ['Velvet violin case', '🎻'],
        ['Seven silver vans', '🚐'],
        ['Five warm gloves', '🧤'],
      ],
      7: [
        ['Vera plays five vivid songs on her violin.', '🎻'],
        ['Seven purple vans travel beside the calm river.', '🚐'],
        ['Victor waves a warm glove from the green valley.', '🧤'],
      ],
      8: [
        ['Very vivid violets bloom above the sunny valley.', '🌸'],
        ['Five brave doves dive over the silver river.', '🕊️'],
        ['Vera and Victor visit seven villages in a velvet van.', '🚐'],
      ],
    },
  },
];

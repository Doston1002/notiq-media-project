import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Minus,
  Play,
  Plus,
  Square,
  Volume2,
  Wind,
} from 'lucide-react-native';
import { MobileTabKey, StudentActivityType } from '../types';
import { mobileAudioService } from '../services/audioService';
import { useMobileLang } from '../i18n';

interface InteractiveLabsScreenProps {
  mode: 'artikulyatsiya' | 'tez_aytish' | 'kutubxona';
  onNavigate: (tab: MobileTabKey) => void;
  onRecordActivity: (payload: {
    type: StudentActivityType;
    moduleKey: string;
    title: string;
    detail: string;
    isSuccess: boolean;
    starsEarned: number;
    targetSound?: string;
  }) => void;
}

const ARTICULATION_STEPS = [
  {
    id: 'smile',
    emoji: '😁',
    title: 'Tabassum mashqi',
    desc: 'Lablarni keng tabassum qilib 5 soniya ushlab turing, keyin bo‘shashtiring.',
    sound: 'S',
  },
  {
    id: 'tube',
    emoji: '😗',
    title: 'Naycha mashqi',
    desc: 'Lablarni oldinga cho‘zib naycha shaklini yasang va ohista havo puflang.',
    sound: 'SH',
  },
  {
    id: 'swing',
    emoji: '👅',
    title: 'Arg‘imchoq',
    desc: 'Til uchini yuqori tishlarga, so‘ngra pastki tishlarga navbatma-navbat tekkizing.',
    sound: 'L',
  },
  {
    id: 'horse',
    emoji: '🐴',
    title: 'Otcha chopishi',
    desc: 'Tilni tanglayga yopishtirib "tsok-tsok" deb ovoz chiqaring — R tovushini tayyorlaydi!',
    sound: 'R',
  },
];

const TONGUE_TWISTERS = [
  {
    id: 'tw1',
    sound: 'R',
    text: 'Oq choynakka oq qopqoq, ko‘k choynakka ko‘k qopqoq.',
    level: 'Oson',
  },
  {
    id: 'tw2',
    sound: 'SH',
    text: 'Shamol shuvillar, shoxlar shivirlar, shirin shaftoli pishar.',
    level: 'O‘rta',
  },
  {
    id: 'tw3',
    sound: 'R',
    text: 'Qishda qishloqda qalin qor yog‘di, bolalar qorbo‘ron o‘ynadi.',
    level: 'O‘rta',
  },
  {
    id: 'tw4',
    sound: 'L',
    text: 'Lola lolazorda lola terdi, lolalar judayam chiroyli edi.',
    level: 'Oson',
  },
];

const LIBRARY_CARDS = [
  {
    id: 'lib1',
    category: 'Tovushlar',
    emoji: '🚀',
    title: 'R tovushini uy sharoitida qo‘yish',
    body: 'Har kuni 5 daqiqa otcha mashqi va til uchini yuqori tanglayda titratish mashqini o‘yin shaklida bajaring.',
  },
  {
    id: 'lib2',
    category: 'Nafas',
    emoji: '🎈',
    title: 'Nutqiy nafas nima uchun muhim?',
    body: 'To‘g‘ri chuqur nafas olish va sekin chiqarish bolaga uzun gaplarni tutilmasdan ravon aytishga yordam beradi.',
  },
  {
    id: 'lib3',
    category: 'Ota-onalar',
    emoji: '💛',
    title: 'Bolani rag‘batlantirish qoidalari',
    body: 'Xatoni darhol keskin tuzatmang — to‘g‘ri shaklni mehr bilan qaytarib bering va har bir urinishni maqtang.',
  },
  {
    id: 'lib4',
    category: 'Ritm',
    emoji: '🥁',
    title: 'Tez aytish va metronom foydasi',
    body: 'Bo‘g‘inlarni metronom zarbiga mos aytish diksiyani tiniqlashtiradi va shoshilib gapirishni kamaytiradi.',
  },
];

export const InteractiveLabsScreen: React.FC<InteractiveLabsScreenProps> = ({
  mode,
  onNavigate,
  onRecordActivity,
}) => {
  const { lang, dict } = useMobileLang();

  // Articulation & Breath state
  const [stepIdx, setStepIdx] = useState(0);
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Nafas oling' | 'Ushlab turing' | 'Sekin puflang'>(
    'Nafas oling'
  );
  const [breathCycles, setBreathCycles] = useState(0);
  const balloonScale = useRef(new Animated.Value(0.85)).current;

  // Metronome & Tongue Twisters state
  const [bpm, setBpm] = useState(80);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [completedTwisters, setCompletedTwisters] = useState<string[]>([]);

  // Library state
  const [selectedCategory, setSelectedCategory] = useState<string>('Barchasi');

  // Breath animation cycle
  useEffect(() => {
    if (!breathRunning) {
      balloonScale.setValue(0.85);
      return;
    }
    let active = true;
    const runCycle = () => {
      if (!active) return;
      setBreathPhase('Nafas oling');
      Animated.timing(balloonScale, {
        toValue: 1.32,
        duration: 3000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || !active) return;
        setBreathPhase('Ushlab turing');
        setTimeout(() => {
          if (!active) return;
          setBreathPhase('Sekin puflang');
          Animated.timing(balloonScale, {
            toValue: 0.85,
            duration: 3500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start(({ finished: f2 }) => {
            if (!f2 || !active) return;
            setBreathCycles((c) => {
              const next = c + 1;
              if (next === 3) {
                onRecordActivity({
                  type: 'warmup',
                  moduleKey: 'artikulyatsiya',
                  title: 'Nafas gimnastikasi (3 sikl)',
                  detail: 'Sharcha nafas o‘yini muvaffaqiyatli bajarildi',
                  isSuccess: true,
                  starsEarned: 3,
                });
              }
              return next;
            });
            runCycle();
          });
        }, 1500);
      });
    };
    runCycle();
    return () => {
      active = false;
      balloonScale.stopAnimation();
    };
  }, [breathRunning, balloonScale, onRecordActivity]);

  // Metronome interval
  useEffect(() => {
    if (!metronomeOn) return;
    const intervalMs = Math.round(60000 / bpm);
    const id = setInterval(() => {
      setBeatIndex((b) => (b + 1) % 4);
    }, intervalMs);
    return () => clearInterval(id);
  }, [metronomeOn, bpm]);

  // ===== 1. ARTICULATION & BREATH =====
  if (mode === 'artikulyatsiya') {
    const step = ARTICULATION_STEPS[stepIdx];
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#FFFDF7' }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={() => onNavigate('home')}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
          >
            <ArrowLeft size={18} color="#334155" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-lg font-extrabold text-slate-900">
              {dict.modules.artikulyatsiya}
            </Text>
            <Text className="text-xs text-slate-500">Til-lab gimnastikasi va nafas o‘yini</Text>
          </View>
        </View>

        {/* Guided Warm-up Card */}
        <View className="bg-white border border-amber-200 rounded-3xl p-5 gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-extrabold text-amber-700">
              MASHQ {stepIdx + 1} / {ARTICULATION_STEPS.length}
            </Text>
            <Pressable
              onPress={() => mobileAudioService.speak(`${step.title}. ${step.desc}`, lang)}
              className="h-9 px-3 rounded-xl bg-indigo-50 border border-indigo-200 flex-row items-center gap-1.5"
            >
              <Volume2 size={14} color="#4f46e5" />
              <Text className="text-xs font-extrabold text-indigo-700">Tinglash</Text>
            </Pressable>
          </View>

          <View className="items-center py-2">
            <Text className="text-6xl mb-2">{step.emoji}</Text>
            <Text className="text-lg font-extrabold text-slate-900">{step.title}</Text>
            <Text className="text-xs text-slate-600 text-center mt-1 leading-5">
              {step.desc}
            </Text>
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={() =>
                setStepIdx((i) => (i === 0 ? ARTICULATION_STEPS.length - 1 : i - 1))
              }
              className="flex-1 h-11 rounded-2xl bg-slate-100 items-center justify-center"
            >
              <Text className="text-xs font-extrabold text-slate-700">Oldingi</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onRecordActivity({
                  type: 'warmup',
                  moduleKey: 'artikulyatsiya',
                  title: step.title,
                  detail: 'Artikulyatsiya mashqi bajarildi',
                  isSuccess: true,
                  starsEarned: 2,
                  targetSound: step.sound,
                });
                setStepIdx((i) => (i + 1) % ARTICULATION_STEPS.length);
              }}
              className="flex-1 h-11 rounded-2xl bg-emerald-600 items-center justify-center"
            >
              <Text className="text-xs font-extrabold text-white">Bajardim (+2 ⭐)</Text>
            </Pressable>
          </View>
        </View>

        {/* Interactive Breath Balloon Game */}
        <View className="bg-sky-50 border border-sky-200 rounded-3xl p-5 items-center gap-3">
          <View className="flex-row items-center gap-2">
            <Wind size={18} color="#0284c7" />
            <Text className="text-base font-extrabold text-sky-900">
              Sharcha nafas o‘yini
            </Text>
          </View>

          <View className="h-36 items-center justify-center">
            <Animated.View
              style={{
                width: 92,
                height: 92,
                borderRadius: 46,
                backgroundColor: '#38bdf8',
                alignItems: 'center',
                justifyContent: 'center',
                transform: [{ scale: balloonScale }],
              }}
            >
              <Text className="text-3xl">🎈</Text>
            </Animated.View>
          </View>

          <Text className="text-base font-extrabold text-sky-900">
            {breathRunning ? breathPhase : 'Tayyor bo‘lsangiz boshlang'}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-xs font-bold text-sky-700"
          >
            Bajarilgan sikllar: {breathCycles} (3 ta = +3 ⭐)
          </Text>

          <Pressable
            onPress={() => setBreathRunning((v) => !v)}
            className={`w-full h-12 rounded-2xl flex-row items-center justify-center gap-2 ${
              breathRunning ? 'bg-rose-600' : 'bg-sky-600'
            }`}
          >
            {breathRunning ? (
              <>
                <Square size={15} color="#ffffff" />
                <Text className="text-sm font-extrabold text-white">To‘xtatish</Text>
              </>
            ) : (
              <>
                <Play size={15} color="#ffffff" />
                <Text className="text-sm font-extrabold text-white">Nafas o‘yinini boshlash</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  // ===== 2. TONGUE TWISTERS & RHYTHMIC METRONOME =====
  if (mode === 'tez_aytish') {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#FFFDF7' }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={() => {
              setMetronomeOn(false);
              onNavigate('home');
            }}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
          >
            <ArrowLeft size={18} color="#334155" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-lg font-extrabold text-slate-900">
              {dict.modules.tezAytish}
            </Text>
            <Text className="text-xs text-slate-500">Ritmik metronom va tez aytishlar</Text>
          </View>
        </View>

        {/* Visual Metronome */}
        <View className="bg-white border border-indigo-200 rounded-3xl p-4 gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-slate-900">Ritmik Metronom</Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-sm font-extrabold text-indigo-700"
            >
              {bpm} BPM
            </Text>
          </View>

          <View className="flex-row justify-center gap-3 py-2">
            {[0, 1, 2, 3].map((idx) => {
              const active = metronomeOn && beatIndex === idx;
              return (
                <View
                  key={idx}
                  className={`w-12 h-12 rounded-2xl items-center justify-center border ${
                    active
                      ? 'bg-indigo-600 border-indigo-600'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className={`text-base font-extrabold ${
                      active ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </Text>
                </View>
              );
            })}
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => setBpm((v) => Math.max(60, v - 10))}
              className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
            >
              <Minus size={18} color="#334155" />
            </Pressable>
            <Pressable
              onPress={() => setMetronomeOn((v) => !v)}
              className={`flex-1 h-11 rounded-xl flex-row items-center justify-center gap-2 ${
                metronomeOn ? 'bg-rose-600' : 'bg-indigo-600'
              }`}
            >
              {metronomeOn ? (
                <>
                  <Square size={15} color="#ffffff" />
                  <Text className="text-xs font-extrabold text-white">To‘xtatish</Text>
                </>
              ) : (
                <>
                  <Play size={15} color="#ffffff" />
                  <Text className="text-xs font-extrabold text-white">Ritmni yoqish</Text>
                </>
              )}
            </Pressable>
            <Pressable
              onPress={() => setBpm((v) => Math.min(140, v + 10))}
              className="w-11 h-11 rounded-xl bg-slate-100 items-center justify-center"
            >
              <Plus size={18} color="#334155" />
            </Pressable>
          </View>
        </View>

        {/* Tongue Twister Cards */}
        {TONGUE_TWISTERS.map((item) => {
          const done = completedTwisters.includes(item.id);
          return (
            <View
              key={item.id}
              className="bg-white border border-amber-200/80 rounded-3xl p-4 gap-3"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                  {item.sound} tovushi · {item.level}
                </Text>
                <Pressable
                  onPress={() => mobileAudioService.speak(item.text, lang)}
                  className="h-9 px-3 rounded-xl bg-indigo-50 border border-indigo-200 flex-row items-center gap-1.5"
                >
                  <Volume2 size={14} color="#4f46e5" />
                  <Text className="text-xs font-extrabold text-indigo-700">Eshitish</Text>
                </Pressable>
              </View>

              <Text className="text-base font-extrabold text-slate-900 leading-6">
                “{item.text}”
              </Text>

              <Pressable
                onPress={() => {
                  if (!done) {
                    setCompletedTwisters((prev) => [...prev, item.id]);
                    onRecordActivity({
                      type: 'exercise',
                      moduleKey: 'tez_aytish',
                      title: `Tez aytish (${item.sound})`,
                      detail: item.text,
                      isSuccess: true,
                      starsEarned: 2,
                      targetSound: item.sound,
                    });
                  }
                }}
                className={`h-11 rounded-2xl flex-row items-center justify-center gap-2 ${
                  done ? 'bg-emerald-100' : 'bg-orange-600'
                }`}
              >
                <CheckCircle2 size={16} color={done ? '#059669' : '#ffffff'} />
                <Text
                  className={`text-xs font-extrabold ${
                    done ? 'text-emerald-800' : 'text-white'
                  }`}
                >
                  {done ? 'Bajarildi (+2 ⭐)' : 'Ritm bilan aytdim (+2 ⭐)'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    );
  }

  // ===== 3. RESOURCE LIBRARY =====
  const categories = ['Barchasi', 'Tovushlar', 'Nafas', 'Ota-onalar', 'Ritm'];
  const visibleCards =
    selectedCategory === 'Barchasi'
      ? LIBRARY_CARDS
      : LIBRARY_CARDS.filter((c) => c.category === selectedCategory);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center gap-2.5">
        <Pressable
          onPress={() => onNavigate('home')}
          className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
        >
          <ArrowLeft size={18} color="#334155" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-lg font-extrabold text-slate-900">
            {dict.modules.kutubxona}
          </Text>
          <Text className="text-xs text-slate-500">Logopedik qo‘llanmalar va maslahatlar</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {categories.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              className={`h-10 px-4 rounded-xl items-center justify-center border ${
                active ? 'bg-orange-600 border-orange-600' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-xs font-extrabold ${active ? 'text-white' : 'text-slate-700'}`}>
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {visibleCards.map((card) => (
        <View
          key={card.id}
          className="bg-white border border-slate-200 rounded-3xl p-4 gap-2.5"
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Text className="text-2xl">{card.emoji}</Text>
              <Text className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                {card.category}
              </Text>
            </View>
            <Pressable
              onPress={() => mobileAudioService.speak(`${card.title}. ${card.body}`, lang)}
              className="h-9 px-3 rounded-xl bg-amber-50 border border-amber-200 flex-row items-center gap-1.5"
            >
              <Volume2 size={14} color="#b45309" />
              <Text className="text-xs font-extrabold text-amber-900">O‘qib berish</Text>
            </Pressable>
          </View>
          <Text className="text-base font-extrabold text-slate-900">{card.title}</Text>
          <Text className="text-xs text-slate-600 leading-5">{card.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react-native';
import { MobileTabKey, StudentActivityType } from '../types';
import { mobileAudioService } from '../services/audioService';
import { useMobileLang } from '../i18n';

interface SpeechGamesScreenProps {
  mode: 'exercises_hub' | 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya';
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

interface QuestionItem {
  id: string;
  prompt: string;
  speakText: string;
  emoji: string;
  sound?: string;
  options: string[];
  answer: string;
  hint: string;
}

const GAME_BANK: Record<'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya', QuestionItem[]> = {
  tovush: [
    {
      id: 't1',
      prompt: 'Qaysi so‘z "R" tovushi bilan boshlanadi?',
      speakText: 'Qaysi soz R tovushi bilan boshlanadi? Raketa, Olma, Quyosh.',
      emoji: '🚀',
      sound: 'R',
      options: ['Raketa', 'Olma', 'Quyosh'],
      answer: 'Raketa',
      hint: 'R-r-raketa!',
    },
    {
      id: 't2',
      prompt: 'Qaysi so‘zda "SH" tovushi bor?',
      speakText: 'Qaysi sozda SH tovushi bor? Shamol, Kitob, Uy.',
      emoji: '🍃',
      sound: 'SH',
      options: ['Shamol', 'Kitob', 'Uy'],
      answer: 'Shamol',
      hint: 'Sh-sh-shamol!',
    },
    {
      id: 't3',
      prompt: 'Qaysi so‘z "L" tovushi bilan boshlanadi?',
      speakText: 'Qaysi soz L tovushi bilan boshlanadi? Lola, Qush, Daftarcha.',
      emoji: '🌷',
      sound: 'L',
      options: ['Lola', 'Qush', 'Daftar'],
      answer: 'Lola',
      hint: 'L-l-lola!',
    },
    {
      id: 't4',
      prompt: 'Qaysi so‘z "S" tovushi bilan boshlanadi?',
      speakText: 'Qaysi soz S tovushi bilan boshlanadi? Sabzi, Nok, Qalam.',
      emoji: '🥕',
      sound: 'S',
      options: ['Sabzi', 'Nok', 'Qalam'],
      answer: 'Sabzi',
      hint: 'S-s-sabzi!',
    },
  ],
  rasm: [
    {
      id: 'r1',
      prompt: 'Rasmdagi meva nomini toping:',
      speakText: 'Rasmdagi meva nomini toping',
      emoji: '🍎',
      sound: 'L',
      options: ['Olma', 'Anor', 'Uzum'],
      answer: 'Olma',
      hint: 'Qizil va shirin olma!',
    },
    {
      id: 'r2',
      prompt: 'Bu qaysi hayvon?',
      speakText: 'Bu qaysi hayvon?',
      emoji: '🦁',
      sound: 'SH',
      options: ['Sher', 'Mushuk', 'Quyon'],
      answer: 'Sher',
      hint: 'O‘rmon qiroli — Sher!',
    },
    {
      id: 'r3',
      prompt: 'Bu qaysi transport?',
      speakText: 'Bu qaysi transport?',
      emoji: '🚂',
      sound: 'R',
      options: ['Poyezd', 'Samolyot', 'Kema'],
      answer: 'Poyezd',
      hint: 'Temir yo‘lda yuradigan poyezd!',
    },
  ],
  soz: [
    {
      id: 's1',
      prompt: 'Bo‘g‘inlardan to‘g‘ri so‘zni tuzing: "RA + KE + TA"',
      speakText: 'Ra, ke, ta boginlaridan qaysi soz hosil boladi?',
      emoji: '🧩',
      sound: 'R',
      options: ['Raketa', 'Kareta', 'Taraka'],
      answer: 'Raketa',
      hint: 'RA-KE-TA!',
    },
    {
      id: 's2',
      prompt: 'Bo‘g‘inlardan to‘g‘ri so‘zni tuzing: "SHA + MOL"',
      speakText: 'Sha va mol boginlaridan qaysi soz hosil boladi?',
      emoji: '🌬️',
      sound: 'SH',
      options: ['Shamol', 'Molsha', 'Sholma'],
      answer: 'Shamol',
      hint: 'SHA-MOL!',
    },
    {
      id: 's3',
      prompt: 'Bo‘g‘inlardan to‘g‘ri so‘zni tuzing: "QU + YOSH"',
      speakText: 'Qu va yosh boginlaridan qaysi soz hosil boladi?',
      emoji: '☀️',
      sound: 'Q',
      options: ['Quyosh', 'Yoshqu', 'Qushoy'],
      answer: 'Quyosh',
      hint: 'QU-YOSH!',
    },
  ],
  gap: [
    {
      id: 'g1',
      prompt: 'To‘g‘ri gapni tanlang:',
      speakText: 'Qaysi gap togri tuzilgan?',
      emoji: '💬',
      sound: 'L',
      options: [
        'Lola qizil olma yedi.',
        'Yedi olma Lola qizil.',
        'Qizil yedi Lola olma.',
      ],
      answer: 'Lola qizil olma yedi.',
      hint: 'Kim? Nima? Nima qildi?',
    },
    {
      id: 'g2',
      prompt: 'To‘g‘ri gapni tanlang:',
      speakText: 'Qaysi gap togri tuzilgan?',
      emoji: '🌞',
      sound: 'Q',
      options: [
        'Quyosh osmonda charaqlab turibdi.',
        'Charaqlab quyosh turibdi osmonda.',
        'Osmonda turibdi charaqlab quyosh.',
      ],
      answer: 'Quyosh osmonda charaqlab turibdi.',
      hint: 'Quyosh + qayerda + nima qilyapti.',
    },
  ],
  hikoya: [
    {
      id: 'h1',
      prompt: 'Hikoyaning davomini tanlang: "Tong otgach, kichkina quyoncha bog‘ga chiqdi..."',
      speakText: 'Tong otgach kichkina quyoncha bogga chiqdi. Hikoya qanday davom etadi?',
      emoji: '🐰',
      sound: 'Q',
      options: [
        'U yerda shirin sabzi topib do‘stlariga ulashdi.',
        'U samolyot haydab oyga uchib ketdi.',
        'U hech narsa qilmay uxlab qoldi.',
      ],
      answer: 'U yerda shirin sabzi topib do‘stlariga ulashdi.',
      hint: 'Quyoncha nima yaxshi ko‘radi?',
    },
    {
      id: 'h2',
      prompt: 'Hikoyaning yakunini tanlang: "Aziz har kuni 10 daqiqa tovush mashq qildi..."',
      speakText: 'Aziz har kuni on daqiqa tovush mashq qildi. Natija qanday boldi?',
      emoji: '🏆',
      sound: 'R',
      options: [
        'Tez orada u barcha so‘zlarni tiniq va chiroyli ayta boshladi!',
        'U mashq qilishni unutib qo‘ydi.',
        'U kitobini yopib qo‘ydi.',
      ],
      answer: 'Tez orada u barcha so‘zlarni tiniq va chiroyli ayta boshladi!',
      hint: 'Muntazam mashq doim g‘alaba keltiradi!',
    },
  ],
};

export const SpeechGamesScreen: React.FC<SpeechGamesScreenProps> = ({
  mode,
  onNavigate,
  onRecordActivity,
}) => {
  const { lang, dict } = useMobileLang();

  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const hubItems: {
    key: 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya';
    emoji: string;
    title: string;
    desc: string;
    bg: string;
    border: string;
  }[] = useMemo(
    () => [
      {
        key: 'tovush',
        emoji: '👂',
        title: dict.modules.tovush,
        desc: 'Tovushlarni eshitib to‘g‘ri so‘zni toping',
        bg: 'bg-rose-50',
        border: 'border-rose-200',
      },
      {
        key: 'rasm',
        emoji: '🖼️',
        title: dict.modules.rasm,
        desc: 'Rasmlarni aniq nomlang va so‘z boyligini oshiring',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
      },
      {
        key: 'soz',
        emoji: '🧩',
        title: dict.modules.soz,
        desc: 'Bo‘g‘inlardan chiroyli so‘zlar yig‘ing',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
      },
      {
        key: 'gap',
        emoji: '💬',
        title: dict.modules.gap,
        desc: 'So‘zlardan mantiqiy va ravon gaplar tuzing',
        bg: 'bg-sky-50',
        border: 'border-sky-200',
      },
      {
        key: 'hikoya',
        emoji: '📖',
        title: dict.modules.hikoya,
        desc: 'Qiziqarli kichik hikoyalarni davom ettiring',
        bg: 'bg-indigo-50',
        border: 'border-indigo-200',
      },
    ],
    [dict]
  );

  // ===== HUB VIEW =====
  if (mode === 'exercises_hub') {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: '#FFFDF7' }}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-2.5 mb-1">
          <Pressable
            onPress={() => onNavigate('home')}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 items-center justify-center"
          >
            <ArrowLeft size={18} color="#334155" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-lg font-extrabold text-slate-900">
              {dict.modules.exercisesHub}
            </Text>
            <Text className="text-xs text-slate-500">
              Har bir o‘yindan yulduzchalar yig‘ing
            </Text>
          </View>
        </View>

        {hubItems.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => {
              setQuestionIdx(0);
              setSelectedOpt(null);
              setCorrectCount(0);
              setFinished(false);
              onNavigate(item.key);
            }}
            className={`${item.bg} border ${item.border} rounded-3xl p-4 flex-row items-center gap-3.5`}
          >
            <View className="w-14 h-14 rounded-2xl bg-white items-center justify-center shadow-sm">
              <Text className="text-3xl">{item.emoji}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-extrabold text-slate-900">{item.title}</Text>
              <Text className="text-xs text-slate-600 mt-0.5">{item.desc}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  // ===== ACTIVE GAME VIEW =====
  const questions = GAME_BANK[mode];
  const current = questions[questionIdx] || questions[0];

  const handleSelectOption = (option: string) => {
    if (selectedOpt) return;
    setSelectedOpt(option);
    const isCorrect = option === current.answer;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      mobileAudioService.speak(`Barakalla! ${current.answer}`, lang);
    } else {
      mobileAudioService.speak(current.hint, lang);
    }

    onRecordActivity({
      type: 'exercise',
      moduleKey: mode,
      title: `${dict.modules[mode]}: ${current.answer}`,
      detail: isCorrect ? 'To‘g‘ri javob topildi' : `Qayta urinish: ${option}`,
      isSuccess: isCorrect,
      starsEarned: isCorrect ? 2 : 0,
      targetSound: current.sound,
    });
  };

  const handleNext = () => {
    if (questionIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setQuestionIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const handleRestart = () => {
    setQuestionIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setFinished(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={() => onNavigate('exercises_hub')}
          className="h-10 px-3 rounded-xl bg-white border border-slate-200 flex-row items-center gap-1.5"
        >
          <ArrowLeft size={16} color="#334155" />
          <Text className="text-xs font-extrabold text-slate-700">{dict.back}</Text>
        </Pressable>

        <Text
          style={{ fontVariant: ['tabular-nums'] }}
          className="text-xs font-extrabold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-xl"
        >
          {Math.min(questionIdx + 1, questions.length)} / {questions.length}
        </Text>
      </View>

      {finished ? (
        <View className="bg-white border border-emerald-200 rounded-3xl p-6 items-center gap-3">
          <Text className="text-5xl">🎉</Text>
          <Text className="text-xl font-extrabold text-slate-900">Barakalla!</Text>
          <Text className="text-sm font-semibold text-slate-600 text-center">
            Siz {questions.length} ta savoldan {correctCount} tasini to‘g‘ri topdingiz va{' '}
            {correctCount * 2} ta yulduzcha oldingiz!
          </Text>

          <View className="flex-row gap-2.5 w-full mt-2">
            <Pressable
              onPress={handleRestart}
              className="flex-1 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex-row items-center justify-center gap-1.5"
            >
              <RotateCcw size={16} color="#b45309" />
              <Text className="text-xs font-extrabold text-amber-900">Qayta o‘ynash</Text>
            </Pressable>
            <Pressable
              onPress={() => onNavigate('exercises_hub')}
              className="flex-1 h-12 rounded-2xl bg-orange-600 items-center justify-center"
            >
              <Text className="text-xs font-extrabold text-white">Boshqa o‘yinlar</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View className="bg-white border border-amber-200/80 rounded-3xl p-5 gap-4">
          <View className="items-center gap-2">
            <View className="w-20 h-20 rounded-3xl bg-amber-50 border border-amber-200 items-center justify-center">
              <Text className="text-5xl">{current.emoji}</Text>
            </View>
            <Text className="text-base font-extrabold text-slate-900 text-center mt-1">
              {current.prompt}
            </Text>
            <Pressable
              onPress={() => mobileAudioService.speak(current.speakText, lang)}
              className="h-10 px-4 rounded-xl bg-indigo-50 border border-indigo-200 flex-row items-center gap-2"
            >
              <Volume2 size={16} color="#4f46e5" />
              <Text className="text-xs font-extrabold text-indigo-700">Eshitish</Text>
            </Pressable>
          </View>

          <View className="gap-2.5">
            {current.options.map((opt) => {
              const isPicked = selectedOpt === opt;
              const isCorrect = opt === current.answer;
              let cardCls = 'bg-slate-50 border-slate-200';
              let textCls = 'text-slate-900';
              if (selectedOpt) {
                if (isCorrect) {
                  cardCls = 'bg-emerald-50 border-emerald-400';
                  textCls = 'text-emerald-900';
                } else if (isPicked) {
                  cardCls = 'bg-rose-50 border-rose-400';
                  textCls = 'text-rose-900';
                }
              }

              return (
                <Pressable
                  key={opt}
                  onPress={() => handleSelectOption(opt)}
                  className={`min-h-[52px] px-4 py-3 rounded-2xl border-2 flex-row items-center justify-between ${cardCls}`}
                >
                  <Text className={`text-sm font-extrabold flex-1 ${textCls}`}>{opt}</Text>
                  {selectedOpt && isCorrect ? (
                    <CheckCircle2 size={18} color="#059669" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {selectedOpt ? (
            <View className="gap-2.5 pt-1">
              <View className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex-row items-center gap-2">
                <Sparkles size={16} color="#d97706" />
                <Text className="text-xs font-bold text-amber-900 flex-1">{current.hint}</Text>
              </View>
              <Pressable
                onPress={handleNext}
                className="h-12 rounded-2xl bg-orange-600 items-center justify-center"
              >
                <Text className="text-sm font-extrabold text-white">Keyingi savol</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
};

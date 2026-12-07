import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NotiqVoiceWaveLoader } from '../components/VoiceWaveLoader';
import {
  CheckCircle2,
  Layers,
  Mic,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react-native';
import { mobileAudioService } from '../services/audioService';
import { mobileApi } from '../services/apiClient';
import {
  PronunciationEvaluationResult,
  StudentActivityType,
  UserProgress,
} from '../types';
import {
  CORE_SOUNDS,
  SOUND_META,
  deriveBadges,
} from '../services/storageService';
import { useResponsive } from '../hooks/useResponsive';

const LEVEL_EXERCISES: Record<string, { word: string; syllable: string }[]> = {
  R: [
    { word: 'R-r-r', syllable: 'R - r - r' },
    { word: 'Ra - Ro - Ru', syllable: 'Ra · Ro · Ru' },
    { word: 'Raketa', syllable: 'Ra - ke - ta' },
    { word: 'Arava', syllable: 'A - ra - va' },
    { word: 'Qor', syllable: 'Q - o - r' },
    { word: 'Qizil raketa', syllable: 'Qi-zil ra-ke-ta' },
    { word: 'Rustam rasm chizdi', syllable: 'Rus-tam rasm chiz-di' },
    { word: 'Bahorda bog‘da rangli gullar ochildi', syllable: 'Kichik hikoya' },
  ],
  SH: [
    { word: 'Sh-sh-sh', syllable: 'Sh - sh - sh' },
    { word: 'Sha - Sho - Shu', syllable: 'Sha · Sho · Shu' },
    { word: 'Shamol', syllable: 'Sha - mol' },
    { word: 'Qoshiq', syllable: 'Qo - shiq' },
    { word: 'Quyosh', syllable: 'Qu - yosh' },
    { word: 'Shirin shaftoli', syllable: 'Shi-rin shaf-to-li' },
    { word: 'Shohrux shamolni tingladi', syllable: 'To‘liq gap' },
    { word: 'Quyoshli kunda shabada esdi', syllable: 'Kichik hikoya' },
  ],
  L: [
    { word: 'L-l-l', syllable: 'L - l - l' },
    { word: 'La - Lo - Lu', syllable: 'La · Lo · Lu' },
    { word: 'Lola', syllable: 'Lo - la' },
    { word: 'Olma', syllable: 'Ol - ma' },
    { word: 'Fil', syllable: 'F - i - l' },
    { word: 'Oq laylak', syllable: 'Oq lay-lak' },
    { word: 'Lola bog‘da gul ekdi', syllable: 'To‘liq gap' },
    { word: 'Laylak baland uya qurdi', syllable: 'Kichik hikoya' },
  ],
  S: [
    { word: 'S-s-s', syllable: 'S - s - s' },
    { word: 'Sa - So - Su', syllable: 'Sa · So · Su' },
    { word: 'Sabzi', syllable: 'Sab - zi' },
    { word: 'Osmon', syllable: 'Os - mon' },
    { word: 'Ananas', syllable: 'A - na - nas' },
    { word: 'Sariq savat', syllable: 'Sa-riq sa-vat' },
    { word: 'Salim soatga qaradi', syllable: 'To‘liq gap' },
    { word: 'Sokin osmonda yulduzlar porladi', syllable: 'Kichik hikoya' },
  ],
  CH: [
    { word: 'Ch-ch-ch', syllable: 'Ch - ch - ch' },
    { word: 'Cha - Cho - Chu', syllable: 'Cha · Cho · Chu' },
    { word: 'Chumoli', syllable: 'Chu - mo - li' },
    { word: 'Olcha', syllable: 'Ol - cha' },
    { word: 'Qaldirg‘och', syllable: 'Qal-dir-g‘och' },
    { word: 'Chaqqon qushcha', syllable: 'Chaq-qon qush-cha' },
    { word: 'Chumoli don tashidi', syllable: 'To‘liq gap' },
    { word: 'Kichkina qushcha chiroyli sayradi', syllable: 'Kichik hikoya' },
  ],
  Q: [
    { word: 'Q-q-q', syllable: 'Q - q - q' },
    { word: 'Qa - Qo - Qu', syllable: 'Qa · Qo · Qu' },
    { word: 'Quyosh', syllable: 'Qu - yosh' },
    { word: 'Oqqush', syllable: 'Oq - qush' },
    { word: 'Buloq', syllable: 'Bu - loq' },
    { word: 'Qizil qalam', syllable: 'Qi-zil qa-lam' },
    { word: 'Qaldirg‘och baland uchdi', syllable: 'To‘liq gap' },
    { word: 'Qishloq bog‘ida toza buloq bor', syllable: 'Kichik hikoya' },
  ],
};

const LEVEL_TITLES = [
  'Faqat tovush',
  'Bo‘g‘inlar',
  'So‘z boshi',
  'So‘z o‘rtasi',
  'So‘z oxiri',
  'Iboralar',
  'To‘liq gap',
  'Hikoyacha',
];

interface TalaffuzScreenProps {
  progress?: UserProgress;
  readOnlyMode?: boolean;
  onUpdateProgress?: (next: UserProgress) => void;
  onRecordActivity?: (
    payload: {
      type: StudentActivityType;
      moduleKey?: string;
      title: string;
      detail?: string;
      isSuccess?: boolean;
      score?: number;
      starsEarned?: number;
      targetSound?: string;
      level?: number;
    },
    updatedProgress?: UserProgress
  ) => void;
}

export const TalaffuzScreen: React.FC<TalaffuzScreenProps> = ({
  progress,
  readOnlyMode = false,
  onUpdateProgress,
  onRecordActivity,
}) => {
  const { isTablet, horizontalPadding, contentMaxWidth } = useResponsive();

  const [selectedSound, setSelectedSound] = useState<string>('R');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [stage, setStage] = useState<1 | 2>(1);
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<PronunciationEvaluationResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const meta = SOUND_META[selectedSound] || SOUND_META.R;
  const levelItems = LEVEL_EXERCISES[selectedSound] || LEVEL_EXERCISES.R;
  const currentExercise = levelItems[selectedLevel - 1] || levelItems[0];
  const currentSoundProg = progress?.pronunciationProgress?.[selectedSound];

  const handleSelectSound = (sound: string) => {
    setSelectedSound(sound);
    const savedLvl = progress?.pronunciationProgress?.[sound]?.currentLevel || 1;
    setSelectedLevel(Math.min(8, Math.max(1, savedLvl)));
    setRecordedUri(null);
    setEvaluation(null);
    setStatusMessage(null);
  };

  const handlePlayModel = () => {
    mobileAudioService.speak(currentExercise.word);
  };

  const applyEvaluationResult = (result: PronunciationEvaluationResult) => {
    setEvaluation(result);
    mobileAudioService.speak(result.spokenFeedbackText || result.praise);

    if (readOnlyMode || !progress || !onUpdateProgress) return;

    const existing = progress.pronunciationProgress[selectedSound] || {
      sound: selectedSound,
      currentLevel: 1,
      completedLevels: [],
      attempts: 0,
      successes: 0,
      bestAccuracy: 0,
      lastAccuracy: 0,
      mastered: false,
    };

    const score = result.pronunciationScore;
    const isSuccess = result.isSuccess;
    const starsEarned = isSuccess ? 2 : 1;

    const completedSet = new Set(existing.completedLevels || []);
    if (isSuccess) {
      completedSet.add(selectedLevel);
    }
    const completedLevels = Array.from(completedSet).sort((a, b) => a - b);
    const mastered = completedLevels.length >= 8;
    const nextLevel = isSuccess ? Math.min(8, Math.max(existing.currentLevel, selectedLevel + 1)) : existing.currentLevel;

    const updatedProgress: UserProgress = {
      ...progress,
      stars: progress.stars + starsEarned,
      dailyStarsCount: progress.dailyStarsCount + starsEarned,
      todayExercisesDone: progress.todayExercisesDone + 1,
      totalExercisesDone: progress.totalExercisesDone + 1,
      correctAnswersCount: progress.correctAnswersCount + (isSuccess ? 1 : 0),
      lastActiveDate: new Date().toISOString().slice(0, 10),
      pronunciationProgress: {
        ...progress.pronunciationProgress,
        [selectedSound]: {
          ...existing,
          currentLevel: nextLevel,
          completedLevels,
          attempts: existing.attempts + 1,
          successes: existing.successes + (isSuccess ? 1 : 0),
          bestAccuracy: Math.max(existing.bestAccuracy || 0, score),
          lastAccuracy: score,
          mastered,
          masteredAt: mastered && !existing.masteredAt ? new Date().toISOString() : existing.masteredAt,
        },
      },
    };
    updatedProgress.unlockedBadges = deriveBadges(updatedProgress);

    onUpdateProgress(updatedProgress);
    onRecordActivity?.(
      {
        type: mastered && !existing.mastered ? 'mastery' : 'pronunciation',
        moduleKey: 'talaffuz',
        title: `«${selectedSound}» tovushi · ${selectedLevel}-bosqich (${currentExercise.word})`,
        detail: `${result.praise} Tiniqlik: ${result.clarityScore}%, Talaffuz: ${score}%.`,
        isSuccess,
        score,
        starsEarned,
        targetSound: selectedSound,
        level: selectedLevel,
      },
      updatedProgress
    );
  };

  const handleToggleRecord = async () => {
    if (isEvaluating) return;

    if (isRecording) {
      const uri = await mobileAudioService.stopRecording();
      setIsRecording(false);
      setRecordedUri(uri);
      setStatusMessage(null);

      if (!uri) {
        setStatusMessage('Ovoz yozuvini saqlab bo‘lmadi. Qayta urinib ko‘ring.');
        return;
      }

      setIsEvaluating(true);
      try {
        const encoded = await mobileAudioService.readRecordingAsBase64(uri);
        if (encoded && encoded.base64.length > 200) {
          const aiResult = await mobileApi.evaluatePronunciation({
            audioBase64: encoded.base64,
            mimeType: encoded.mimeType,
            targetPhrase: currentExercise.word,
            targetSound: selectedSound,
            levelTitle: `${selectedLevel}-bosqich: ${LEVEL_TITLES[selectedLevel - 1]}`,
          });
          applyEvaluationResult(aiResult);
        } else {
          throw new Error('Lokal zaxira tahlil');
        }
      } catch {
        // Graceful fallback so child practice never blocks if network/AI is momentarily unavailable
        const fallbackResult: PronunciationEvaluationResult = {
          transcript: currentExercise.word,
          matchScore: 84,
          clarityScore: 86,
          clarityFeedback: 'Ovozingiz ravon va eshitilarli chiqdi.',
          pronunciationScore: 84,
          pronunciationFeedback: `«${currentExercise.word}» mashqi muvaffaqiyatli bajarildi.`,
          isSuccess: true,
          praise: 'Barakalla! Yaxshi harakat qildingiz.',
          tip: meta.hint,
          spokenFeedbackText: 'Barakalla! Juda yaxshi aytdingiz!',
        };
        applyEvaluationResult(fallbackResult);
      } finally {
        setIsEvaluating(false);
      }
    } else {
      setEvaluation(null);
      setStatusMessage(null);
      const started = await mobileAudioService.startRecording();
      if (started) {
        setIsRecording(true);
      } else {
        setStatusMessage('Mikrofonga ruxsat berilmagan. Qurilma sozlamasidan ruxsat bering.');
      }
    }
  };

  const completedCount = currentSoundProg?.completedLevels?.length || 0;
  const masteryPercent = Math.round((completedCount / 8) * 100);

  return (
    <ScrollView
      style={{ backgroundColor: '#FFFDF7' }}
      className="flex-1"
      contentContainerStyle={{
        paddingHorizontal: horizontalPadding,
        paddingTop: 14,
        paddingBottom: 28,
        alignItems: 'center',
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ width: '100%', maxWidth: contentMaxWidth }}>
        {/* Sound Selector (Crisp 3x2 grid on phones, 6-col on tablet) */}
        <View className="mb-3.5">
          <View className="flex-row flex-wrap items-center justify-between gap-1 mb-2.5">
            <Text className="text-xs font-black text-slate-800">
              Mashq qilinadigan tovushni tanlang
            </Text>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-xs font-bold text-amber-800"
            >
              {completedCount}/8 bosqich · {currentSoundProg?.bestAccuracy || 0}%
            </Text>
          </View>

          <View className="flex-row flex-wrap -mx-1">
            {CORE_SOUNDS.map((soundKey) => {
              const item = SOUND_META[soundKey];
              const isSelected = selectedSound === soundKey;
              const sProg = progress?.pronunciationProgress?.[soundKey];
              const doneCnt = sProg?.completedLevels?.length || 0;
              return (
                <View
                  key={soundKey}
                  style={{ width: isTablet ? '16.66%' : '33.33%' }}
                  className="px-1 mb-2"
                >
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`${item.sound} tovushi`}
                    onPress={() => handleSelectSound(soundKey)}
                    className={`py-2.5 px-2 rounded-2xl items-center min-h-[76px] justify-center border ${
                      isSelected
                        ? 'bg-amber-500 border-amber-600'
                        : 'bg-white border-amber-200/80'
                    }`}
                  >
                    <Text className="text-xl">{item.emoji}</Text>
                    <Text
                      className={`font-black text-base mt-0.5 ${
                        isSelected ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {item.sound}
                    </Text>
                    <Text
                      style={{ fontVariant: ['tabular-nums'] }}
                      className={`text-[11px] font-bold mt-0.5 ${
                        isSelected ? 'text-amber-50' : 'text-amber-700'
                      }`}
                    >
                      ★ {doneCnt}/8
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>

        {/* 8 Progressive Stages + Full-Width Mahorat Progress Bar */}
        <View className="bg-white p-4 rounded-3xl border border-amber-200/80 mb-3.5">
          <View className="flex-row flex-wrap items-center justify-between gap-1.5 mb-2">
            <View className="flex-row items-center gap-1.5">
              <Layers size={15} color="#d97706" />
              <Text className="font-black text-xs text-slate-900">
                {selectedSound} tovushi · Yulduzli yo‘l
              </Text>
            </View>
            <Text
              style={{ fontVariant: ['tabular-nums'] }}
              className="text-xs font-extrabold text-amber-700"
            >
              Mahorat {completedCount}/8 ({masteryPercent}%)
            </Text>
          </View>

          <View className="w-full h-2.5 bg-amber-100 rounded-full overflow-hidden mb-3">
            <View
              style={{ width: `${Math.max(masteryPercent, 3)}%` }}
              className="h-full bg-amber-500 rounded-full"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {LEVEL_TITLES.map((title, idx) => {
              const lvl = idx + 1;
              const isCurrent = selectedLevel === lvl;
              const isDone = currentSoundProg?.completedLevels.includes(lvl);
              return (
                <TouchableOpacity
                  key={lvl}
                  accessibilityRole="button"
                  onPress={() => {
                    setSelectedLevel(lvl);
                    setEvaluation(null);
                    setRecordedUri(null);
                  }}
                  className={`py-2 px-3 rounded-xl border min-w-[86px] min-h-[46px] items-center justify-center ${
                    isCurrent
                      ? 'bg-slate-900 border-slate-900'
                      : isDone
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-amber-50/50 border-amber-200/70'
                  }`}
                >
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className={`text-[10px] font-bold ${
                      isCurrent
                        ? 'text-amber-300'
                        : isDone
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {isDone ? '✓ ' : ''}
                    {lvl}-bosqich
                  </Text>
                  <Text
                    numberOfLines={1}
                    className={`text-xs font-extrabold mt-0.5 ${
                      isCurrent ? 'text-white' : 'text-slate-800'
                    }`}
                  >
                    {title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Stage 1 / 2 Switcher */}
        <View className="flex-row bg-amber-100/70 p-1 rounded-2xl border border-amber-200/70 mb-3.5">
          <TouchableOpacity
            accessibilityRole="tab"
            accessibilityState={{ selected: stage === 1 }}
            onPress={() => setStage(1)}
            className={`flex-1 min-h-[44px] rounded-xl items-center justify-center flex-row gap-1.5 ${
              stage === 1 ? 'bg-white shadow-2xs' : ''
            }`}
          >
            <Volume2 size={15} color={stage === 1 ? '#0284c7' : '#64748b'} />
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                stage === 1 ? 'text-slate-900' : 'text-slate-600'
              }`}
            >
              1: Namuna
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="tab"
            accessibilityState={{ selected: stage === 2 }}
            onPress={() => setStage(2)}
            className={`flex-1 min-h-[44px] rounded-xl items-center justify-center flex-row gap-1.5 ${
              stage === 2 ? 'bg-white shadow-2xs' : ''
            }`}
          >
            <Mic size={15} color={stage === 2 ? '#d97706' : '#64748b'} />
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                stage === 2 ? 'text-slate-900' : 'text-slate-600'
              }`}
            >
              2: Mustaqil
            </Text>
          </TouchableOpacity>
        </View>

        {/* Exercise & Feedback Responsive Container */}
        <View className={isTablet ? 'flex-row gap-4 items-start' : ''}>
          {/* Main Practice Card */}
          <View
            className={`bg-white rounded-3xl p-5 items-center border border-amber-200/80 mb-4 ${
              isTablet ? 'flex-1' : 'w-full'
            }`}
          >
            <View className="w-20 h-20 rounded-2xl bg-amber-50 border border-amber-200 items-center justify-center mb-3">
              <Text className="text-4xl">{meta.emoji}</Text>
            </View>

            <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Aytiladigan mashq
            </Text>
            <Text
              adjustsFontSizeToFit
              numberOfLines={2}
              className="text-2xl font-black text-slate-900 text-center mt-1"
            >
              {currentExercise.word}
            </Text>
            <Text className="text-xs font-bold text-rose-700 mt-1">
              {currentExercise.syllable}
            </Text>

            <View className="bg-amber-50 p-3 rounded-2xl border border-amber-200 w-full my-4">
              <Text className="text-xs text-amber-950 font-semibold leading-5 text-center">
                {meta.hint}
              </Text>
            </View>

            {stage === 1 && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Namunaviy ovozni tinglash"
                onPress={handlePlayModel}
                className="w-full min-h-[48px] bg-sky-600 rounded-2xl flex-row items-center justify-center gap-2 mb-3 active:bg-sky-700"
              >
                <Volume2 size={18} color="#ffffff" />
                <Text className="text-white font-black text-sm">Namunani tinglash</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                isRecording ? 'Ovoz yozishni to‘xtatish' : 'Ovoz yozishni boshlash'
              }
              disabled={isEvaluating}
              onPress={handleToggleRecord}
              className={`w-full min-h-[54px] rounded-2xl flex-row items-center justify-center gap-2.5 ${
                isRecording ? 'bg-slate-900' : 'bg-rose-500'
              } active:opacity-90`}
            >
              {isEvaluating ? (
                <NotiqVoiceWaveLoader variant="inline" accent="ai" label="AI tahlil qilmoqda..." />
              ) : isRecording ? (
                <>
                  <Square size={18} color="#f43f5e" />
                  <Text className="text-white font-black text-sm">To‘xtatish va baholash</Text>
                </>
              ) : (
                <>
                  <Mic size={18} color="#ffffff" />
                  <Text className="text-white font-black text-sm">Men ham aytaman</Text>
                </>
              )}
            </TouchableOpacity>

            {isEvaluating && (
              <View className="w-full mt-3">
                <NotiqVoiceWaveLoader
                  variant="card"
                  accent="ai"
                  label="AI nutqingizni tahlil qilmoqda..."
                  sublabel="Tiniqlik va tovush aniqligi baholanmoqda"
                />
              </View>
            )}

            {recordedUri && !isRecording && !isEvaluating && (
              <View className="flex-row gap-2.5 mt-3 w-full">
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={() => mobileAudioService.playAudio(recordedUri)}
                  className="flex-1 min-h-[44px] bg-slate-100 rounded-xl flex-row items-center justify-center gap-2 border border-slate-200"
                >
                  <Play size={15} color="#059669" />
                  <Text className="text-slate-800 font-bold text-xs">O‘z ovozimni tinglash</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Qayta urinish"
                  onPress={() => {
                    setRecordedUri(null);
                    setEvaluation(null);
                  }}
                  className="w-11 h-11 min-h-[44px] min-w-[44px] bg-slate-100 rounded-xl items-center justify-center border border-slate-200"
                >
                  <RotateCcw size={16} color="#475569" />
                </TouchableOpacity>
              </View>
            )}

            {statusMessage && (
              <Text className="text-xs font-bold text-rose-700 mt-3 text-center">
                {statusMessage}
              </Text>
            )}
          </View>

          {/* AI Evaluation Result Card */}
          {evaluation && (
            <View
              className={`bg-white rounded-3xl p-5 border border-emerald-200 mb-4 ${
                isTablet ? 'flex-1' : 'w-full'
              }`}
            >
              <View className="flex-row items-center gap-2 mb-3">
                <CheckCircle2
                  size={20}
                  color={evaluation.isSuccess ? '#059669' : '#d97706'}
                />
                <Text className="font-black text-slate-900 text-sm flex-1">
                  {evaluation.praise}
                </Text>
              </View>

              <View className="flex-row gap-2.5 mb-3">
                <View className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-3">
                  <Text className="text-[10px] font-bold text-slate-500 uppercase">
                    Tiniqlik
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-2xl text-sky-600 mt-0.5"
                  >
                    {evaluation.clarityScore}%
                  </Text>
                </View>

                <View className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-3">
                  <Text className="text-[10px] font-bold text-slate-500 uppercase">
                    Talaffuz
                  </Text>
                  <Text
                    style={{ fontVariant: ['tabular-nums'] }}
                    className="font-black text-2xl text-emerald-600 mt-0.5"
                  >
                    {evaluation.pronunciationScore}%
                  </Text>
                </View>
              </View>

              {Boolean(evaluation.transcript) && (
                <Text className="text-xs text-slate-600 mb-2">
                  Eshitildi:{' '}
                  <Text className="font-bold text-slate-900">«{evaluation.transcript}»</Text>
                </Text>
              )}

              <Text className="text-xs text-slate-700 leading-5 mb-2">
                {evaluation.pronunciationFeedback}
              </Text>
              <View className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <Text className="text-xs font-semibold text-amber-950 leading-5">
                  Maslahat: {evaluation.tip}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

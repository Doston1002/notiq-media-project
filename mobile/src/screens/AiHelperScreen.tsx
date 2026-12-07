import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ArrowLeft, Mic, Send, Sparkles, Square, Volume2 } from 'lucide-react-native';
import { MobileTabKey } from '../types';
import { mobileApi } from '../services/apiClient';
import { mobileAudioService } from '../services/audioService';
import { useMobileLang } from '../i18n';
import { NotiqVoiceWaveLoader } from '../components/VoiceWaveLoader';

interface AiHelperScreenProps {
  onNavigate: (tab: MobileTabKey) => void;
}

interface TutorMsg {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const AiHelperScreen: React.FC<AiHelperScreenProps> = ({ onNavigate }) => {
  const { lang, dict } = useMobileLang();
  const [tab, setTab] = useState<'chat' | 'transcribe'>('chat');

  // Chat state
  const [messages, setMessages] = useState<TutorMsg[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Salom! Men Notiq-Kids AI Logoped yordamchisiman. Tovushlar, uy mashqlari yoki bola nutqi haqida istalgan savolingizni yozing!',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Transcription state
  const [isRecording, setIsRecording] = useState(false);
  const [analyzingAudio, setAnalyzingAudio] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSendChat = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setError(null);
    const userMsg: TutorMsg = { id: `u_${Date.now()}`, role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await mobileApi.sendAiTutorChat({
        message: trimmed,
        history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        lang,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          role: 'model',
          text: res.reply || 'Kechirasiz, javob tayyorlab bo‘lmadi.',
        },
      ]);
    } catch (err: any) {
      setError(err?.message || 'AI yordamchiga ulanib bo‘lmadi');
    } finally {
      setSending(false);
    }
  };

  const handleToggleTranscribe = async () => {
    setError(null);
    if (isRecording) {
      setIsRecording(false);
      setAnalyzingAudio(true);
      try {
        const uri = await mobileAudioService.stopRecording();
        if (!uri) {
          setAnalyzingAudio(false);
          return;
        }
        const encoded = await mobileAudioService.readRecordingAsBase64(uri);
        if (!encoded) {
          setError('Ovozni tayyorlab bo‘lmadi');
          setAnalyzingAudio(false);
          return;
        }
        const res = await mobileApi.transcribeAudio({
          audioBase64: encoded.base64,
          mimeType: encoded.mimeType,
          lang,
        });
        setTranscript(res.transcript || 'Matn aniqlanmadi');
        setAnalysis(res.analysis || null);
      } catch (err: any) {
        setError(err?.message || 'Ovozni matnga o‘girib bo‘lmadi');
      } finally {
        setAnalyzingAudio(false);
      }
    } else {
      const ok = await mobileAudioService.startRecording();
      if (!ok) {
        setError('Mikrofon ruxsati berilmadi');
        return;
      }
      setTranscript(null);
      setAnalysis(null);
      setIsRecording(true);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}
      style={{ flex: 1, backgroundColor: '#FFFDF7' }}
    >
      {/* Header */}
      <View className="px-4 pt-3 pb-2.5 bg-white border-b border-indigo-100 gap-2.5">
        <View className="flex-row items-center gap-2.5">
          <Pressable
            onPress={() => onNavigate('home')}
            className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center"
          >
            <ArrowLeft size={18} color="#334155" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-base font-extrabold text-slate-900">
              {dict.modules.aiHelper}
            </Text>
            <Text className="text-[11px] font-semibold text-slate-500">
              Savol-javob va ovozni matnga aylantirish
            </Text>
          </View>
        </View>

        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setTab('chat')}
            className={`flex-1 h-10 rounded-xl items-center justify-center border ${
              tab === 'chat'
                ? 'bg-indigo-600 border-indigo-600'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Text
              className={`text-xs font-extrabold ${
                tab === 'chat' ? 'text-white' : 'text-slate-700'
              }`}
            >
              AI Maslahatchi
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('transcribe')}
            className={`flex-1 h-10 rounded-xl items-center justify-center border ${
              tab === 'transcribe'
                ? 'bg-indigo-600 border-indigo-600'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <Text
              className={`text-xs font-extrabold ${
                tab === 'transcribe' ? 'text-white' : 'text-slate-700'
              }`}
            >
              Ovoz → Matn
            </Text>
          </Pressable>
        </View>
      </View>

      {error ? (
        <View className="mx-4 mt-2.5 bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2">
          <Text className="text-xs font-bold text-rose-700">{error}</Text>
        </View>
      ) : null}

      {tab === 'chat' ? (
        <>
          <ScrollView
            contentContainerStyle={{ padding: 14, gap: 10, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((m) => {
              const isUser = m.role === 'user';
              return (
                <View
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    isUser
                      ? 'self-end bg-indigo-600'
                      : 'self-start bg-white border border-indigo-100'
                  }`}
                >
                  <Text
                    className={`text-sm leading-5 ${
                      isUser ? 'text-white font-medium' : 'text-slate-800 font-medium'
                    }`}
                  >
                    {m.text}
                  </Text>
                  {!isUser ? (
                    <Pressable
                      onPress={() => mobileAudioService.speak(m.text, lang)}
                      className="self-start mt-1.5 flex-row items-center gap-1"
                    >
                      <Volume2 size={13} color="#4f46e5" />
                      <Text className="text-[11px] font-bold text-indigo-600">Eshitish</Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}

            {sending ? (
              <View className="self-start bg-white border border-indigo-100 rounded-2xl px-4 py-2">
                <NotiqVoiceWaveLoader
                  variant="inline"
                  accent="ai"
                  label={dict.aiAnalyzing}
                />
              </View>
            ) : null}
          </ScrollView>

          <View className="bg-white border-t border-slate-200 p-3 flex-row items-center gap-2">
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Masalan: R tovushi uchun o‘yin tavsiya qiling..."
              placeholderTextColor="#94a3b8"
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
            />
            <Pressable
              onPress={handleSendChat}
              disabled={sending || !input.trim()}
              className={`w-11 h-11 rounded-2xl items-center justify-center ${
                input.trim() ? 'bg-indigo-600' : 'bg-slate-200'
              }`}
            >
              <Send size={18} color={input.trim() ? '#ffffff' : '#94a3b8'} />
            </Pressable>
          </View>
        </>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="bg-white border border-indigo-200 rounded-3xl p-5 items-center gap-3">
            <Sparkles size={28} color="#4f46e5" />
            <Text className="text-base font-extrabold text-slate-900 text-center">
              Ovozni matnga aylantirish
            </Text>
            <Text className="text-xs text-slate-500 text-center leading-5">
              Bola gapirgan so‘z yoki gapni yozib oling — AI uni matn shaklida ko‘rsatadi va qisqa
              tahlil beradi.
            </Text>

            <Pressable
              onPress={handleToggleTranscribe}
              disabled={analyzingAudio}
              className={`w-full h-12 rounded-2xl flex-row items-center justify-center gap-2 ${
                isRecording ? 'bg-rose-600' : 'bg-indigo-600'
              }`}
            >
              {isRecording ? (
                <>
                  <Square size={16} color="#ffffff" />
                  <Text className="text-sm font-extrabold text-white">
                    Yozishni to‘xtatish va tahlil qilish
                  </Text>
                </>
              ) : (
                <>
                  <Mic size={16} color="#ffffff" />
                  <Text className="text-sm font-extrabold text-white">Ovoz yozishni boshlash</Text>
                </>
              )}
            </Pressable>
          </View>

          {analyzingAudio ? (
            <NotiqVoiceWaveLoader
              variant="card"
              accent="ai"
              label={dict.aiAnalyzing}
              sublabel="Nutqingiz matnga o‘girilmoqda..."
            />
          ) : null}

          {transcript ? (
            <View className="bg-white border border-emerald-200 rounded-3xl p-4 gap-2">
              <Text className="text-xs font-extrabold text-emerald-700">ANIQLANGAN MATN</Text>
              <Text className="text-base font-extrabold text-slate-900">{transcript}</Text>
              {analysis ? (
                <Text className="text-xs text-slate-600 mt-1 leading-5">{analysis}</Text>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
};

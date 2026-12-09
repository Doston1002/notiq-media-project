/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { GoogleGenAI, Modality, ThinkingLevel, Type } from '@google/genai';
import {
  AppLanguage,
  LANGUAGE_LOCALE_MAP,
  LANGUAGE_VOICE_MAP,
  MASTERY_SOUND_TRAITS_BY_LANG,
  SUPPORTED_LANGUAGES,
  buildMasteryCongratsPrompt,
  buildMultilangTtsStyle,
  ensureMandatoryMasterySlogan,
  getChatSystemInstruction,
  getLiveSystemInstruction,
  getPronunciationEvalConfig,
  getTranscribeSystemPrompt,
  normalizeSpeechText,
  resolveAppLanguage,
  resolveSpeechIntonation,
} from './multilang-speech.util.ts';
import {
  isNonRetryableGeminiError,
  toGeminiHttpException,
} from './gemini-error.util.ts';

interface MasteryCongratsCacheEntry {
  messageText: string;
  audioBase64: string;
  mimeType: string;
  targetSound: string;
  modelUsed: string;
  lang: AppLanguage;
}

const TTS_CACHE_MAX_ITEMS = 400;
const MASTERY_CONGRATS_CACHE_MAX = 120;

@Injectable()
export class GeminiService {
  private aiClient: GoogleGenAI | null = null;
  private cachedApiKey = '';
  private readonly ttsCache = new Map<string, string>();
  private readonly masteryCongratsCache = new Map<string, MasteryCongratsCacheEntry>();

  private getClient(): GoogleGenAI {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!this.aiClient || this.cachedApiKey !== apiKey) {
      this.cachedApiKey = apiKey;
      this.aiClient = new GoogleGenAI({
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return this.aiClient;
  }

  private getCachedTts(key: string): string | undefined {
    const existing = this.ttsCache.get(key);
    if (existing) {
      this.ttsCache.delete(key);
      this.ttsCache.set(key, existing);
    }
    return existing;
  }

  private setCachedTts(key: string, base64Wav: string): void {
    if (this.ttsCache.size >= TTS_CACHE_MAX_ITEMS) {
      const oldestKey = this.ttsCache.keys().next().value;
      if (oldestKey) this.ttsCache.delete(oldestKey);
    }
    this.ttsCache.set(key, base64Wav);
  }

  private getCachedMasteryCongrats(key: string): MasteryCongratsCacheEntry | undefined {
    const existing = this.masteryCongratsCache.get(key);
    if (existing) {
      this.masteryCongratsCache.delete(key);
      this.masteryCongratsCache.set(key, existing);
    }
    return existing;
  }

  private setCachedMasteryCongrats(key: string, value: MasteryCongratsCacheEntry): void {
    if (this.masteryCongratsCache.size >= MASTERY_CONGRATS_CACHE_MAX) {
      const oldestKey = this.masteryCongratsCache.keys().next().value;
      if (oldestKey) this.masteryCongratsCache.delete(oldestKey);
    }
    this.masteryCongratsCache.set(key, value);
  }

  getHealth() {
    return {
      status: 'ok',
      app: 'Notiq-Kids',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      voiceModel: 'gemini-3.8-flash-lite-tts',
      supportedLanguages: SUPPORTED_LANGUAGES,
      locales: LANGUAGE_LOCALE_MAP,
    };
  }

  async synthesizeUzbekTts(body: Record<string, any>) {
    const {
      text,
      rate = 0.85,
      lang,
      locale,
      intonation = 'instruction',
      targetSound,
    } = body || {};

    const resolvedLang = resolveAppLanguage(lang, locale);
    const resolvedLocale = LANGUAGE_LOCALE_MAP[resolvedLang];
    const voiceName = LANGUAGE_VOICE_MAP[resolvedLang];
    const langErrCfg = getPronunciationEvalConfig({
      lang: resolvedLang,
      cleanTarget: '',
      cleanSound: '',
      cleanLevel: '',
      rawTranscript: '',
      noSpeechHeard: true,
    });

    if (!text || typeof text !== 'string') {
      throw new BadRequestException(langErrCfg.missingTextError);
    }

    const normalizedText = normalizeSpeechText(text, resolvedLang).slice(0, 1400);
    if (!normalizedText) {
      throw new BadRequestException(langErrCfg.missingTextError);
    }

    const resolvedIntonation = resolveSpeechIntonation(intonation);
    const resolvedTargetSound =
      typeof targetSound === 'string' ? targetSound.trim().slice(0, 6) : '';
    const numericRate =
      typeof rate === 'number' && !Number.isNaN(rate)
        ? Math.max(0.65, Math.min(1.25, rate))
        : 0.85;
    const rateBucket = Math.round(numericRate * 10) / 10;
    const cacheKey = `${resolvedLang}|${voiceName}|${resolvedLocale}|${resolvedIntonation}|${resolvedTargetSound}|${rateBucket}|${normalizedText}`;

    const cachedWav = this.getCachedTts(cacheKey);
    if (cachedWav) {
      return {
        audioBase64: cachedWav,
        mimeType: 'audio/wav',
        cached: true,
        lang: resolvedLang,
        locale: resolvedLocale,
        intonation: resolvedIntonation,
        voiceName,
        modelUsed: 'gemini-3.8-flash-lite-tts',
      };
    }

    const ai = this.getClient();
    let base64Audio: string | undefined;
    let ttsModelUsed = 'gemini-3.8-flash-lite-tts';
    let lastErr: unknown = null;

    for (const candidateTtsModel of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const) {
      try {
        const response = await ai.models.generateContent({
          model: candidateTtsModel,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: normalizedText,
                  speechMetadata: {
                    style: buildMultilangTtsStyle(
                      numericRate,
                      resolvedIntonation,
                      resolvedLang,
                      resolvedTargetSound || undefined
                    ),
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const candidateAudio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (candidateAudio) {
          base64Audio = candidateAudio;
          ttsModelUsed = candidateTtsModel;
          break;
        }
      } catch (ttsErr: any) {
        console.warn(
          `${candidateTtsModel} unavailable for /api/gemini/tts (${resolvedLang}):`,
          ttsErr?.status || ttsErr?.message || ttsErr
        );
        lastErr = ttsErr;
        if (isNonRetryableGeminiError(ttsErr)) {
          break;
        }
      }
    }

    if (!base64Audio) {
      throw toGeminiHttpException(
        lastErr || new Error(langErrCfg.ttsError),
        resolvedLang,
        resolvedLocale
      );
    }

    this.setCachedTts(cacheKey, base64Audio);

    return {
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      cached: false,
      lang: resolvedLang,
      locale: resolvedLocale,
      intonation: resolvedIntonation,
      voiceName,
      modelUsed: ttsModelUsed,
    };
  }

  async generateMasteryCongrats(body: Record<string, any>) {
    const {
      targetSound = 'R',
      studentName = '',
      soundTitle = '',
      isAllSixMastered = false,
      lang,
      locale,
    } = body || {};

    const resolvedLang = resolveAppLanguage(lang, locale);
    const resolvedLocale = LANGUAGE_LOCALE_MAP[resolvedLang];
    const voiceName = LANGUAGE_VOICE_MAP[resolvedLang];

    const rawSound =
      typeof targetSound === 'string' ? targetSound.trim().slice(0, 6) : 'R';
    const langTraits = MASTERY_SOUND_TRAITS_BY_LANG[resolvedLang] || MASTERY_SOUND_TRAITS_BY_LANG.uz;
    const matchedTraitKey = Object.keys(langTraits).find(
      (k) => k === rawSound || k.toUpperCase() === rawSound.toUpperCase()
    );
    const normalizedSound = matchedTraitKey || rawSound.toUpperCase() || 'R';
    const soundProfile = (matchedTraitKey ? langTraits[matchedTraitKey] : undefined) || {
      label: normalizedSound,
      trait: `«${normalizedSound}»`,
    };
    const rawName = typeof studentName === 'string' ? studentName.trim().slice(0, 50) : '';
    const ignoredGenericNames = new Set([
      'o‘quvchi',
      "o'quvchi",
      'ученик',
      'student',
      'оқыўшы',
      'mehmon o‘quvchi',
      'гость',
      'guest student',
    ]);
    const cleanName = rawName && !ignoredGenericNames.has(rawName.toLowerCase()) ? rawName : '';
    const cleanSoundTitle = typeof soundTitle === 'string' ? soundTitle.trim().slice(0, 60) : '';
    const allSix = Boolean(isAllSixMastered);

    const cacheKey = `${resolvedLang}|${normalizedSound}|${cleanName.toLowerCase()}|${allSix ? 'all6' : 'single'}`;
    const cachedEntry = this.getCachedMasteryCongrats(cacheKey);
    if (cachedEntry) {
      return {
        ...cachedEntry,
        cached: true,
        locale: resolvedLocale,
        voiceName,
      };
    }

    const prompt = buildMasteryCongratsPrompt({
      lang: resolvedLang,
      soundLabel: soundProfile.label,
      soundTrait: soundProfile.trait,
      cleanName,
      cleanSoundTitle,
      allSix,
    });

    const ai = this.getClient();
    let generatedText = '';
    let textModelUsed = 'gemini-4-hydrogen';

    try {
      const textResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      generatedText = (textResponse.text || '').trim();
    } catch (primaryErr) {
      if (isNonRetryableGeminiError(primaryErr)) {
        throw primaryErr;
      }
      console.warn(
        `gemini-4-hydrogen busy during mastery congrats (${resolvedLang}), falling back to gemini-3.1-flash-lite:`,
        primaryErr
      );
      textModelUsed = 'gemini-3.1-flash-lite';
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });
      generatedText = (fallbackResponse.text || '').trim();
    }

    if (!generatedText) {
      throw new HttpException(
        { error: 'Gemini AI did not return congratulation text. Please try again.' },
        HttpStatus.BAD_GATEWAY
      );
    }

    const messageText = ensureMandatoryMasterySlogan(generatedText, resolvedLang).slice(0, 420);
    const normalizedSpeechText = normalizeSpeechText(messageText, resolvedLang);

    let base64Audio: string | undefined;
    let ttsModelUsed = 'gemini-3.8-flash-lite-tts';
    let ttsErrorMessage = '';

    for (const candidateTtsModel of ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const) {
      try {
        const ttsResponse = await ai.models.generateContent({
          model: candidateTtsModel,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: normalizedSpeechText,
                  speechMetadata: {
                    style: buildMultilangTtsStyle(0.9, 'celebration', resolvedLang, normalizedSound),
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const candidateAudio =
          ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (candidateAudio) {
          base64Audio = candidateAudio;
          ttsModelUsed = candidateTtsModel;
          break;
        }
      } catch (ttsErr: any) {
        console.warn(
          `${candidateTtsModel} unavailable for mastery congrats (${resolvedLang}):`,
          ttsErr?.status || ttsErr?.message || ttsErr
        );
        ttsErrorMessage = String(ttsErr?.message || '');
        if (isNonRetryableGeminiError(ttsErr)) {
          break;
        }
      }
    }

    if (!base64Audio) {
      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(ttsErrorMessage);
      return {
        messageText,
        audioBase64: null,
        mimeType: null,
        targetSound: normalizedSound,
        lang: resolvedLang,
        cached: false,
        locale: resolvedLocale,
        voiceName,
        modelUsed: textModelUsed,
        ttsFallbackRequired: true,
        ttsWarning: isQuota
          ? 'Gemini voice quota temporarily busy.'
          : 'Gemini voice service temporarily busy.',
      };
    }

    const entry: MasteryCongratsCacheEntry = {
      messageText,
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      targetSound: normalizedSound,
      modelUsed: `${textModelUsed} + ${ttsModelUsed}`,
      lang: resolvedLang,
    };

    this.setCachedMasteryCongrats(cacheKey, entry);

    return {
      ...entry,
      cached: false,
      locale: resolvedLocale,
      voiceName,
    };
  }

  async transcribeAudio(body: Record<string, any>) {
    const { audioBase64, mimeType = 'audio/webm', prompt, lang, locale } = body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      throw new BadRequestException('audioBase64 is required');
    }

    const resolvedLang = resolveAppLanguage(lang, locale);
    const baseSystemPrompt = getTranscribeSystemPrompt(resolvedLang);

    const ai = this.getClient();
    const audioPart = {
      inlineData: {
        mimeType: typeof mimeType === 'string' && mimeType ? mimeType : 'audio/webm',
        data: audioBase64,
      },
    };

    const transcriptionPrompt =
      typeof prompt === 'string' && prompt.trim()
        ? `${baseSystemPrompt}\nAdditional instruction: ${prompt.trim().slice(0, 600)}`
        : baseSystemPrompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: { parts: [audioPart, { text: transcriptionPrompt }] },
    });

    return {
      transcript: response.text || '',
      lang: resolvedLang,
      locale: LANGUAGE_LOCALE_MAP[resolvedLang],
      modelUsed: 'gemini-3.5-transcribe',
    };
  }

  async evaluatePronunciation(body: Record<string, any>) {
    const {
      audioBase64,
      mimeType = 'audio/webm',
      targetPhrase,
      targetSound,
      levelTitle,
      acousticSummary,
      includeAudioFeedback,
      lang,
      locale,
    } = body || {};

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      throw new BadRequestException('Audio recording is required');
    }
    if (!targetPhrase || typeof targetPhrase !== 'string') {
      throw new BadRequestException('Target phrase is required');
    }

    const resolvedLang = resolveAppLanguage(lang, locale);
    const resolvedLocale = LANGUAGE_LOCALE_MAP[resolvedLang];
    const voiceName = LANGUAGE_VOICE_MAP[resolvedLang];

    const cleanTarget = targetPhrase.trim().slice(0, 240);
    const cleanSound = typeof targetSound === 'string' ? targetSound.trim().slice(0, 12) : '';
    const cleanLevel = typeof levelTitle === 'string' ? levelTitle.trim().slice(0, 80) : '';

    const evalCfg = getPronunciationEvalConfig({
      lang: resolvedLang,
      cleanTarget,
      cleanSound,
      cleanLevel,
      rawTranscript: '(listen directly to the attached audio recording)',
      noSpeechHeard: false,
      acousticSummary,
    });

    const multimodalPrompt =
      `${evalCfg.transcribePrompt}\n\n` +
      `${evalCfg.evaluationPrompt}\n\n` +
      `IMPORTANT: Listen directly to the attached audio clip first, transcribe strictly what the child spoke into the "transcript" field (use "" if no speech is heard), and compute clarityScore, pronunciationScore, isSuccess, praise, tip, targetSoundNote, and spokenFeedbackText in one single pass.`;

    const evaluationSchema = {
      type: Type.OBJECT,
      properties: {
        transcript: { type: Type.STRING },
        clarityScore: { type: Type.INTEGER },
        clarityFeedback: { type: Type.STRING },
        pronunciationScore: { type: Type.INTEGER },
        pronunciationFeedback: { type: Type.STRING },
        isSuccess: { type: Type.BOOLEAN },
        praise: { type: Type.STRING },
        tip: { type: Type.STRING },
        targetSoundNote: { type: Type.STRING },
        spokenFeedbackText: { type: Type.STRING },
      },
      required: [
        'transcript',
        'clarityScore',
        'clarityFeedback',
        'pronunciationScore',
        'pronunciationFeedback',
        'isSuccess',
        'praise',
        'tip',
        'targetSoundNote',
        'spokenFeedbackText',
      ],
    };

    const audioPart = {
      inlineData: {
        mimeType: typeof mimeType === 'string' && mimeType ? mimeType : 'audio/webm',
        data: audioBase64,
      },
    };
    const multimodalContents = {
      parts: [audioPart, { text: multimodalPrompt }],
    };

    const ai = this.getClient();
    let evalText = '';
    let evalModelUsed = 'gemini-4-hydrogen';

    try {
      const evalResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: multimodalContents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: evaluationSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      evalText = (evalResponse.text || '').trim();
    } catch (primaryErr) {
      if (isNonRetryableGeminiError(primaryErr)) {
        throw primaryErr;
      }
      console.warn(
        `gemini-4-hydrogen busy during single-pass pronunciation eval (${resolvedLang}), falling back to gemini-3.1-flash-lite:`,
        primaryErr
      );
      evalModelUsed = 'gemini-3.1-flash-lite';
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: multimodalContents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: evaluationSchema,
        },
      });
      evalText = (fallbackResponse.text || '').trim();
    }

    if (!evalText) {
      throw new HttpException(
        { error: 'Gemini AI did not return pronunciation evaluation.' },
        HttpStatus.BAD_GATEWAY
      );
    }

    const parsed = JSON.parse(evalText);
    const rawTranscript = String(parsed.transcript || '').trim();
    const upperTranscript = rawTranscript.toUpperCase();
    const noSpeechHeard =
      !rawTranscript ||
      upperTranscript === evalCfg.noSpeechToken ||
      upperTranscript === 'ESHITILMADI' ||
      upperTranscript === 'UNHEARD' ||
      upperTranscript === 'НЕ_СЛЫШНО' ||
      upperTranscript === 'ЕСТИЛМЕДИ';

    const clarityScore = Math.max(0, Math.min(100, Math.round(Number(parsed.clarityScore) || 0)));
    const pronunciationScore = Math.max(
      0,
      Math.min(100, Math.round(Number(parsed.pronunciationScore) || 0))
    );
    const isSuccess = Boolean(parsed.isSuccess) && !noSpeechHeard;
    const praise = String(parsed.praise || evalCfg.defaultPraise);
    const tip = String(parsed.tip || evalCfg.defaultTip);
    const clarityFeedback = String(
      parsed.clarityFeedback ||
        (clarityScore >= 70 ? evalCfg.defaultClarityGood : evalCfg.defaultClarityLow)
    );
    const pronunciationFeedback = String(
      parsed.pronunciationFeedback ||
        (isSuccess ? evalCfg.defaultPronGood : evalCfg.defaultPronLow)
    );
    const spokenFeedbackText = normalizeSpeechText(
      String(
        parsed.spokenFeedbackText || `${praise} ${clarityFeedback} ${pronunciationFeedback} ${tip}`
      ),
      resolvedLang
    ).slice(0, 600);

    let feedbackAudioBase64: string | undefined;
    let feedbackAudioMimeType: string | undefined;

    if (includeAudioFeedback === true && spokenFeedbackText) {
      try {
        const ttsIntonation = isSuccess ? 'celebration' : 'instruction';
        const ttsResponse = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: spokenFeedbackText,
                  speechMetadata: {
                    style: buildMultilangTtsStyle(
                      0.88,
                      ttsIntonation,
                      resolvedLang,
                      cleanSound || undefined
                    ),
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
          feedbackAudioBase64 = base64Audio;
          feedbackAudioMimeType = 'audio/wav';
        }
      } catch (ttsErr) {
        console.warn(`Inline TTS audio-feedback generation skipped (${resolvedLang}):`, ttsErr);
      }
    }

    return {
      transcript: noSpeechHeard ? '' : rawTranscript,
      matchScore: pronunciationScore,
      clarityScore,
      clarityFeedback,
      pronunciationScore,
      pronunciationFeedback,
      isSuccess,
      praise,
      tip,
      targetSoundNote: String(parsed.targetSoundNote || ''),
      spokenFeedbackText,
      feedbackAudioBase64,
      feedbackAudioMimeType,
      lang: resolvedLang,
      locale: resolvedLocale,
      modelUsed: feedbackAudioBase64
        ? `${evalModelUsed} + gemini-3.8-flash-lite-tts`
        : evalModelUsed,
    };
  }

  async chat(body: Record<string, any>) {
    const {
      messages = [],
      message,
      model = 'gemini-4-hydrogen',
      systemInstruction,
      lang,
      locale,
    } = body || {};

    if (!message && (!Array.isArray(messages) || messages.length === 0)) {
      throw new BadRequestException('Message is required');
    }

    const resolvedLang = resolveAppLanguage(lang, locale);
    const modelAliasMap: Record<string, string> = {
      'gemini-4-hydrogen': 'gemini-4-hydrogen',
      'gemini-3.1-flash-lite': 'gemini-3.1-flash-lite',
      'gemini-3.8-flash': 'gemini-4-hydrogen',
      'gemini-4-argon': 'gemini-4-hydrogen',
    };
    const chosenModel =
      typeof model === 'string' && modelAliasMap[model]
        ? modelAliasMap[model]
        : 'gemini-4-hydrogen';

    const defaultSysInstruction = getChatSystemInstruction(resolvedLang);

    const contents: any[] = [];
    if (Array.isArray(messages)) {
      for (const msg of messages) {
        if (msg && typeof msg.content === 'string') {
          contents.push({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.content }],
          });
        }
      }
    }

    if (typeof message === 'string' && message.trim()) {
      contents.push({
        role: 'user',
        parts: [{ text: message }],
      });
    }

    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: chosenModel,
      contents,
      config: {
        systemInstruction:
          typeof systemInstruction === 'string' && systemInstruction.trim()
            ? systemInstruction
            : defaultSysInstruction,
      },
    });

    return {
      reply: response.text || '',
      lang: resolvedLang,
      modelUsed: chosenModel,
    };
  }

  async createLiveSession(
    callbacks: {
      onmessage: (message: any) => void;
      onerror: (err: any) => void;
      onclose: () => void;
    },
    lang?: unknown
  ) {
    const resolvedLang = resolveAppLanguage(lang);
    const voiceName = LANGUAGE_VOICE_MAP[resolvedLang];
    const systemInstruction = getLiveSystemInstruction(resolvedLang);

    const ai = this.getClient();
    return ai.live.connect({
      model: 'gemini-3.8-live',
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
        systemInstruction,
      },
      callbacks,
    });
  }

  private buildClinicalFallbackPlan14Day(
    lang: AppLanguage,
    studentName: string,
    focusSounds: string[]
  ) {
    const sounds =
      focusSounds.length > 0
        ? focusSounds
        : lang === 'ru'
        ? ['Р', 'Л', 'Ш', 'С']
        : lang === 'en'
        ? ['R', 'TH', 'L', 'S']
        : lang === 'kaa'
        ? ['Р', 'Қ', 'Ғ', 'Ң']
        : ['R', 'L', 'S', 'SH'];

    const copy = {
      uz: {
        summary: `${studentName} uchun muammoli tovushlar (${sounds.join(', ')}) asosida tuzilgan 14 kunlik klinik logopedik reja. Har kuni 8–12 daqiqa muntazam mashq qiling.`,
        themes: [
          'Nafas va artikulyatsiya poydevori',
          'Tovushni yakka qo‘yish',
          'Ochiq bo‘g‘inlarda mustahkamlash',
          'Yopiq bo‘g‘inlar va ritm',
          'So‘z boshida aniq talaffuz',
          'So‘z o‘rtasi va oxirida nazorat',
          'Haftalik mustahkamlash o‘yini',
          'Ikkinchi tovushga o‘tish va farqlash',
          'So‘z birikmalari va qisqa gaplar',
          'Tez aytishlar bilan ravonlik',
          'Rasm va hikoya asosida nutq',
          'Tovushlarni o‘zaro ajratish (differensiatsiya)',
          'Mustaqil erkin nutq amaliyoti',
          'Yakuniy nazorat va g‘oliblik kuni',
        ],
        t1: (s: string) => `${s} tovushi uchun artikulyatsiya oynasi va nafas o‘yini`,
        d1: 'Kameraga qarab til va lab holatini tekshiring, keyin 1 ta nafas o‘yinini bajaring.',
        t2: (s: string) => `«${s}» tovushi bo‘yicha 8 bosqichli talaffuz mashqi`,
        d2: 'Yulduzli yo‘lda kamida 2 ta mashqni baland va aniq talaffuz qilib o‘ting.',
        t3: (s: string) => `«${s}» tovushi bilan tez aytish va ritmik metronom`,
        d3: 'Avval sekin, keyin o‘rtacha tempda ritmga tushib 3 marta takrorlang.',
        tip: (s: string) => `Mashqdan oldin 30 soniya nafas qizdiring va «${s}» tovushida shoshilmang.`,
      },
      ru: {
        summary: `14-дневный клинический логопедический план для ${studentName} по проблемным звукам (${sounds.join(', ')}). Занимайтесь 8–12 минут каждый день.`,
        themes: [
          'Дыхательная и артикуляционная база',
          'Постановка изолированного звука',
          'Закрепление в открытых слогах',
          'Закрытые слоги и ритм речи',
          'Чёткое произношение в начале слова',
          'Контроль в середине и конце слова',
          'Игровое закрепление первой недели',
          'Переход ко второму звуку и различение',
          'Словосочетания и короткие фразы',
          'Скороговорки для беглости',
          'Связная речь по картинкам и рассказам',
          'Дифференциация похожих звуков',
          'Свободная самостоятельная речь',
          'Итоговая проверка и награждение',
        ],
        t1: (s: string) => `Зеркало артикуляции и дыхательная игра для «${s}»`,
        d1: 'Проверьте положение языка и губ перед зеркалом и пройдите 1 дыхательную игру.',
        t2: (s: string) => `Тренировка звука «${s}» на 8-этапном звёздном пути`,
        d2: 'Пройдите минимум 2 упражнения громко и чётко.',
        t3: (s: string) => `Скороговорка и ритмический метроном со звуком «${s}»`,
        d3: 'Повторите 3 раза сначала медленно, затем в среднем темпе по ритму.',
        tip: (s: string) => `Сделайте 30-секундную разминку и произносите звук «${s}» спокойно, без спешки.`,
      },
      en: {
        summary: `Personalized 14-day speech therapy plan for ${studentName} targeting ${sounds.join(', ')}. Practice 8–12 minutes daily for steady gains.`,
        themes: [
          'Breathing & Articulation Foundation',
          'Isolated Sound Placement',
          'Open Syllable Stabilization',
          'Closed Syllables & Speech Rhythm',
          'Initial-Position Word Clarity',
          'Medial & Final Position Mastery',
          'Week 1 Fun Review Challenge',
          'Second Target Sound & Contrast',
          'Short Phrases & Carrier Sentences',
          'Tongue Twisters for Fluency',
          'Storytelling & Picture Naming',
          'Minimal-Pair Sound Discrimination',
          'Spontaneous Conversation Practice',
          'Final Check-In & Celebration Day',
        ],
        t1: (s: string) => `Articulation mirror & breath biofeedback for "${s}"`,
        d1: 'Check tongue/lip placement in the mirror and complete one breathing game.',
        t2: (s: string) => `"${s}" Star-Path pronunciation drills`,
        d2: 'Complete at least 2 pronunciation steps clearly with your voice.',
        t3: (s: string) => `Tongue twister & rhythmic metronome for "${s}"`,
        d3: 'Speak slowly on the beat first, then repeat at medium speed 3 times.',
        tip: (s: string) => `Warm up your breath for 30 seconds and keep "${s}" relaxed and clear.`,
      },
      kaa: {
        summary: `${studentName} ушын машқалалы дыбыслар (${sounds.join(', ')}) тийкарында дүзилген 14 күнлик логопедиялық реже. Ҳәр күни 8–12 минут шынығың.`,
        themes: [
          'Дем алыў ҳәм артикуляция тийкары',
          'Дыбысты жеке дурыс қойыў',
          'Ашық буўынларда беккемлеў',
          'Жабық буўынлар ҳәм нутқ ритми',
          'Сөз басында анық айтылыў',
          'Сөз ортасы ҳәм ақырында қадағалаў',
          'Биринши ҳәптелик беккемлеў ойыны',
          'Екинши дыбысқа өтиў ҳәм ажыратыў',
          'Сөз дизбеклери ҳәм қысқа гәплер',
          'Жаңылтпашлар менен раўан нутқ',
          'Сүўрет ҳәм гүрриң тийкарында нутқ',
          'Уқсас дыбысларды парықлаў',
          'Еркин өз бетинше сөйлеў',
          'Жуўмақлаўшы тексериў ҳәм жеңис күни',
        ],
        t1: (s: string) => `«${s}» дыбысы ушын артикуляция айнасы ҳәм дем ойыны`,
        d1: 'Камераға қарап тил ҳәм ерин жағдайын тексериң, соң 1 дем ойынын ойнаң.',
        t2: (s: string) => `«${s}» дыбысы бойынша 8 басқышлы айтылыў шынығыўы`,
        d2: 'Жулдызлы жолда кеминде 2 шынығыўды бәлент ҳәм анық айтып өтиң.',
        t3: (s: string) => `«${s}» дыбысы менен жаңылтпаш ҳәм ритмик метроном`,
        d3: 'Дәслеп әсте, соң орташа тезликте ритмге түсип 3 мәрте қайталаң.',
        tip: (s: string) => `Шынығыўдан алдын 30 секунд дем қыздырың ҳәм «${s}» дыбысын асықпай айтың.`,
      },
    }[lang];

    const days = Array.from({ length: 14 }, (_, idx) => {
      const dayNum = idx + 1;
      const sound = sounds[idx % sounds.length];
      const thirdModule =
        dayNum % 4 === 0 ? 'hikoyachalar' : dayNum % 3 === 0 ? 'tez_aytish' : 'tovush';
      return {
        day: dayNum,
        theme: copy.themes[idx],
        focusSound: sound,
        tip: copy.tip(sound),
        tasks: [
          {
            id: `plan-d${dayNum}-t1`,
            title: copy.t1(sound),
            description: copy.d1,
            durationMinutes: 3,
            targetModule: 'artikulyatsiya',
            targetSound: sound,
            completed: false,
          },
          {
            id: `plan-d${dayNum}-t2`,
            title: copy.t2(sound),
            description: copy.d2,
            durationMinutes: 4,
            targetModule: 'talaffuz',
            targetSound: sound,
            completed: false,
          },
          {
            id: `plan-d${dayNum}-t3`,
            title: copy.t3(sound),
            description: copy.d3,
            durationMinutes: 3,
            targetModule: thirdModule,
            targetSound: sound,
            completed: false,
          },
        ],
      };
    });

    return {
      generatedAt: new Date().toISOString(),
      lang,
      focusSounds: sounds,
      summary: copy.summary,
      source: 'clinical-engine' as const,
      days,
    };
  }

  async generatePersonalPlan14Day(body: Record<string, any>) {
    const resolvedLang = resolveAppLanguage(body?.lang);
    const studentName =
      typeof body?.studentName === 'string' && body.studentName.trim()
        ? body.studentName.trim().slice(0, 60)
        : 'Notiq';
    const rawWeakSounds = Array.isArray(body?.weakSounds)
      ? body.weakSounds
          .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s: string) => s.trim().slice(0, 8))
          .slice(0, 6)
      : [];
    const diagnosticScore =
      typeof body?.diagnosticScore === 'number' && Number.isFinite(body.diagnosticScore)
        ? Math.max(0, Math.min(100, Math.round(body.diagnosticScore)))
        : null;

    const fallback = this.buildClinicalFallbackPlan14Day(
      resolvedLang,
      studentName,
      rawWeakSounds
    );

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return { plan: fallback };
    }

    const langInstructionMap: Record<AppLanguage, string> = {
      uz: 'Respond strictly in modern Uzbek Latin script.',
      ru: 'Respond strictly in Russian.',
      en: 'Respond strictly in English.',
      kaa: 'Respond strictly in Karakalpak Cyrillic script (Қ, Ғ, Ң, Ҳ, Ә, Ө, Ү, Ы). Never use Latin script.',
    };

    try {
      const ai = this.getClient();
      const prompt = [
        `You are a certified pediatric speech-language pathologist designing a 14-day home therapy plan for a child named "${studentName}".`,
        `Target focus sounds: ${fallback.focusSounds.join(', ')}.`,
        diagnosticScore !== null ? `Latest diagnostic score: ${diagnosticScore}%.` : '',
        langInstructionMap[resolvedLang],
        `Create exactly 14 progressive days (Day 1 to Day 14). Each day must have exactly 3 short practical tasks (2-5 min each) mapped to one of these targetModule values: "artikulyatsiya", "talaffuz", "tez_aytish", "hikoyachalar", "tovush", "gap".`,
        `Keep titles concise (under 65 chars) and child/parent friendly.`,
      ]
        .filter(Boolean)
        .join('\n');

      const planResponseSchema = {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.INTEGER },
                theme: { type: Type.STRING },
                focusSound: { type: Type.STRING },
                tip: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      durationMinutes: { type: Type.INTEGER },
                      targetModule: { type: Type.STRING },
                      targetSound: { type: Type.STRING },
                    },
                    required: ['title', 'description', 'durationMinutes', 'targetModule'],
                  },
                },
              },
              required: ['day', 'theme', 'focusSound', 'tip', 'tasks'],
            },
          },
        },
        required: ['summary', 'days'],
      };

      const runWithTimeout = async <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          return await Promise.race([
            promise,
            new Promise<T>((_resolve, reject) => {
              timer = setTimeout(
                () => reject(new Error(`Gemini request timed out after ${timeoutMs}ms`)),
                timeoutMs
              );
            }),
          ]);
        } finally {
          if (timer) clearTimeout(timer);
        }
      };

      let rawText = '';
      try {
        const primaryResponse = await runWithTimeout(
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: planResponseSchema,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          }),
          35_000
        );
        rawText = (primaryResponse.text || '').trim();
      } catch (primaryErr: any) {
        if (isNonRetryableGeminiError(primaryErr)) {
          throw primaryErr;
        }
        console.warn(
          '[Gemini Personal Plan] gemini-4-hydrogen busy/slow, retrying with gemini-3.1-flash-lite:',
          primaryErr?.message || primaryErr
        );
        const fallbackResponse = await runWithTimeout(
          ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: planResponseSchema,
            },
          }),
          25_000
        );
        rawText = (fallbackResponse.text || '').trim();
      }

      const parsed = JSON.parse(rawText || '{}');
      const allowedModules = new Set([
        'artikulyatsiya',
        'talaffuz',
        'tez_aytish',
        'hikoyachalar',
        'tovush',
        'gap',
      ]);

      if (Array.isArray(parsed?.days) && parsed.days.length >= 14) {
        const sanitizedDays = parsed.days.slice(0, 14).map((d: any, idx: number) => {
          const dayNum = idx + 1;
          const focusSound =
            typeof d?.focusSound === 'string' && d.focusSound.trim()
              ? d.focusSound.trim().slice(0, 10)
              : fallback.focusSounds[idx % fallback.focusSounds.length];
          const tasksRaw = Array.isArray(d?.tasks) && d.tasks.length > 0 ? d.tasks.slice(0, 4) : fallback.days[idx].tasks;
          return {
            day: dayNum,
            theme: String(d?.theme || fallback.days[idx].theme).slice(0, 100),
            focusSound,
            tip: String(d?.tip || fallback.days[idx].tip).slice(0, 220),
            tasks: tasksRaw.map((task: any, tIdx: number) => ({
              id: `plan-d${dayNum}-t${tIdx + 1}`,
              title: String(task?.title || fallback.days[idx].tasks[tIdx % 3].title).slice(0, 100),
              description: String(task?.description || '').slice(0, 240),
              durationMinutes: Math.max(
                2,
                Math.min(15, Number(task?.durationMinutes) || 3)
              ),
              targetModule: allowedModules.has(String(task?.targetModule))
                ? String(task.targetModule)
                : 'talaffuz',
              targetSound:
                typeof task?.targetSound === 'string' && task.targetSound.trim()
                  ? task.targetSound.trim().slice(0, 10)
                  : focusSound,
              completed: false,
            })),
          };
        });

        return {
          plan: {
            generatedAt: new Date().toISOString(),
            lang: resolvedLang,
            focusSounds: fallback.focusSounds,
            summary: String(parsed?.summary || fallback.summary).slice(0, 340),
            source: 'gemini' as const,
            days: sanitizedDays,
          },
        };
      }
    } catch (err: any) {
      console.warn('[Gemini Personal Plan] Using clinical engine fallback:', err?.message || err);
    }

    return { plan: fallback };
  }
}


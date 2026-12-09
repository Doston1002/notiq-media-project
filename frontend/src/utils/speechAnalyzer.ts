/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Real-time client acoustic analyzer (Web Audio API AnalyserNode math)
 * and server-side Gemini Uzbek pronunciation evaluation client helper.
 */

import { resolveApiUrl } from './apiBase';
import i18n, { AppLanguage, getCurrentLanguage, getLanguageOption } from '../i18n';
import { AiApiError, parseAiErrorResponse } from './aiError';

export type LiveSpeechStatusKey = 'idle' | 'quiet' | 'good' | 'clear' | 'loud';

export interface LiveSpeechMetrics {
  /** Normalized loudness percentage (0–100) */
  volumePercent: number;
  /** Speech-band clarity & signal stability percentage (0–100) */
  clarityPercent: number;
  /** Whether active human speech is currently detected */
  isSpeaking: boolean;
  /** Semantic status code */
  statusKey: LiveSpeechStatusKey;
  /** Child-friendly Uzbek status text paired with visual color */
  statusLabel: string;
}

export interface SpeechSummaryMetrics {
  peakVolume: number;
  averageVolume: number;
  averageClarity: number;
  activeSpeechRatio: number;
  spokenDurationMs: number;
}

export interface PronunciationEvaluation {
  transcript: string;
  matchScore: number;
  clarityScore: number;
  clarityFeedback: string;
  pronunciationScore: number;
  pronunciationFeedback: string;
  isSuccess: boolean;
  praise: string;
  tip: string;
  targetSoundNote: string;
  spokenFeedbackText: string;
  feedbackAudioBase64?: string;
  feedbackAudioMimeType?: string;
  locale?: string;
  modelUsed?: string;
}

export function getIdleSpeechMetrics(): LiveSpeechMetrics {
  return {
    volumePercent: 0,
    clarityPercent: 0,
    isSpeaking: false,
    statusKey: 'idle',
    statusLabel: i18n.t('talaffuz.speechStatus.idle'),
  };
}

export const IDLE_SPEECH_METRICS: LiveSpeechMetrics = {
  volumePercent: 0,
  clarityPercent: 0,
  isSpeaking: false,
  statusKey: 'idle',
  statusLabel: 'Kutilmoqda',
};

/**
 * Analyzes a single Web Audio API time-domain + frequency-domain frame
 * to compute live voice loudness, speech-band clarity (300Hz–3400Hz), and Uzbek status.
 */
export function analyzeAudioFrame(
  timeData: Uint8Array,
  freqData: Uint8Array,
  sampleRate: number
): LiveSpeechMetrics {
  // 1. RMS amplitude in time domain
  let sumSquares = 0;
  let zeroCrossings = 0;
  let prevSample = (timeData[0] - 128) / 128;

  for (let i = 0; i < timeData.length; i++) {
    const sample = (timeData[i] - 128) / 128;
    sumSquares += sample * sample;
    if ((sample >= 0 && prevSample < 0) || (sample < 0 && prevSample >= 0)) {
      zeroCrossings += 1;
    }
    prevSample = sample;
  }

  const rms = Math.sqrt(sumSquares / Math.max(1, timeData.length));
  // Boost gently for laptop/phone mics so normal child speech maps nicely to 35%–85%
  const volumePercent = Math.min(100, Math.round(Math.pow(Math.min(1, rms * 3.8), 0.78) * 100));

  // 2. Speech-band (300Hz–3400Hz) energy ratio vs full spectrum
  const binCount = freqData.length;
  const nyquist = sampleRate / 2;
  const hzPerBin = nyquist / Math.max(1, binCount);

  const lowBin = Math.max(1, Math.floor(280 / hzPerBin));
  const highBin = Math.min(binCount - 1, Math.ceil(3500 / hzPerBin));

  let speechBandEnergy = 0;
  let totalEnergy = 0;
  let speechPeak = 0;

  for (let i = 1; i < binCount; i++) {
    const mag = freqData[i];
    totalEnergy += mag;
    if (i >= lowBin && i <= highBin) {
      speechBandEnergy += mag;
      if (mag > speechPeak) speechPeak = mag;
    }
  }

  const isSpeaking = volumePercent >= 12 && speechPeak >= 24;

  // Clarity combines: speech-band focus ratio + healthy vocal peak + reasonable zero-crossing rate
  const speechRatio = totalEnergy > 20 ? speechBandEnergy / totalEnergy : 0;
  const zcr = zeroCrossings / Math.max(1, timeData.length);
  // Typical voiced speech has moderate ZCR (0.02–0.28); harsh clipping/static has extreme ZCR
  const zcrPenalty = zcr > 0.42 ? 0.75 : 1;

  const rawClarity = isSpeaking
    ? Math.min(
        100,
        Math.round(
          (speechRatio * 68 + Math.min(1, speechPeak / 170) * 32) * zcrPenalty
        )
      )
    : Math.round(speechRatio * 20);

  const clarityPercent = Math.max(0, Math.min(100, rawClarity));

  let statusKey: LiveSpeechStatusKey = 'quiet';

  if (volumePercent < 10) {
    statusKey = 'quiet';
  } else if (volumePercent >= 90) {
    statusKey = 'loud';
  } else if (clarityPercent >= 62 && volumePercent >= 26) {
    statusKey = 'clear';
  } else {
    statusKey = 'good';
  }

  const statusLabel = i18n.t(`talaffuz.speechStatus.${statusKey}`);

  return {
    volumePercent,
    clarityPercent,
    isSpeaking,
    statusKey,
    statusLabel,
  };
}

/**
 * Converts a recorded audio Blob to pure base64 payload (without data URL prefix).
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Ovoz faylini o‘qishda xatolik yuz berdi'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Calls server-side Gemini pronunciation evaluation endpoint.
 * Propagates real HTTP/API errors without fabricating fallback scores.
 */
export async function requestPronunciationEvaluation(params: {
  audioBlob: Blob;
  targetPhrase: string;
  targetSound?: string;
  levelTitle?: string;
  acousticSummary?: SpeechSummaryMetrics | null;
  includeAudioFeedback?: boolean;
  lang?: AppLanguage;
}): Promise<PronunciationEvaluation> {
  const audioBase64 = await blobToBase64(params.audioBlob);
  const mimeType = params.audioBlob.type || 'audio/webm';
  const activeLang = params.lang || getCurrentLanguage();
  const locale = getLanguageOption(activeLang).locale;

  let response: Response;
  try {
    response = await fetch(resolveApiUrl('/api/gemini/evaluate-pronunciation'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audioBase64,
        mimeType,
        targetPhrase: params.targetPhrase,
        targetSound: params.targetSound,
        levelTitle: params.levelTitle,
        acousticSummary: params.acousticSummary,
        includeAudioFeedback: params.includeAudioFeedback ?? false,
        lang: activeLang,
        locale,
      }),
    });
  } catch (networkErr) {
    throw new AiApiError(parseAiErrorResponse({ rawError: networkErr }, activeLang));
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AiApiError(
      parseAiErrorResponse({ httpStatus: response.status, data }, activeLang)
    );
  }

  return data as PronunciationEvaluation;
}

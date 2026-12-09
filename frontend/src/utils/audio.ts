/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Web Audio API sound effects + Unified 4-Language ('uz-UZ', 'ru-RU', 'en-US', 'kaa-UZ') Gemini AI TTS Engine
import {
  normalizeSpeechTextForLang,
  UzbekIntonationProfile,
  UzbekSpeechOptions,
} from './uzbekSpeech';
import { resolveApiUrl } from './apiBase';
import {
  AppLanguage,
  getCurrentLanguage,
  getLanguageOption,
  resolveAppLanguage,
} from '../i18n';

const CLIENT_TTS_CACHE_MAX = 180;

export interface SpeechCallbacks {
  onEnd?: () => void;
  onStart?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onAutoplayBlocked?: () => void;
  onError?: () => void;
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private activeAudio: HTMLAudioElement | null = null;
  private activeAbortController: AbortController | null = null;
  private activeOnEnd: (() => void) | null = null;
  private playbackToken: number = 0;
  private blobUrlCache: Map<string, string> = new Map();
  private ttsCooldownUntil: number = 0;

  constructor() {
    // Lazy initialize AudioContext on user gesture
  }

  private getContext(): AudioContext | null {
    if (!this.soundEnabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopSpeaking();
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  // Play happy success chime (C5 - E5 - G5 - C6)
  public playSuccessSound() {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.35);
    });
  }

  // Gentle encouraging boing for retry
  public playRetrySound() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  }

  // Pop sound when clicking a syllable or word tile
  public playPopSound() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  }

  // Fanfare when a full module or diagnostic test is completed
  public playFanfareSound() {
    const ctx = this.getContext();
    if (!ctx) return;

    const chords = [
      { freqs: [523.25, 659.25], time: 0, dur: 0.2 },
      { freqs: [587.33, 698.46], time: 0.2, dur: 0.2 },
      { freqs: [659.25, 783.99], time: 0.4, dur: 0.25 },
      { freqs: [783.99, 1046.5], time: 0.65, dur: 0.6 },
    ];

    chords.forEach((chord) => {
      chord.freqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + chord.time);

        gain.gain.setValueAtTime(0.15, ctx.currentTime + chord.time);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + chord.time + chord.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + chord.time);
        osc.stop(ctx.currentTime + chord.time + chord.dur);
      });
    });
  }

  // Stop any currently playing AI TTS or fallback speech synthesis
  public stopSpeaking() {
    this.playbackToken += 1;

    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }

    if (this.activeAudio) {
      try {
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // ignore audio stop errors
      }
      this.activeAudio = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (this.activeOnEnd) {
      const cb = this.activeOnEnd;
      this.activeOnEnd = null;
      cb();
    }
  }

  // Alias for stop
  public stop() {
    this.stopSpeaking();
  }

  // Convenience alias for speakText (uses active app language unless overridden)
  public speakText(
    text: string,
    onEndOrLang?: (() => void) | string,
    onEnd?: () => void,
    intonation: UzbekIntonationProfile = 'word'
  ) {
    const callback = typeof onEndOrLang === 'function' ? onEndOrLang : onEnd;
    const explicitLang = typeof onEndOrLang === 'string' ? resolveAppLanguage(onEndOrLang) : undefined;
    this.speakUzbekWithProfile(
      text,
      { lang: explicitLang, intonation, rate: 0.85 },
      { onEnd: callback }
    );
  }

  // Convenient alias for speech synthesis in active language
  public speakUzbek(
    text: string,
    onEnd?: () => void,
    intonation: UzbekIntonationProfile = 'instruction'
  ) {
    this.speakUzbekWithProfile(
      text,
      { intonation, rate: 0.85 },
      { onEnd }
    );
  }

  private getCachedBlobUrl(key: string): string | undefined {
    const existing = this.blobUrlCache.get(key);
    if (existing) {
      this.blobUrlCache.delete(key);
      this.blobUrlCache.set(key, existing);
    }
    return existing;
  }

  private setCachedBlobUrl(key: string, url: string) {
    if (this.blobUrlCache.size >= CLIENT_TTS_CACHE_MAX) {
      const oldestKey = this.blobUrlCache.keys().next().value;
      if (oldestKey) {
        const oldUrl = this.blobUrlCache.get(oldestKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        this.blobUrlCache.delete(oldestKey);
      }
    }
    this.blobUrlCache.set(key, url);
  }

  private base64ToBlobUrl(base64: string, mimeType: string = 'audio/wav'): string {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  // Play pre-synthesized Gemini WAV audio feedback immediately without an extra network round-trip
  public playBase64Audio(
    base64: string,
    mimeType: string = 'audio/wav',
    callbacks?: SpeechCallbacks,
    options?: { ignoreMute?: boolean }
  ): boolean {
    const { onStart, onEnd, onAutoplayBlocked, onError } = callbacks || {};
    const allowPlayback = Boolean(options?.ignoreMute) || this.soundEnabled;
    if (!allowPlayback || typeof window === 'undefined' || !base64) {
      if (onEnd) onEnd();
      return false;
    }

    this.stopSpeaking();
    const currentToken = this.playbackToken;
    const blobUrl = this.base64ToBlobUrl(base64, mimeType);
    const cleanup = () => {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        // ignore revoke errors
      }
    };

    this.activeOnEnd = () => {
      cleanup();
      if (onEnd) onEnd();
    };

    const audio = new Audio(blobUrl);
    this.activeAudio = audio;

    audio.onplay = () => {
      if (currentToken === this.playbackToken && onStart) {
        onStart();
      }
    };

    audio.onended = () => {
      if (currentToken === this.playbackToken) {
        this.activeAudio = null;
        this.activeOnEnd = null;
        cleanup();
        if (onEnd) onEnd();
      }
    };

    audio.onerror = () => {
      if (currentToken === this.playbackToken) {
        this.activeAudio = null;
        this.activeOnEnd = null;
        cleanup();
        if (onError) onError();
        else if (onEnd) onEnd();
      }
    };

    audio.play().catch((err: unknown) => {
      if (currentToken === this.playbackToken) {
        this.activeAudio = null;
        this.activeOnEnd = null;
        cleanup();
        const errName = (err as { name?: string })?.name;
        if (errName === 'NotAllowedError' && onAutoplayBlocked) {
          onAutoplayBlocked();
        } else if (onError) {
          onError();
        } else if (onEnd) {
          onEnd();
        }
      }
    });

    return true;
  }

  // Fallback browser TTS localized to active language if Gemini TTS is temporarily unavailable
  private speakWithBrowserFallback(
    cleanText: string,
    rate: number,
    token: number,
    lang: AppLanguage,
    locale: string,
    onEnd?: () => void,
    onStart?: () => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (token === this.playbackToken) {
        this.activeOnEnd = null;
        if (onEnd) onEnd();
      }
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langOpt = getLanguageOption(lang);
    utterance.lang = locale || langOpt.locale;
    utterance.rate = rate;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    let matchedVoice: SpeechSynthesisVoice | undefined;
    for (const candidate of langOpt.browserSpeechLangs) {
      const lower = candidate.toLowerCase();
      matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === lower) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lower.split('-')[0]));
      if (matchedVoice) break;
    }
    if (!matchedVoice && lang === 'uz') {
      matchedVoice =
        voices.find((v) => v.name.toLowerCase().includes('uzbek')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    } else if (!matchedVoice && lang === 'kaa') {
      matchedVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('kk')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      if (token === this.playbackToken && onStart) onStart();
    };
    utterance.onend = () => {
      if (token === this.playbackToken) {
        this.activeOnEnd = null;
        if (onEnd) onEnd();
      }
    };
    utterance.onerror = () => {
      if (token === this.playbackToken) {
        this.activeOnEnd = null;
        if (onEnd) onEnd();
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  // Exercise-aware 4-Language AI Speech Engine with intonation profiles
  public speakUzbekWithProfile(
    text: string,
    options?: UzbekSpeechOptions,
    callbacks?: SpeechCallbacks
  ) {
    const rate = options?.rate ?? 0.85;
    const activeLang: AppLanguage = options?.lang
      ? resolveAppLanguage(options.lang)
      : getCurrentLanguage();
    const locale = options?.locale ?? getLanguageOption(activeLang).locale;
    const intonation: UzbekIntonationProfile = options?.intonation ?? 'instruction';
    const targetSound = options?.targetSound?.trim() || undefined;
    const { onEnd, onStart, onLoadingChange } = callbacks || {};

    if (!this.soundEnabled || typeof window === 'undefined') {
      if (onLoadingChange) onLoadingChange(false);
      if (onEnd) onEnd();
      return;
    }

    const cleanText = normalizeSpeechTextForLang(text, activeLang);
    if (!cleanText) {
      if (onLoadingChange) onLoadingChange(false);
      if (onEnd) onEnd();
      return;
    }

    // Cancel any ongoing audio/request cleanly
    this.stopSpeaking();
    const currentToken = this.playbackToken;
    this.activeOnEnd = onEnd || null;

    const rateBucket = Math.round(Math.max(0.65, Math.min(1.25, rate)) * 10) / 10;
    const cacheKey = `${activeLang}|${locale}|${intonation}|${targetSound || ''}|${rateBucket}|${cleanText}`;

    const playBlobUrl = (blobUrl: string) => {
      if (currentToken !== this.playbackToken) return;
      const audio = new Audio(blobUrl);
      this.activeAudio = audio;

      audio.onplay = () => {
        if (currentToken === this.playbackToken) {
          if (onLoadingChange) onLoadingChange(false);
          if (onStart) onStart();
        }
      };

      audio.onended = () => {
        if (currentToken === this.playbackToken) {
          this.activeAudio = null;
          this.activeOnEnd = null;
          if (onLoadingChange) onLoadingChange(false);
          if (onEnd) onEnd();
        }
      };

      audio.onerror = () => {
        if (currentToken === this.playbackToken) {
          this.activeAudio = null;
          if (onLoadingChange) onLoadingChange(false);
          this.speakWithBrowserFallback(cleanText, rate, currentToken, activeLang, locale, onEnd, onStart);
        }
      };

      audio.play().catch(() => {
        if (currentToken === this.playbackToken) {
          this.activeAudio = null;
          if (onLoadingChange) onLoadingChange(false);
          this.speakWithBrowserFallback(cleanText, rate, currentToken, activeLang, locale, onEnd, onStart);
        }
      });
    };

    // 1. Instant playback from client cache if previously synthesized with same language & profile
    const cachedUrl = this.getCachedBlobUrl(cacheKey);
    if (cachedUrl) {
      if (onLoadingChange) onLoadingChange(false);
      playBlobUrl(cachedUrl);
      return;
    }

    // 1b. If server Gemini TTS recently returned 402/403/429, immediately use browser speech synthesis during cooldown
    if (Date.now() < this.ttsCooldownUntil) {
      if (onLoadingChange) onLoadingChange(false);
      this.speakWithBrowserFallback(cleanText, rate, currentToken, activeLang, locale, onEnd, onStart);
      return;
    }

    // 2. Request native AI WAV audio from server-side Gemini 3.8 TTS
    const controller = new AbortController();
    this.activeAbortController = controller;
    if (onLoadingChange) onLoadingChange(true);

    fetch(resolveApiUrl('/api/gemini/tts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        rate: rateBucket,
        lang: activeLang,
        locale,
        intonation,
        ...(targetSound ? { targetSound } : {}),
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 402 || res.status === 403 || res.status === 429) {
            this.ttsCooldownUntil = Date.now() + 60_000;
          }
          throw new Error(`TTS HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (currentToken !== this.playbackToken) return;
        this.activeAbortController = null;
        if (!data?.audioBase64) {
          throw new Error('Empty TTS audio payload');
        }
        const blobUrl = this.base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        this.setCachedBlobUrl(cacheKey, blobUrl);
        playBlobUrl(blobUrl);
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || currentToken !== this.playbackToken) {
          if (onLoadingChange) onLoadingChange(false);
          return;
        }
        this.activeAbortController = null;
        if (onLoadingChange) onLoadingChange(false);
        this.speakWithBrowserFallback(cleanText, rate, currentToken, activeLang, locale, onEnd, onStart);
      });
  }

  // Primary Multi-Language AI Speech Engine (backward-compatible signature)
  public speak(
    text: string,
    rate: number = 0.85,
    onEnd?: () => void,
    onStart?: () => void,
    onLoadingChange?: (loading: boolean) => void,
    options?: Omit<UzbekSpeechOptions, 'rate'>
  ) {
    this.speakUzbekWithProfile(
      text,
      {
        lang: options?.lang,
        locale: options?.locale,
        intonation: options?.intonation ?? 'instruction',
        targetSound: options?.targetSound,
        rate,
      },
      { onEnd, onStart, onLoadingChange }
    );
  }
}

export const audioManager = new AudioManager();

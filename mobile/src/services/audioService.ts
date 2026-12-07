import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { AppLanguage } from '../types';

const SPEECH_LOCALE_BY_LANG: Record<AppLanguage, string> = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
  kaa: 'kk-KZ',
};

export interface RecordedAudioResult {
  uri: string;
  durationSec: number;
}

export interface AudioPlaybackProgress {
  positionMs: number;
  durationMs: number;
  isPlaying: boolean;
}

export interface RecordingLiveStatus {
  durationMs: number;
  meteringDb?: number;
  /** Normalized microphone input level in [0..1] for live waveform visualization */
  level: number;
  isRecording: boolean;
  isPaused: boolean;
}

export interface StartRecordingOptions {
  onStatus?: (status: RecordingLiveStatus) => void;
  updateIntervalMs?: number;
}

function normalizeMeteringDb(db?: number): number {
  if (typeof db !== 'number' || !Number.isFinite(db)) return 0;
  // Typical expo-av dBFS speech range is roughly -55dB (quiet) to -2dB (loud)
  const clamped = Math.max(-55, Math.min(-2, db));
  const linear = (clamped + 55) / 53;
  return Math.max(0.06, Math.min(1, Math.pow(linear, 0.85)));
}

class MobileAudioService {
  private recording: Audio.Recording | null = null;
  private sound: Audio.Sound | null = null;
  private isRecordingPaused = false;
  private lastDurationMs = 0;
  private recordingSessionId = 0;
  private onRecordingStatus: ((status: RecordingLiveStatus) => void) | null = null;

  speak(text: string, langOrCallback?: AppLanguage | (() => void), onDone?: () => void) {
    const lang: AppLanguage =
      typeof langOrCallback === 'string' ? langOrCallback : 'uz';
    const doneCb = typeof langOrCallback === 'function' ? langOrCallback : onDone;
    const locale = SPEECH_LOCALE_BY_LANG[lang] || 'uz-UZ';
    const fallbackLocale = lang === 'kaa' ? 'ru-RU' : lang === 'uz' ? 'tr-TR' : 'en-US';

    Speech.stop();
    Speech.speak(text, {
      language: locale,
      pitch: 1.04,
      rate: 0.9,
      onDone: doneCb,
      onError: () => {
        Speech.speak(text, {
          language: fallbackLocale,
          pitch: 1.04,
          rate: 0.9,
          onDone: doneCb,
        });
      },
    });
  }

  stopSpeech() {
    Speech.stop();
  }

  async requestPermission(): Promise<boolean> {
    const { granted } = await Audio.requestPermissionsAsync();
    return granted;
  }

  async startRecording(
    optionsOrCallback?: StartRecordingOptions | ((status: RecordingLiveStatus) => void)
  ): Promise<boolean> {
    try {
      const hasPermission = await this.requestPermission();
      if (!hasPermission) return false;

      // Ensure any active playback or stale recording is cleanly released first
      await this.stopAudio();
      if (this.recording) {
        await this.cancelRecording();
      }

      const onStatus =
        typeof optionsOrCallback === 'function'
          ? optionsOrCallback
          : optionsOrCallback?.onStatus;
      const updateIntervalMs =
        typeof optionsOrCallback === 'object' && optionsOrCallback?.updateIntervalMs
          ? optionsOrCallback.updateIntervalMs
          : 120;

      const sessionId = ++this.recordingSessionId;
      this.isRecordingPaused = false;
      this.lastDurationMs = 0;
      this.onRecordingStatus = onStatus ?? null;

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recordingOptions: Audio.RecordingOptions = {
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      };

      const { recording } = await Audio.Recording.createAsync(
        recordingOptions,
        (status) => {
          if (this.recordingSessionId !== sessionId) return;
          const durationMs =
            typeof status.durationMillis === 'number' && status.durationMillis >= 0
              ? status.durationMillis
              : this.lastDurationMs;
          this.lastDurationMs = durationMs;

          const meteringDb =
            typeof status.metering === 'number' && Number.isFinite(status.metering)
              ? status.metering
              : undefined;
          const paused = this.isRecordingPaused;
          const isActivelyRecording = Boolean(status.isRecording) && !paused;

          this.onRecordingStatus?.({
            durationMs,
            meteringDb,
            level: isActivelyRecording ? normalizeMeteringDb(meteringDb) : 0,
            isRecording: isActivelyRecording,
            isPaused: paused,
          });
        },
        updateIntervalMs
      );
      if (this.recordingSessionId !== sessionId) {
        await recording.stopAndUnloadAsync().catch(() => {});
        return false;
      }
      this.recording = recording;
      return true;
    } catch (err) {
      console.warn('Failed to start recording:', err);
      this.recordingSessionId++;
      this.onRecordingStatus = null;
      this.isRecordingPaused = false;
      this.lastDurationMs = 0;
      await this.resetAudioModeForPlayback();
      return false;
    }
  }

  async pauseRecording(): Promise<boolean> {
    const active = this.recording;
    if (!active) return false;
    if (this.isRecordingPaused) return true;
    try {
      await active.pauseAsync();
      this.isRecordingPaused = true;
      this.onRecordingStatus?.({
        durationMs: this.lastDurationMs,
        level: 0,
        isRecording: false,
        isPaused: true,
      });
      return true;
    } catch (err) {
      console.warn('Failed to pause recording:', err);
      return false;
    }
  }

  async resumeRecording(): Promise<boolean> {
    const active = this.recording;
    if (!active) return false;
    if (!this.isRecordingPaused) return true;
    try {
      await active.startAsync();
      this.isRecordingPaused = false;
      this.onRecordingStatus?.({
        durationMs: this.lastDurationMs,
        level: 0.12,
        isRecording: true,
        isPaused: false,
      });
      return true;
    } catch (err) {
      console.warn('Failed to resume recording:', err);
      return false;
    }
  }

  async stopRecordingWithMeta(): Promise<RecordedAudioResult | null> {
    try {
      const active = this.recording;
      if (!active) return null;
      const fallbackDurationMs = this.lastDurationMs;
      this.recordingSessionId++;
      this.recording = null;
      this.onRecordingStatus = null;
      this.isRecordingPaused = false;
      this.lastDurationMs = 0;

      try {
        active.setOnRecordingStatusUpdate(null);
      } catch {
        // ignore callback detachment errors
      }

      let durationSec =
        fallbackDurationMs > 0
          ? Math.max(1, Math.min(60, Math.round(fallbackDurationMs / 1000)))
          : 1;
      try {
        const status = await active.getStatusAsync();
        if (typeof status.durationMillis === 'number' && status.durationMillis > 0) {
          durationSec = Math.max(1, Math.min(60, Math.round(status.durationMillis / 1000)));
        }
      } catch {
        // fallback to lastDurationMs; caller may also refine with elapsed timer
      }

      await active.stopAndUnloadAsync();
      const uri = active.getURI();
      await this.resetAudioModeForPlayback();

      if (!uri) return null;
      return { uri, durationSec };
    } catch (err) {
      console.warn('Failed to stop recording:', err);
      this.recordingSessionId++;
      this.recording = null;
      this.onRecordingStatus = null;
      this.isRecordingPaused = false;
      this.lastDurationMs = 0;
      await this.resetAudioModeForPlayback();
      return null;
    }
  }

  async stopRecording(): Promise<string | null> {
    const result = await this.stopRecordingWithMeta();
    return result ? result.uri : null;
  }

  async cancelRecording(): Promise<void> {
    const active = this.recording;
    this.recordingSessionId++;
    this.recording = null;
    this.onRecordingStatus = null;
    this.isRecordingPaused = false;
    this.lastDurationMs = 0;
    if (active) {
      try {
        active.setOnRecordingStatusUpdate(null);
      } catch {
        // ignore
      }
      try {
        await active.stopAndUnloadAsync();
      } catch {
        // ignore if already unloaded
      }
    }
    await this.resetAudioModeForPlayback();
  }

  private async resetAudioModeForPlayback(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });
    } catch {
      // ignore audio mode reset errors on unsupported platforms
    }
  }

  async readRecordingAsBase64(
    uri: string
  ): Promise<{ base64: string; mimeType: string; dataUrl: string } | null> {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const rawType = (blob.type || '').toLowerCase();
      const lowerUri = uri.toLowerCase();

      // Normalize to backend-allowlisted audio MIME types
      let mimeType = 'audio/mp4';
      if (rawType.includes('webm') || lowerUri.endsWith('.webm')) mimeType = 'audio/webm';
      else if (rawType.includes('ogg') || lowerUri.endsWith('.ogg')) mimeType = 'audio/ogg';
      else if (rawType.includes('wav') || lowerUri.endsWith('.wav')) mimeType = 'audio/wav';
      else if (rawType.includes('mpeg') || rawType.includes('mp3') || lowerUri.endsWith('.mp3'))
        mimeType = 'audio/mpeg';
      else if (rawType.includes('aac') || lowerUri.endsWith('.aac')) mimeType = 'audio/aac';
      else if (rawType.includes('x-m4a')) mimeType = 'audio/x-m4a';
      else if (rawType.includes('m4a') || lowerUri.endsWith('.m4a')) mimeType = 'audio/m4a';
      else if (rawType.includes('3gpp') || lowerUri.endsWith('.3gp')) mimeType = 'audio/3gpp';

      const rawDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Failed to encode audio blob'));
          }
        };
        reader.onerror = () => reject(new Error('FileReader error'));
        reader.readAsDataURL(blob);
      });

      const commaIdx = rawDataUrl.indexOf(',');
      const base64 = commaIdx >= 0 ? rawDataUrl.slice(commaIdx + 1) : rawDataUrl;
      if (!base64) return null;

      return {
        base64,
        mimeType,
        dataUrl: `data:${mimeType};base64,${base64}`,
      };
    } catch (err) {
      console.warn('Failed to convert recording to base64:', err);
      return null;
    }
  }

  async playAudio(
    uri: string,
    onFinished?: () => void,
    onProgress?: (progress: AudioPlaybackProgress) => void
  ): Promise<boolean> {
    try {
      await this.resetAudioModeForPlayback();
      await this.stopAudio();

      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true, progressUpdateIntervalMillis: 250 }
      );
      this.sound = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!status.isLoaded) return;
        onProgress?.({
          positionMs: status.positionMillis || 0,
          durationMs: status.durationMillis || 0,
          isPlaying: status.isPlaying,
        });
        if (status.didJustFinish) {
          onFinished?.();
        }
      });
      return true;
    } catch (err) {
      console.warn('Failed to play audio:', err);
      onFinished?.();
      return false;
    }
  }

  async stopAudio(): Promise<void> {
    const current = this.sound;
    this.sound = null;
    if (!current) return;
    try {
      await current.stopAsync();
    } catch {
      // ignore
    }
    try {
      await current.unloadAsync();
    } catch {
      // ignore
    }
  }
}

export const mobileAudioService = new MobileAudioService();

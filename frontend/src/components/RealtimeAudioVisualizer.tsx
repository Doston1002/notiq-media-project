'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Mic, Volume2, Waves, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  analyzeAudioFrame,
  IDLE_SPEECH_METRICS,
  LiveSpeechMetrics,
  SpeechSummaryMetrics,
} from '../utils/speechAnalyzer';

interface WavePoint {
  amplitude: number; // 0..1 normalized wave height
  clarity: number; // 0..1 clarity factor
  isSpeaking: boolean;
  statusKey: LiveSpeechMetrics['statusKey'];
}

interface RealtimeAudioVisualizerProps {
  mediaStream: MediaStream | null;
  isRecording: boolean;
  recordingSeconds: number;
  maxSeconds: number;
  targetPhrase: string;
  targetSound?: string;
  compact?: boolean;
  resetSignal?: string | number;
  onSummaryReady?: (summary: SpeechSummaryMetrics) => void;
}

const HISTORY_CAPACITY = 160;

export const RealtimeAudioVisualizer: React.FC<RealtimeAudioVisualizerProps> = ({
  mediaStream,
  isRecording,
  recordingSeconds,
  maxSeconds,
  targetPhrase,
  targetSound,
  compact = false,
  resetSignal,
  onSummaryReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const historyRef = useRef<WavePoint[]>([]);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const onSummaryReadyRef = useRef(onSummaryReady);
  onSummaryReadyRef.current = onSummaryReady;

  const [metrics, setMetrics] = useState<LiveSpeechMetrics>(IDLE_SPEECH_METRICS);
  const [hasFrozenTrace, setHasFrozenTrace] = useState(false);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: compact ? 116 : 156,
  });

  // Reset frozen trace & waveform history when moving to a new exercise/word
  useEffect(() => {
    historyRef.current = [];
    setHasFrozenTrace(false);
    setMetrics(IDLE_SPEECH_METRICS);
  }, [resetSignal]);

  // Keep canvas width synced with full container width
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targetHeight = compact ? 116 : 156;
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0) {
        setCanvasSize({ width: Math.floor(rect.width), height: targetHeight });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [compact]);

  // Helper to paint the scrolling right-to-left ribbon onto the canvas
  const drawWaveform = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    points: WavePoint[],
    recording: boolean,
    idlePhase: number,
    reducedMotion: boolean
  ) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (ctx.canvas.width !== Math.floor(width * dpr) || ctx.canvas.height !== Math.floor(height * dpr)) {
      ctx.canvas.width = Math.floor(width * dpr);
      ctx.canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Deep contrast acoustic stage background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.5, '#131f38');
    bgGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const midY = height / 2;
    const maxAmp = height * 0.42;

    // 2. Subtle acoustic guide lines (zero baseline + optimal speech envelope band)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.05)';
    ctx.fillRect(0, midY - maxAmp * 0.68, width, maxAmp * 1.36);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(0, midY - maxAmp * 0.68);
    ctx.lineTo(width, midY - maxAmp * 0.68);
    ctx.moveTo(0, midY + maxAmp * 0.68);
    ctx.lineTo(width, midY + maxAmp * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);

    // Center zero line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    // 3. Idle breathing baseline when no points have been recorded yet
    if (points.length < 2) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 4) {
        const wave = reducedMotion
          ? 0
          : Math.sin((x / width) * Math.PI * 3 - idlePhase) * 4.5 * Math.sin((x / width) * Math.PI);
        const y = midY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 4. Right-to-left scrolling ribbon geometry (newest point enters from right edge)
    const count = points.length;
    const stepX = width / (HISTORY_CAPACITY - 1);
    const startX = width - (count - 1) * stepX;

    const getColorForPoint = (p: WavePoint, alpha: number) => {
      if (p.statusKey === 'clear') return `rgba(52, 211, 153, ${alpha})`; // emerald-400
      if (p.statusKey === 'loud') return `rgba(251, 146, 60, ${alpha})`; // orange-400
      if (p.statusKey === 'good') return `rgba(251, 191, 36, ${alpha})`; // amber-400
      return `rgba(148, 163, 184, ${alpha})`; // slate-400
    };

    // Build horizontal multi-stop gradient following the scrolling ribbon segments
    const ribbonFillGrad = ctx.createLinearGradient(0, 0, width, 0);
    const ribbonStrokeGrad = ctx.createLinearGradient(0, 0, width, 0);
    const sampleStops = 12;
    for (let s = 0; s <= sampleStops; s++) {
      const ratio = s / sampleStops;
      const pointIdx = Math.min(count - 1, Math.floor(ratio * (count - 1)));
      const pt = points[pointIdx];
      // Older left tail fades slightly for fluid motion depth
      const edgeFade = 0.25 + 0.75 * Math.pow(ratio, 0.65);
      ribbonFillGrad.addColorStop(ratio, getColorForPoint(pt, 0.34 * edgeFade));
      ribbonStrokeGrad.addColorStop(ratio, getColorForPoint(pt, 0.95 * edgeFade));
    }

    // Outer ambient glow ribbon (filled symmetric silhouette)
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = startX + i * stepX;
      const h = Math.max(2.5, points[i].amplitude * maxAmp);
      const y = midY - h;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        const prevX = startX + (i - 1) * stepX;
        const prevH = Math.max(2.5, points[i - 1].amplitude * maxAmp);
        const cpX = (prevX + x) / 2;
        ctx.quadraticCurveTo(prevX, midY - prevH, cpX, (midY - prevH + y) / 2);
      }
    }
    const lastX = startX + (count - 1) * stepX;
    const lastH = Math.max(2.5, points[count - 1].amplitude * maxAmp);
    ctx.lineTo(lastX, midY - lastH);

    // Mirror bottom half back to left
    for (let i = count - 1; i >= 0; i--) {
      const x = startX + i * stepX;
      const h = Math.max(2.5, points[i].amplitude * maxAmp);
      const y = midY + h;
      if (i === count - 1) {
        ctx.lineTo(x, y);
      } else {
        const nextX = startX + (i + 1) * stepX;
        const nextH = Math.max(2.5, points[i + 1].amplitude * maxAmp);
        const cpX = (nextX + x) / 2;
        ctx.quadraticCurveTo(nextX, midY + nextH, cpX, (midY + nextH + y) / 2);
      }
    }
    ctx.closePath();
    ctx.fillStyle = ribbonFillGrad;
    ctx.fill();

    // Inner bright core ribbon (60% height) for visual depth
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = startX + i * stepX;
      const h = Math.max(1.5, points[i].amplitude * maxAmp * 0.56);
      if (i === 0) ctx.moveTo(x, midY - h);
      else ctx.lineTo(x, midY - h);
    }
    for (let i = count - 1; i >= 0; i--) {
      const x = startX + i * stepX;
      const h = Math.max(1.5, points[i].amplitude * maxAmp * 0.56);
      ctx.lineTo(x, midY + h);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();

    // Crisp top & bottom contour strokes
    ctx.strokeStyle = ribbonStrokeGrad;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = startX + i * stepX;
      const y = midY - Math.max(2.5, points[i].amplitude * maxAmp);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = startX + i * stepX;
      const y = midY + Math.max(2.5, points[i].amplitude * maxAmp);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 5. Active right-edge entry beacon while recording
    if (recording) {
      const newest = points[count - 1];
      const tipX = width - 4;
      const tipRadius = 4 + newest.amplitude * 7;

      const halo = ctx.createRadialGradient(tipX, midY, 1, tipX, midY, tipRadius * 2.5);
      halo.addColorStop(0, getColorForPoint(newest, 0.85));
      halo.addColorStop(1, getColorForPoint(newest, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(tipX, midY, tipRadius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tipX, midY, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Main Web Audio API + 60fps canvas animation lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Not recording: render either frozen trace or gentle idle wave
    if (!isRecording || !mediaStream) {
      let idleAnimId: number | null = null;
      let phase = 0;

      if (historyRef.current.length >= 2) {
        drawWaveform(ctx, canvasSize.width, canvasSize.height, historyRef.current, false, 0, reducedMotion);
      } else if (reducedMotion) {
        drawWaveform(ctx, canvasSize.width, canvasSize.height, [], false, 0, true);
      } else {
        const tickIdle = () => {
          phase += 0.04;
          drawWaveform(ctx, canvasSize.width, canvasSize.height, [], false, phase, false);
          idleAnimId = window.requestAnimationFrame(tickIdle);
        };
        idleAnimId = window.requestAnimationFrame(tickIdle);
      }

      return () => {
        if (idleAnimId !== null) window.cancelAnimationFrame(idleAnimId);
      };
    }

    // Active recording: wire MediaStream -> AudioContext -> AnalyserNode
    historyRef.current = [];
    setHasFrozenTrace(false);

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const audioCtx = new AudioCtx();
    audioCtxRef.current = audioCtx;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const source = audioCtx.createMediaStreamSource(mediaStream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser);

    const timeData = new Uint8Array(analyser.fftSize);
    const freqData = new Uint8Array(analyser.frequencyBinCount);

    let lastHudUpdate = 0;
    let lastSamplePush = 0;
    let smoothedAmp = 0.05;

    // Accumulators for end-of-recording acoustic summary
    let frameCount = 0;
    let speakingFrames = 0;
    let peakVolume = 0;
    let volumeSum = 0;
    let claritySum = 0;
    let speakingClarityFrames = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      analyser.getByteTimeDomainData(timeData);
      analyser.getByteFrequencyData(freqData);

      const frame = analyzeAudioFrame(timeData, freqData, audioCtx.sampleRate);

      frameCount += 1;
      volumeSum += frame.volumePercent;
      if (frame.volumePercent > peakVolume) peakVolume = frame.volumePercent;
      if (frame.isSpeaking) {
        speakingFrames += 1;
        claritySum += frame.clarityPercent;
        speakingClarityFrames += 1;
      }

      // Smooth amplitude visually so ribbon curves gracefully
      const targetAmp = Math.max(0.05, Math.min(1, frame.volumePercent / 100));
      smoothedAmp = smoothedAmp * 0.65 + targetAmp * 0.35;

      // Push a new wave sample every ~28ms (~35 samples/sec -> ~4.5s visible scrolling window)
      if (now - lastSamplePush >= (reducedMotion ? 85 : 28)) {
        lastSamplePush = now;
        historyRef.current.push({
          amplitude: smoothedAmp,
          clarity: frame.clarityPercent / 100,
          isSpeaking: frame.isSpeaking,
          statusKey: frame.statusKey,
        });
        if (historyRef.current.length > HISTORY_CAPACITY) {
          historyRef.current.shift();
        }
      }

      drawWaveform(ctx, canvasSize.width, canvasSize.height, historyRef.current, true, 0, reducedMotion);

      // Throttle React HUD updates to ~12Hz for zero jank
      if (now - lastHudUpdate >= 80) {
        lastHudUpdate = now;
        setMetrics(frame);
      }

      rafRef.current = window.requestAnimationFrame(loop);
    };

    rafRef.current = window.requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      try {
        source.disconnect();
        analyser.disconnect();
      } catch {
        // ignore disconnect errors
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }

      const elapsedMs = Math.max(0, Math.round(performance.now() - startTime));
      if (frameCount > 0) {
        setHasFrozenTrace(true);
        const summary: SpeechSummaryMetrics = {
          peakVolume: Math.round(peakVolume),
          averageVolume: Math.round(volumeSum / frameCount),
          averageClarity:
            speakingClarityFrames > 0
              ? Math.round(claritySum / speakingClarityFrames)
              : Math.round(claritySum / Math.max(1, frameCount)),
          activeSpeechRatio: Math.round((speakingFrames / frameCount) * 100),
          spokenDurationMs: elapsedMs,
        };
        if (onSummaryReadyRef.current) {
          onSummaryReadyRef.current(summary);
        }
      }
    };
  }, [isRecording, mediaStream, canvasSize.width, canvasSize.height]);

  const statusTone = (() => {
    if (!isRecording && hasFrozenTrace) {
      return {
        text: 'text-emerald-700',
        bar: 'bg-emerald-500',
        label: 'Yozuv qayd etildi',
        icon: CheckCircle2,
      };
    }
    if (!isRecording) {
      return {
        text: 'text-slate-500',
        bar: 'bg-slate-300',
        label: 'Mikrofon tayyor',
        icon: Mic,
      };
    }
    if (metrics.statusKey === 'clear') {
      return {
        text: 'text-emerald-700',
        bar: 'bg-emerald-500',
        label: metrics.statusLabel,
        icon: CheckCircle2,
      };
    }
    if (metrics.statusKey === 'loud') {
      return {
        text: 'text-orange-700',
        bar: 'bg-orange-500',
        label: metrics.statusLabel,
        icon: AlertCircle,
      };
    }
    if (metrics.statusKey === 'good') {
      return {
        text: 'text-amber-700',
        bar: 'bg-amber-500',
        label: metrics.statusLabel,
        icon: Volume2,
      };
    }
    return {
      text: 'text-rose-700',
      bar: 'bg-rose-400',
      label: metrics.statusLabel,
      icon: Waves,
    };
  })();

  const StatusIcon = statusTone.icon;
  const formattedSec = String(Math.min(recordingSeconds, maxSeconds)).padStart(2, '0');
  const formattedMax = String(maxSeconds).padStart(2, '0');

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs text-left">
      {/* Top Unboxed Acoustic Metadata Row */}
      <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className={`flex items-center gap-1.5 font-bold ${statusTone.text}`}>
          <StatusIcon className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">{statusTone.label}</span>
          {targetSound && (
            <>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-600 font-semibold whitespace-nowrap">
                {targetSound} tovushi
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-slate-500 font-mono tabular-nums text-[11px] sm:text-xs">
          <span>
            Ovoz: <strong className="text-slate-800">{metrics.volumePercent}%</strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>
            Tiniqlik: <strong className="text-slate-800">{metrics.clarityPercent}%</strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-bold text-slate-700">
            00:{formattedSec} / 00:{formattedMax}
          </span>
        </div>
      </div>

      {/* Full-Width Right-to-Left Scrolling Waveform Ribbon Canvas */}
      <div ref={containerRef} className="relative w-full bg-slate-900 select-none">
        <canvas
          ref={canvasRef}
          style={{ width: `${canvasSize.width}px`, height: `${canvasSize.height}px` }}
          className="block w-full"
          aria-label={`«${targetPhrase}» uchun jonli audio to‘lqin vizualizatori`}
        />

        {/* Subtle Directional Label Overlay (unboxed typography) */}
        <div className="pointer-events-none absolute top-2 left-3 right-3 flex items-center justify-between text-[10px] font-medium text-slate-400/90">
          <span>
            {isRecording
              ? 'Jonli oqim ←'
              : hasFrozenTrace
              ? 'Sizning ovoz to‘lqiningiz'
              : `«${targetPhrase}» so‘zini aytishga tayyor`}
          </span>
          <span className="hidden sm:inline">Optimal tiniqlik zonasi</span>
        </div>

        {/* Bottom Live Loudness + Clarity Dual Meter Bar */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-1 bg-slate-800">
          <div
            className={`h-full transition-all duration-100 ${statusTone.bar}`}
            style={{ width: `${isRecording ? Math.max(4, metrics.volumePercent) : hasFrozenTrace ? 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import type { EngineSoundStatus } from '../types/auction';
import {
  createEngineSoundAudioSource,
  DEFAULT_ENGINE_SOUND_DURATION_SEC,
  type EngineAudioProfile,
  type EngineAudioSource,
} from '../utils/audio';
import { toPersianDigits } from '../utils/format';

interface EngineAudioPlayerProps {
  status: EngineSoundStatus;
  label: string;
  durationSec?: number;
  profile?: EngineAudioProfile;
  audioUrl?: string;
}

const FALLBACK_WAVEFORM_BARS: readonly number[] = Array.from({ length: 72 }, () => 26);

function isJsdomEnvironment(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

export const EngineAudioPlayer: React.FC<EngineAudioPlayerProps> = ({
  status,
  label,
  durationSec = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  profile,
  audioUrl,
}) => {
  const safeDuration = Math.max(
    1,
    Number.isFinite(durationSec) ? durationSec : DEFAULT_ENGINE_SOUND_DURATION_SEC
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioSource, setAudioSource] = useState<EngineAudioSource | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const isPlayingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimer();
    isPlayingRef.current = false;
    pendingSeekRef.current = null;
    setIsPlaying(false);
    setElapsedSec(0);

    if (status !== 'recorded') {
      setAudioSource(null);
      return;
    }

    const source = createEngineSoundAudioSource(safeDuration, profile, audioUrl);
    setAudioSource(source);

    return () => {
      clearTimer();
      isPlayingRef.current = false;
      pendingSeekRef.current = null;
      if (audioRef.current && !isJsdomEnvironment()) {
        try {
          audioRef.current.pause();
        } catch {
          // ignore
        }
      }
      source.revoke();
    };
  }, [status, safeDuration, profile, audioUrl]);

  const stopPlayback = () => {
    clearTimer();
    isPlayingRef.current = false;
    if (audioRef.current && !isJsdomEnvironment()) {
      try {
        audioRef.current.pause();
      } catch {
        // ignore in non-media test environments
      }
    }
    setIsPlaying(false);
  };

  if (status === 'no_permission') {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold text-amber-950">
              عدم مجوز استارت در پارکینگ
            </span>
            <span className="text-[11px] font-semibold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
              وضعیت شفاف پارکینگ
            </span>
            <span
              dir="ltr"
              className="text-[10px] font-semibold tracking-wide bg-amber-900/10 text-amber-950 border border-amber-400/60 px-2 py-0.5 rounded-full font-mono"
            >
              No-Start Policy
            </span>
          </div>
          <p className="text-xs text-amber-900/90 leading-relaxed">{label}</p>
        </div>
      </div>
    );
  }

  const syncAudioCurrentTime = (targetSec: number) => {
    const audio = audioRef.current;
    if (!audio || isJsdomEnvironment()) return;
    try {
      if (audio.readyState >= 1) {
        audio.currentTime = targetSec;
        pendingSeekRef.current = null;
      } else {
        pendingSeekRef.current = targetSec;
      }
    } catch {
      // ignore in environments where seeking throws before metadata
    }
  };

  const startFrom = (offset: number) => {
    const startOffset = offset >= safeDuration ? 0 : Math.max(0, offset);
    setElapsedSec(startOffset);
    setIsPlaying(true);
    isPlayingRef.current = true;
    startedAtRef.current = Date.now() - startOffset * 1000;

    const audio = audioRef.current;
    if (audio && !isJsdomEnvironment()) {
      try {
        if (startOffset === 0 || Math.abs(audio.currentTime - startOffset) > 0.15) {
          syncAudioCurrentTime(startOffset);
        }
        const playResult = audio.play();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(() => {
            // Fallback timer continues smoothly if browser blocks autoplay
          });
        }
      } catch {
        // Fallback timer continues smoothly if media element cannot start
      }
    }

    clearTimer();
    timerRef.current = window.setInterval(() => {
      const currentAudio = audioRef.current;
      const next =
        currentAudio &&
        !currentAudio.paused &&
        !currentAudio.seeking &&
        pendingSeekRef.current === null &&
        Number.isFinite(currentAudio.currentTime) &&
        currentAudio.currentTime > 0
          ? currentAudio.currentTime
          : (Date.now() - startedAtRef.current) / 1000;

      if (next >= safeDuration) {
        setElapsedSec(safeDuration);
        stopPlayback();
      } else {
        setElapsedSec(next);
      }
    }, 100);
  };

  const seekTo = (rawSec: number) => {
    if (!Number.isFinite(rawSec)) return;
    const clamped = Math.max(0, Math.min(safeDuration, rawSec));
    setElapsedSec(clamped);
    startedAtRef.current = Date.now() - clamped * 1000;
    syncAudioCurrentTime(clamped);

    if (isPlayingRef.current && clamped >= safeDuration) {
      stopPlayback();
    }
  };

  const seekFromClientX = (clientX: number, rect: DOMRect) => {
    if (!Number.isFinite(clientX) || !Number.isFinite(rect.left) || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(ratio * safeDuration);
  };

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    seekFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    if (typeof e.currentTarget.setPointerCapture === 'function') {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic pointer events
      }
    }
    seekFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    seekFromClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handleSeekPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (
      typeof e.currentTarget.hasPointerCapture === 'function' &&
      typeof e.currentTarget.releasePointerCapture === 'function'
    ) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleSeekKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      seekTo(elapsedSec + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      seekTo(elapsedSec - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      seekTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      seekTo(safeDuration);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startFrom(elapsedSec >= safeDuration ? 0 : elapsedSec);
    }
  };

  const handleRestart = () => {
    stopPlayback();
    startFrom(0);
  };

  const handleAudioEnded = () => {
    setElapsedSec(safeDuration);
    stopPlayback();
  };

  const handleLoadedMetadata = () => {
    if (pendingSeekRef.current !== null && audioRef.current && !isJsdomEnvironment()) {
      try {
        audioRef.current.currentTime = pendingSeekRef.current;
      } catch {
        // ignore
      }
      pendingSeekRef.current = null;
    }
  };

  const formatTimer = (sec: number) => {
    const s = Math.min(safeDuration, Math.max(0, Math.floor(sec)));
    return `00:${String(s).padStart(2, '0')}`;
  };

  const waveformBars =
    audioSource && audioSource.waveformBars.length > 0
      ? audioSource.waveformBars
      : FALLBACK_WAVEFORM_BARS;

  const progressPct = Math.min(100, Math.max(0, (elapsedSec / safeDuration) * 100));
  const activeBarIdx = Math.min(
    waveformBars.length - 1,
    Math.floor((progressPct / 100) * waveformBars.length)
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-4 space-y-3 shadow-sm">
      <audio
        ref={audioRef}
        src={audioSource?.url}
        preload="auto"
        playsInline
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
        className="hidden"
        aria-hidden="true"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-white">
              پلیر صدای استارت و موتور ({toPersianDigits(safeDuration)} ثانیه)
            </div>
            <div className="text-[11px] text-slate-300 leading-relaxed">{label}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span
            dir="ltr"
            className="text-[10px] font-semibold tracking-wide bg-slate-800 text-slate-200 border border-slate-700 px-2.5 py-0.5 rounded-full font-mono"
          >
            {`Cold Start • ${safeDuration}s WAV`}
          </span>
          <span className="text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
            ضبط‌شده در محل
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_auto_auto] items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={togglePlay}
          className="w-11 h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          aria-label={isPlaying ? 'توقف صدای موتور' : 'پخش صدای موتور'}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 mr-0.5" />}
        </button>

        {/* Seekable Waveform & Progress Bar */}
        <div
          role="slider"
          tabIndex={0}
          dir="ltr"
          aria-label="نوار زمان صدای موتور"
          aria-valuemin={0}
          aria-valuemax={safeDuration}
          aria-valuenow={Number(elapsedSec.toFixed(1))}
          aria-valuetext={`${toPersianDigits(formatTimer(elapsedSec))} از ${toPersianDigits(
            formatTimer(safeDuration)
          )}`}
          onClick={handleSeekClick}
          onPointerDown={handleSeekPointerDown}
          onPointerMove={handleSeekPointerMove}
          onPointerUp={handleSeekPointerEnd}
          onPointerCancel={handleSeekPointerEnd}
          onKeyDown={handleSeekKeyDown}
          className="min-w-0 space-y-2 cursor-pointer select-none group py-1 touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
        >
          <div
            className="flex items-end justify-between gap-[2px] sm:gap-[3px] h-9 px-0.5"
            aria-hidden="true"
          >
            {waveformBars.map((height, idx) => {
              const barPct = ((idx + 0.5) / waveformBars.length) * 100;
              const isPassed = barPct <= progressPct;
              const distFromPlayhead = Math.abs(idx - activeBarIdx);
              const pulse =
                isPlaying && distFromPlayhead <= 3
                  ? Math.round(Math.sin(elapsedSec * 14 + idx * 0.8) * 10)
                  : 0;
              const barH = Math.max(14, Math.min(100, height + pulse));
              return (
                <div
                  key={idx}
                  style={{ height: `${barH}%` }}
                  className={`flex-1 max-w-[6px] rounded-full transition-colors duration-100 ${
                    idx % 2 === 1 ? 'hidden sm:block' : ''
                  } ${
                    isPassed
                      ? 'bg-amber-400'
                      : 'bg-slate-600/80 group-hover:bg-slate-500'
                  }`}
                />
              );
            })}
          </div>

          <div className="relative w-full h-1.5 bg-slate-800 rounded-full">
            <div
              className="h-full bg-amber-400 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-amber-300 border-2 border-slate-900 shadow transition-transform group-hover:scale-125"
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        <span
          className="col-span-3 sm:col-span-1 order-last sm:order-none text-left sm:text-center text-xs font-mono text-slate-300 tabular-nums shrink-0"
          dir="ltr"
        >
          {toPersianDigits(formatTimer(elapsedSec))} / {toPersianDigits(formatTimer(safeDuration))}
        </span>

        <button
          type="button"
          onClick={handleRestart}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
          aria-label="پخش مجدد"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

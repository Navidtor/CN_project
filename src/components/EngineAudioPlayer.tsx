import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw, Video, Volume2 } from 'lucide-react';
import type { EngineSoundStatus } from '../types/auction';
import {
  createEngineSoundAudioSource,
  DEFAULT_ENGINE_SOUND_DURATION_SEC,
  getEngineAudioPhases,
  type EngineAudioProfile,
  type EngineAudioSource,
} from '../utils/audio';
import { toPersianDigits } from '../utils/format';

export interface EngineAudioPlayerProps {
  status: EngineSoundStatus;
  label: string;
  durationSec?: number;
  profile?: EngineAudioProfile;
  audioUrl?: string;
  onRequestCustomVideo?: () => void;
}

const FALLBACK_WAVEFORM_BARS: readonly number[] = Array.from({ length: 72 }, () => 26);

const DB_GRATICULES: ReadonlyArray<{ label: string; pctFromCenter: number }> = [
  { label: '0 dB', pctFromCenter: 90 },
  { label: '-6 dB', pctFromCenter: 62 },
  { label: '-12 dB', pctFromCenter: 38 },
  { label: '-24 dB', pctFromCenter: 16 },
];

function isJsdomEnvironment(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

export const EngineAudioPlayer: React.FC<EngineAudioPlayerProps> = ({
  status,
  label,
  durationSec = DEFAULT_ENGINE_SOUND_DURATION_SEC,
  profile,
  audioUrl,
  onRequestCustomVideo,
}) => {
  const safeDuration = Math.max(
    1,
    Number.isFinite(durationSec) ? durationSec : DEFAULT_ENGINE_SOUND_DURATION_SEC
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioSource, setAudioSource] = useState<EngineAudioSource | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const isPlayingRef = useRef(false);
  const isDraggingRef = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);

  const phases = useMemo(
    () => getEngineAudioPhases(safeDuration, profile ?? 'tu5_smooth'),
    [safeDuration, profile]
  );

  const timeTicks = useMemo(() => {
    const raw = [0, Math.round(safeDuration / 3), Math.round((safeDuration * 2) / 3), safeDuration];
    return Array.from(new Set(raw)).map((sec) => ({
      sec,
      pct: Math.min(100, Math.max(0, (sec / safeDuration) * 100)),
    }));
  }, [safeDuration]);

  const clearAnimationLoop = () => {
    if (rafRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (fallbackTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearAnimationLoop();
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
      clearAnimationLoop();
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
    clearAnimationLoop();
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
      <div className="rounded-2xl border border-[var(--warn-ink)]/25 bg-[var(--warn-bg)] text-[var(--warn-ink)] p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--warn-ink)]/12 text-[var(--warn-ink)] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold">عدم مجوز استارت در پارکینگ</span>
            <span className="text-[11px] font-semibold bg-[var(--warn-ink)]/12 text-[var(--warn-ink)] px-2 py-0.5 rounded-full">
              وضعیت شفاف پارکینگ
            </span>
            <span
              dir="ltr"
              className="text-[10px] font-semibold tracking-wide bg-[var(--warn-ink)]/10 text-[var(--warn-ink)] border border-[var(--warn-ink)]/25 px-2 py-0.5 rounded-full font-mono"
            >
              No-Start Policy
            </span>
          </div>
          <p className="text-xs opacity-90 leading-relaxed">{label}</p>
          {onRequestCustomVideo && (
            <button
              type="button"
              onClick={onRequestCustomVideo}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-[var(--surface-z2)] hover:bg-[var(--surface-z3)] text-[var(--warn-ink)] border border-[var(--warn-ink)]/35 text-xs font-bold shadow-sm active:scale-[0.97] transition-all duration-[var(--duration-press)] cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 shrink-0" />
              <span>درخواست فیلم‌برداری اختصاصی از موتور و پشت آمپر</span>
            </button>
          )}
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

  const sampleCurrentPositionSec = () => {
    const currentAudio = audioRef.current;
    if (
      currentAudio &&
      !currentAudio.paused &&
      !currentAudio.seeking &&
      pendingSeekRef.current === null &&
      Number.isFinite(currentAudio.currentTime) &&
      currentAudio.currentTime > 0
    ) {
      return currentAudio.currentTime;
    }
    return (Date.now() - startedAtRef.current) / 1000;
  };

  const scheduleAnimationLoop = () => {
    clearAnimationLoop();

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const tick = () => {
        if (!isPlayingRef.current) return;
        const next = sampleCurrentPositionSec();
        if (next >= safeDuration) {
          setElapsedSec(safeDuration);
          stopPlayback();
          return;
        }
        setElapsedSec(next);
        rafRef.current = window.requestAnimationFrame(tick);
      };
      rafRef.current = window.requestAnimationFrame(tick);
      return;
    }

    fallbackTimerRef.current = window.setInterval(() => {
      if (!isPlayingRef.current) return;
      const next = sampleCurrentPositionSec();
      if (next >= safeDuration) {
        setElapsedSec(safeDuration);
        stopPlayback();
      } else {
        setElapsedSec(next);
      }
    }, 16);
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
            // Fallback clock continues smoothly if browser blocks autoplay
          });
        }
      } catch {
        // Fallback clock continues smoothly if media element cannot start
      }
    }

    scheduleAnimationLoop();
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

  const revPhase = phases.find((p) => p.id === 'rev');
  const peakMarkers = revPhase?.peakMarkersSec ?? [];

  const svgWidth = 720;
  const svgHeight = 64;
  const centerY = svgHeight / 2;
  const slotWidth = svgWidth / waveformBars.length;
  const barWidth = Math.max(4, slotWidth * 0.62);

  return (
    <div className="surface-dark rounded-2xl border border-[var(--border-z2)] bg-[var(--surface-z2)] text-[var(--ink-primary)] p-4 space-y-3 shadow-[var(--shadow-z2)]">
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
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--ok-bg)] text-[var(--ok-ink)] flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[var(--ink-primary)]">
              پلیر صدای استارت و موتور ({toPersianDigits(safeDuration)} ثانیه)
            </div>
            <div className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">{label}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span
            dir="ltr"
            className="text-[10px] font-semibold tracking-wide bg-[var(--surface-z0)] text-[var(--ink-secondary)] border border-[var(--border-z0)] px-2.5 py-0.5 rounded-full font-mono"
          >
            {`Cold Start • ${safeDuration}s WAV`}
          </span>
          <span className="text-[11px] font-bold bg-[var(--ok-bg)] text-[var(--ok-ink)] border border-[var(--ok-ink)]/25 px-2.5 py-0.5 rounded-full">
            ضبط‌شده در محل
          </span>
        </div>
      </div>

      {/* 4-Stage Cold-Start Acoustic Phase Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        {phases.map((phase, idx) => {
          const isLast = idx === phases.length - 1;
          const isActive =
            elapsedSec >= phase.startSec &&
            (isLast ? elapsedSec <= phase.endSec : elapsedSec < phase.endSec);
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => seekTo(phase.startSec)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer ${
                isActive
                  ? 'bg-[var(--cta-ochre)] text-[var(--cta-ink)] border-[var(--cta-ochre)] shadow-sm'
                  : 'bg-[var(--surface-z0)] text-[var(--ink-secondary)] border-[var(--border-z0)] hover:text-[var(--ink-primary)] hover:border-[var(--border-z2)]'
              }`}
            >
              <span>{phase.labelFa}</span>
              <span
                dir="ltr"
                className={`font-mono text-[10px] num-stable ${
                  isActive ? 'opacity-85' : 'text-[var(--ink-muted)]'
                }`}
              >
                {phase.startSec.toFixed(1)}s
              </span>
            </button>
          );
        })}
      </div>

      {/* Dark Anodized Z0 Oscilloscope Deck */}
      <div
        dir="ltr"
        className="surface-z0 rounded-xl bg-[var(--surface-z0)] border border-[var(--border-z0)] p-2.5 sm:p-3 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[9px] font-mono text-[var(--ink-muted)] num-stable">
            {DB_GRATICULES.map((g) => (
              <span key={g.label} className="opacity-70">
                {g.label}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[9px] font-mono text-[var(--ink-muted)] num-stable">
            {timeTicks.map((tick) => (
              <span key={tick.sec}>{`${tick.sec}s`}</span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[auto_1fr_auto_auto] items-center gap-x-3 gap-y-2">
          <button
            type="button"
            onClick={togglePlay}
            className="w-11 h-11 rounded-xl bg-[var(--cta-ochre)] hover:brightness-105 text-[var(--cta-ink)] flex items-center justify-center shrink-0 transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer shadow-sm"
            aria-label={isPlaying ? 'توقف صدای موتور' : 'پخش صدای موتور'}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>

          {/* Seekable Bipolar Oscilloscope Waveform & 48px Touch Scrubber */}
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
            className="min-w-0 min-h-[48px] flex flex-col justify-center gap-2 cursor-pointer select-none group py-1 touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cta-ochre)] rounded-lg"
          >
            <div className="relative w-full h-14 overflow-hidden rounded-md" aria-hidden="true">
              {/* Horizontal dB Graticules + Center 0-axis */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-x-0 top-1/2 border-t border-white/15" />
                {DB_GRATICULES.slice(0, 3).map((g) => {
                  const offsetPct = g.pctFromCenter * 0.45;
                  return (
                    <React.Fragment key={g.label}>
                      <div
                        className="absolute inset-x-0 border-t border-dashed border-white/[0.14]"
                        style={{ top: `${50 - offsetPct}%` }}
                      />
                      <div
                        className="absolute inset-x-0 border-t border-dashed border-white/[0.14]"
                        style={{ top: `${50 + offsetPct}%` }}
                      />
                    </React.Fragment>
                  );
                })}
                {peakMarkers.map((peakSec, idx) => {
                  const peakPct = Math.min(100, Math.max(0, (peakSec / safeDuration) * 100));
                  return (
                    <div
                      key={idx}
                      className="absolute inset-y-0 border-l border-dotted border-[var(--ok-ink)]/40"
                      style={{ left: `${peakPct}%` }}
                    />
                  );
                })}
              </div>

              {/* Bipolar Centered 72-Bar SVG Waveform */}
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                preserveAspectRatio="none"
                className="relative z-10 w-full h-full block"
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
                  const halfPx = Math.max(3, (barH / 100) * (centerY - 3));
                  const x = idx * slotWidth + (slotWidth - barWidth) / 2;
                  return (
                    <rect
                      key={idx}
                      x={x}
                      y={centerY - halfPx}
                      width={barWidth}
                      height={halfPx * 2}
                      rx={barWidth / 2}
                      fill={isPassed ? 'var(--cta-ochre)' : 'rgba(172, 182, 185, 0.35)'}
                    />
                  );
                })}
              </svg>

              {/* 1.5px Illuminated Playhead Beam (GPU translateX) */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 w-full z-20 will-change-transform"
                style={{ transform: `translateX(${progressPct}%)` }}
              >
                <div className="h-full w-[1.5px] -translate-x-1/2 bg-[var(--cta-ochre)] shadow-[0_0_8px_var(--cta-ochre)]" />
              </div>
            </div>

            {/* Scrubber Rail + 18px Tactile Handle */}
            <div className="relative w-full h-2 bg-white/10 rounded-full">
              <div
                className="h-full bg-[var(--cta-ochre)] rounded-full"
                style={{ width: `${progressPct}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[18px] h-[18px] rounded-full bg-[var(--cta-ochre)] border-2 border-[var(--surface-z0)] shadow transition-transform duration-[var(--duration-press)] group-hover:scale-110"
                style={{ left: `${progressPct}%` }}
              />
            </div>
          </div>

          <span
            className="col-span-3 sm:col-span-1 order-last sm:order-none text-left sm:text-center text-xs font-mono text-[var(--ink-secondary)] num-stable shrink-0"
            dir="ltr"
          >
            {toPersianDigits(formatTimer(elapsedSec))} / {toPersianDigits(formatTimer(safeDuration))}
          </span>

          <button
            type="button"
            onClick={handleRestart}
            className="p-2.5 min-w-[40px] min-h-[40px] rounded-lg bg-[var(--surface-z2)] hover:bg-[var(--surface-z3)] border border-[var(--border-z2)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] active:scale-[0.97] transition-all duration-[var(--duration-press)] cursor-pointer shrink-0 flex items-center justify-center"
            aria-label="پخش مجدد"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
        <span>ضبط بدون فیلتر در محوطه پارکینگ • ۱۶ بیت PCM</span>
        <span dir="ltr" className="font-mono text-[10px] num-stable">
          22,050 Hz Mono
        </span>
      </div>
    </div>
  );
};

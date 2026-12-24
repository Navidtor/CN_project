import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Maximize2, ShieldAlert, X } from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import type { VehiclePhoto } from '../types/auction';
import { formatMobileForDisplay, toPersianDigits } from '../utils/format';
import { PLATFORM_BRAND_NAME } from '../utils/pricing';
import { canUseCanvas2d, drawWatermarkedCanvas } from '../utils/watermark';

export interface WatermarkedImageProps {
  src: string;
  alt: string;
  angleLabel?: string;
  caption?: string;
  locked?: boolean;
  compact?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
  enableZoom?: boolean;
  galleryPhotos?: readonly VehiclePhoto[];
  activePhotoIndex?: number;
  onPhotoIndexChange?: (index: number) => void;
}

export const WatermarkedImage: React.FC<WatermarkedImageProps> = ({
  src,
  alt,
  angleLabel,
  caption,
  locked = false,
  compact = false,
  fit,
  className = '',
  enableZoom = false,
  galleryPhotos,
  activePhotoIndex,
  onPhotoIndexChange,
}) => {
  const { state, showToast } = useApp();
  const [zoomed, setZoomed] = useState(false);
  const modalId = useId();

  const slides = useMemo<readonly VehiclePhoto[]>(() => {
    if (galleryPhotos && galleryPhotos.length > 0) {
      return galleryPhotos;
    }
    return [
      {
        id: 'single-slide',
        url: src,
        angleLabel: angleLabel ?? '',
        caption: caption ?? '',
      },
    ];
  }, [galleryPhotos, src, angleLabel, caption]);

  const clampIndex = useCallback(
    (idx: number) => Math.max(0, Math.min(slides.length - 1, idx)),
    [slides.length]
  );

  const [lightboxIdx, setLightboxIdx] = useState<number>(() =>
    clampIndex(activePhotoIndex ?? 0)
  );

  useEffect(() => {
    if (typeof activePhotoIndex === 'number' && Number.isFinite(activePhotoIndex)) {
      setLightboxIdx(clampIndex(activePhotoIndex));
    }
  }, [activePhotoIndex, clampIndex]);

  const canvasSupported = canUseCanvas2d();
  const [canvasStatus, setCanvasStatus] = useState<'loading' | 'ready' | 'fallback'>(() =>
    !locked && canvasSupported ? 'loading' : 'fallback'
  );
  const [lbCanvasStatus, setLbCanvasStatus] = useState<'loading' | 'ready' | 'fallback'>(() =>
    !locked && canvasSupported ? 'loading' : 'fallback'
  );

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightboxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const touchStartXRef = useRef<number | null>(null);

  const userPhoneText = state.user?.phone
    ? formatMobileForDisplay(state.user.phone)
    : 'کاربر مهمان';

  useModalBackNavigation(`watermark-lightbox-${modalId}`, zoomed && !locked, () =>
    setZoomed(false)
  );

  const goToSlide = useCallback(
    (nextRawIdx: number) => {
      if (slides.length <= 1) return;
      const wrapped = ((nextRawIdx % slides.length) + slides.length) % slides.length;
      setLightboxIdx(wrapped);
      onPhotoIndexChange?.(wrapped);
    },
    [slides.length, onPhotoIndexChange]
  );

  const goPrev = useCallback(() => {
    goToSlide(lightboxIdx - 1);
  }, [goToSlide, lightboxIdx]);

  const goNext = useCallback(() => {
    goToSlide(lightboxIdx + 1);
  }, [goToSlide, lightboxIdx]);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomed(false);
      } else if (slides.length > 1 && e.key === 'ArrowLeft') {
        e.preventDefault();
        goNext();
      } else if (slides.length > 1 && e.key === 'ArrowRight') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed, slides.length, goNext, goPrev]);

  // Bake image + dynamic watermark onto <canvas> in real browsers for unlocked photos
  useEffect(() => {
    if (locked || !canvasSupported) {
      setCanvasStatus('fallback');
      return;
    }

    let cancelled = false;

    const paintLoadedImage = (img: HTMLImageElement) => {
      if (cancelled) return;
      const canvas = mainCanvasRef.current;
      if (!canvas) {
        setCanvasStatus('fallback');
        return;
      }
      try {
        const ok = drawWatermarkedCanvas(
          canvas,
          img,
          PLATFORM_BRAND_NAME,
          userPhoneText,
          compact
        );
        setCanvasStatus(ok ? 'ready' : 'fallback');
      } catch {
        setCanvasStatus('fallback');
      }
    };

    const cached = imgCacheRef.current.get(src);
    if (cached) {
      paintLoadedImage(cached);
      return;
    }

    setCanvasStatus('loading');
    const img = new window.Image();
    if (
      src.startsWith('http') &&
      typeof window !== 'undefined' &&
      !src.startsWith(window.location.origin)
    ) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled) return;
      imgCacheRef.current.set(src, img);
      paintLoadedImage(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      setCanvasStatus('fallback');
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, locked, canvasSupported, userPhoneText, compact]);

  const activeSlide = slides[clampIndex(lightboxIdx)] ?? slides[0];
  const activeSlideSrc = activeSlide?.url ?? src;
  const activeSlideAngle = activeSlide?.angleLabel || angleLabel;
  const activeSlideCaption = activeSlide?.caption || caption;
  const activeSlideAlt =
    galleryPhotos && galleryPhotos.length > 0 && activeSlideAngle
      ? `${alt} - ${activeSlideAngle}`
      : alt;

  // Paint high-resolution baked canvas inside lightbox modal for the active slide
  useEffect(() => {
    if (!zoomed || locked || !canvasSupported) {
      setLbCanvasStatus('fallback');
      return;
    }

    let cancelled = false;

    const paintLightbox = (img: HTMLImageElement) => {
      if (cancelled) return;
      const lbCanvas = lightboxCanvasRef.current;
      if (!lbCanvas) {
        setLbCanvasStatus('fallback');
        return;
      }
      try {
        const ok = drawWatermarkedCanvas(
          lbCanvas,
          img,
          PLATFORM_BRAND_NAME,
          userPhoneText,
          false
        );
        setLbCanvasStatus(ok ? 'ready' : 'fallback');
      } catch {
        setLbCanvasStatus('fallback');
      }
    };

    const cached = imgCacheRef.current.get(activeSlideSrc);
    if (cached) {
      paintLightbox(cached);
      return;
    }

    setLbCanvasStatus('loading');
    const img = new window.Image();
    if (
      activeSlideSrc.startsWith('http') &&
      typeof window !== 'undefined' &&
      !activeSlideSrc.startsWith(window.location.origin)
    ) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled) return;
      imgCacheRef.current.set(activeSlideSrc, img);
      paintLightbox(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      setLbCanvasStatus('fallback');
    };
    img.src = activeSlideSrc;

    return () => {
      cancelled = true;
    };
  }, [zoomed, locked, canvasSupported, activeSlideSrc, userPhoneText]);

  const handleBlockedCopy = (e: React.SyntheticEvent) => {
    e.preventDefault();
    showToast('امکان ذخیره یا کپی مستقیم تصویر به دلیل حفاظت کپی‌رایت غیرفعال است.', 'warning');
  };

  const handleOpenZoom = () => {
    const startIdx =
      typeof activePhotoIndex === 'number' && Number.isFinite(activePhotoIndex)
        ? clampIndex(activePhotoIndex)
        : clampIndex(slides.findIndex((s) => s.url === src));
    setLightboxIdx(startIdx >= 0 ? startIdx : 0);
    setZoomed(true);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || slides.length <= 1) {
      touchStartXRef.current = null;
      return;
    }
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number' || !Number.isFinite(endX)) {
      touchStartXRef.current = null;
      return;
    }
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) >= 40) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const renderFallbackWatermarkOverlay = () => {
    if (locked) return null;
    const count = compact ? 4 : 9;
    const stamps = Array.from({ length: count }, (_, idx) => idx);
    return (
      <div
        className={`absolute inset-0 overflow-hidden pointer-events-none grid ${
          compact ? 'grid-cols-2 gap-2 p-2.5' : 'grid-cols-3 gap-2 sm:gap-4 p-4 sm:p-8'
        } place-items-center`}
        aria-hidden="true"
      >
        {stamps.map((idx) => (
          <div
            key={idx}
            className={`-rotate-[24deg] flex items-center gap-1 rounded-lg bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-white/95 shadow-sm ${
              compact ? 'px-1.5 py-0.5' : 'px-1.5 sm:px-2.5 py-0.5 sm:py-1 sm:gap-1.5'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={
                compact
                  ? 'w-2.5 h-2.5 shrink-0 fill-[var(--vip-gold)]'
                  : 'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 fill-[var(--vip-gold)]'
              }
            >
              <path d="M12 2L19 5.5V11C19 16 16 20 12 21.5C8 20 5 16 5 11V5.5L12 2Z" />
            </svg>
            <span
              className={`font-bold tracking-tight whitespace-nowrap ${
                compact ? 'text-[8px]' : 'text-[8px] sm:text-[11px]'
              }`}
            >
              {PLATFORM_BRAND_NAME}
            </span>
            <span
              className={`font-mono font-bold text-[var(--vip-gold)] num-stable ${
                compact ? 'text-[8px]' : 'text-[8px] sm:text-[11px]'
              }`}
              dir="ltr"
            >
              {userPhoneText}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const showCanvasSurface = !locked && canvasSupported && canvasStatus !== 'fallback';
  const showLightboxCanvas = !locked && canvasSupported && lbCanvasStatus !== 'fallback';
  const resolvedFit = fit ?? (!locked && !compact ? 'contain' : 'cover');
  const fitClass = resolvedFit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <>
      <div
        className={`relative isolate overflow-hidden ${
          resolvedFit === 'contain'
            ? 'surface-dark bg-[var(--surface-z0)]'
            : 'bg-[var(--surface-z0)]'
        } protected-media ${className}`}
        onContextMenu={handleBlockedCopy}
        onDragStart={handleBlockedCopy}
      >
        {showCanvasSurface ? (
          <>
            {canvasStatus === 'loading' && (
              <div
                className="absolute inset-0 animate-pulse bg-[var(--surface-z0)]"
                aria-hidden="true"
              />
            )}
            <canvas
              ref={mainCanvasRef}
              role="img"
              aria-label={alt}
              draggable={false}
              className={`w-full h-full ${fitClass} transition-opacity duration-200 ${
                canvasStatus === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        ) : (
          <img
            src={src}
            alt={alt}
            draggable={false}
            className={`w-full h-full ${fitClass} transition-transform duration-300 ${
              locked ? 'blur-lg scale-110 brightness-75' : ''
            }`}
          />
        )}

        {/* Transparent anti-save shield */}
        <div
          className="absolute inset-0 z-10"
          onContextMenu={handleBlockedCopy}
          onDragStart={handleBlockedCopy}
        />

        {/* CSS fallback watermark only when canvas 2D is unavailable (e.g. jsdom) */}
        {!locked && !showCanvasSurface && (
          <div className="absolute inset-0 z-20 pointer-events-none">
            {renderFallbackWatermarkOverlay()}
          </div>
        )}

        {/* Angle label badge */}
        {angleLabel && !compact && (
          <div className="absolute top-2.5 right-2.5 z-30 bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
            {angleLabel}
          </div>
        )}

        {/* Zoom button when unlocked */}
        {!locked && enableZoom && !compact && (
          <button
            type="button"
            onClick={handleOpenZoom}
            className="absolute bottom-2.5 left-2.5 z-30 inline-flex items-center gap-1 bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 hover:bg-[oklch(0.18_0.018_218/0.95)] text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors active:scale-[0.97] cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>بزرگ‌نمایی</span>
          </button>
        )}

        {/* Anti-copy deterrence pill (always visible on mobile < sm too) */}
        {!locked && !compact && (
          <div className="absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1.5 bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-[var(--vip-gold)] text-[10px] font-medium px-2 py-1 rounded-md max-w-[calc(100%-7.5rem)]">
            <ShieldAlert className="w-3 h-3 shrink-0" />
            <span className="truncate num-stable">{userPhoneText}</span>
            <span className="text-white/35 shrink-0">•</span>
            <span
              dir="ltr"
              className="font-mono text-[9px] font-semibold text-white/90 tracking-tight shrink-0"
            >
              Didban Verified
            </span>
          </div>
        )}
      </div>

      {/* Multi-Photo Lightbox Modal (keeps baked canvas watermark, object-contain & anti-copy!) */}
      {zoomed && !locked && (
        <div
          className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex flex-col items-center justify-center p-3 sm:p-6 protected-media"
          onContextMenu={handleBlockedCopy}
          role="dialog"
          aria-modal="true"
          aria-label={activeSlideAngle || alt}
        >
          <div className="w-full max-w-4xl flex items-center justify-between gap-2 text-white mb-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <Eye className="w-4 h-4 text-[var(--vip-gold)] shrink-0" />
              <span className="font-bold truncate">{activeSlideAngle || alt}</span>
              {activeSlideCaption && (
                <span className="text-white/70 hidden sm:inline truncate">
                  — {activeSlideCaption}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-white text-xs font-bold px-2.5 py-1 rounded-lg num-stable">
                {toPersianDigits(clampIndex(lightboxIdx) + 1)} از{' '}
                {toPersianDigits(slides.length)}
              </span>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-2 rounded-xl bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 hover:bg-[oklch(0.22_0.018_218/0.95)] text-white cursor-pointer"
                aria-label="بستن بزرگ‌نمایی"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="surface-dark relative w-[min(100%,calc(75vh*4/3))] max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden border border-white/16 bg-[var(--surface-z0)]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {showLightboxCanvas ? (
              <canvas
                ref={lightboxCanvasRef}
                role="img"
                aria-label={activeSlideAlt}
                draggable={false}
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={activeSlideSrc}
                alt={activeSlideAlt}
                draggable={false}
                className="w-full h-full object-contain"
              />
            )}

            <div
              className="absolute inset-0 z-10"
              onContextMenu={handleBlockedCopy}
              onDragStart={handleBlockedCopy}
            />

            {!showLightboxCanvas && (
              <div className="absolute inset-0 z-20 pointer-events-none">
                {renderFallbackWatermarkOverlay()}
              </div>
            )}

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="عکس قبلی"
                  className="absolute top-1/2 -translate-y-1/2 right-2.5 z-30 min-w-[44px] min-h-[44px] rounded-full bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 hover:bg-[oklch(0.22_0.018_218/0.95)] text-white flex items-center justify-center transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="عکس بعدی"
                  className="absolute top-1/2 -translate-y-1/2 left-2.5 z-30 min-w-[44px] min-h-[44px] rounded-full bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 hover:bg-[oklch(0.22_0.018_218/0.95)] text-white flex items-center justify-center transition-transform duration-[var(--duration-press)] active:scale-[0.97] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1.5 bg-[oklch(0.14_0.015_218/0.86)] border border-white/16 text-[var(--vip-gold)] text-[10px] font-medium px-2 py-1 rounded-md pointer-events-none max-w-[calc(100%-1.25rem)]">
              <ShieldAlert className="w-3 h-3 shrink-0" />
              <span className="truncate num-stable">{userPhoneText}</span>
              <span className="text-white/35 shrink-0">•</span>
              <span
                dir="ltr"
                className="font-mono text-[9px] font-semibold text-white/90 tracking-tight shrink-0"
              >
                Didban Verified
              </span>
            </div>
          </div>

          {activeSlideCaption && (
            <p className="text-xs sm:text-sm text-white/80 mt-3 text-center max-w-2xl">
              {activeSlideCaption}
            </p>
          )}
        </div>
      )}
    </>
  );
};

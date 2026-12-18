import React, { useEffect, useId, useRef, useState } from 'react';
import { Eye, Maximize2, ShieldAlert, X } from 'lucide-react';
import { useApp, useModalBackNavigation } from '../context/AppContext';
import { formatMobileForDisplay } from '../utils/format';
import { PLATFORM_BRAND_NAME } from '../utils/pricing';
import { canUseCanvas2d, drawWatermarkedCanvas } from '../utils/watermark';

interface WatermarkedImageProps {
  src: string;
  alt: string;
  angleLabel?: string;
  caption?: string;
  locked?: boolean;
  compact?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
  enableZoom?: boolean;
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
}) => {
  const { state, showToast } = useApp();
  const [zoomed, setZoomed] = useState(false);
  const modalId = useId();

  const canvasSupported = canUseCanvas2d();
  const [canvasStatus, setCanvasStatus] = useState<'loading' | 'ready' | 'fallback'>(() =>
    !locked && canvasSupported ? 'loading' : 'fallback'
  );

  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightboxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<{ src: string; img: HTMLImageElement } | null>(null);

  const userPhoneText = state.user?.phone
    ? formatMobileForDisplay(state.user.phone)
    : 'کاربر مهمان';

  useModalBackNavigation(`watermark-lightbox-${modalId}`, zoomed && !locked, () => setZoomed(false));

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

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

    if (loadedImgRef.current && loadedImgRef.current.src === src) {
      paintLoadedImage(loadedImgRef.current.img);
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
      loadedImgRef.current = { src, img };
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

  // Paint high-resolution baked canvas inside lightbox modal when zoomed
  useEffect(() => {
    if (!zoomed || locked || !canvasSupported || canvasStatus !== 'ready') return;
    const loaded = loadedImgRef.current;
    const lbCanvas = lightboxCanvasRef.current;
    if (!loaded || loaded.src !== src || !lbCanvas) return;
    try {
      drawWatermarkedCanvas(lbCanvas, loaded.img, PLATFORM_BRAND_NAME, userPhoneText, false);
    } catch {
      // Keep existing canvas state if redraw fails
    }
  }, [zoomed, locked, canvasSupported, canvasStatus, src, userPhoneText]);

  const handleBlockedCopy = (e: React.SyntheticEvent) => {
    e.preventDefault();
    showToast('امکان ذخیره یا کپی مستقیم تصویر به دلیل حفاظت کپی‌رایت غیرفعال است.', 'warning');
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
            className={`-rotate-[24deg] flex items-center gap-1 rounded-lg bg-slate-950/45 border border-white/25 backdrop-blur-[1px] text-white/90 shadow-sm ${
              compact ? 'px-1.5 py-0.5' : 'px-1.5 sm:px-2.5 py-0.5 sm:py-1 sm:gap-1.5'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={compact ? 'w-2.5 h-2.5 shrink-0 fill-amber-400' : 'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 fill-amber-400'}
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
              className={`font-mono font-bold text-amber-200 tabular-nums ${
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
  const resolvedFit = fit ?? (!locked && !compact ? 'contain' : 'cover');
  const fitClass = resolvedFit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <>
      <div
        className={`relative isolate overflow-hidden ${
          resolvedFit === 'contain' ? 'bg-slate-900' : 'bg-slate-200'
        } protected-media ${className}`}
        onContextMenu={handleBlockedCopy}
        onDragStart={handleBlockedCopy}
      >
        {showCanvasSurface ? (
          <>
            {canvasStatus === 'loading' && (
              <div
                className={`absolute inset-0 animate-pulse ${
                  resolvedFit === 'contain' ? 'bg-slate-800' : 'bg-slate-200'
                }`}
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
          <div className="absolute top-2.5 right-2.5 z-30 bg-slate-950/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg backdrop-blur-sm">
            {angleLabel}
          </div>
        )}

        {/* Zoom button when unlocked */}
        {!locked && enableZoom && !compact && (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="absolute bottom-2.5 left-2.5 z-30 inline-flex items-center gap-1 bg-slate-950/80 hover:bg-slate-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg backdrop-blur-sm transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>بزرگ‌نمایی</span>
          </button>
        )}

        {/* Anti-copy subtle pill */}
        {!locked && !compact && (
          <div className="absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1.5 bg-slate-950/75 text-amber-300 text-[10px] font-medium px-2 py-1 rounded-md backdrop-blur-sm max-w-[calc(100%-7.5rem)]">
            <ShieldAlert className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline truncate">واترمارک اختصاصی {userPhoneText}</span>
            <span className="hidden sm:inline text-white/35">•</span>
            <span
              dir="ltr"
              className="font-mono text-[9px] font-semibold text-slate-200 tracking-tight shrink-0"
            >
              Didban Verified
            </span>
          </div>
        )}
      </div>

      {/* Lightbox Modal (keeps baked canvas watermark & anti-copy!) */}
      {zoomed && !locked && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-3 sm:p-6 protected-media"
          onContextMenu={handleBlockedCopy}
          role="dialog"
          aria-modal="true"
          aria-label={angleLabel ?? alt}
        >
          <div className="w-full max-w-4xl flex items-center justify-between text-white mb-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <Eye className="w-4 h-4 text-amber-400" />
              <span className="font-bold">{angleLabel ?? alt}</span>
              {caption && (
                <span className="text-slate-400 hidden sm:inline">— {caption}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              aria-label="بستن بزرگ‌نمایی"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative w-[min(100%,calc(75vh*4/3))] max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
            {showCanvasSurface ? (
              <canvas
                ref={lightboxCanvasRef}
                role="img"
                aria-label={alt}
                draggable={false}
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={src}
                alt={alt}
                draggable={false}
                className="w-full h-full object-contain"
              />
            )}
            <div
              className="absolute inset-0 z-10"
              onContextMenu={handleBlockedCopy}
              onDragStart={handleBlockedCopy}
            />
            {!showCanvasSurface && (
              <div className="absolute inset-0 z-20 pointer-events-none">
                {renderFallbackWatermarkOverlay()}
              </div>
            )}
            <div className="absolute bottom-2.5 right-2.5 z-30 inline-flex items-center gap-1.5 bg-slate-950/75 text-amber-300 text-[10px] font-medium px-2 py-1 rounded-md backdrop-blur-sm pointer-events-none">
              <ShieldAlert className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">واترمارک اختصاصی {userPhoneText}</span>
              <span className="hidden sm:inline text-white/35">•</span>
              <span
                dir="ltr"
                className="font-mono text-[9px] font-semibold text-slate-200 tracking-tight shrink-0"
              >
                Didban Verified
              </span>
            </div>
          </div>

          {caption && (
            <p className="text-xs sm:text-sm text-slate-300 mt-3 text-center max-w-2xl">
              {caption}
            </p>
          )}
        </div>
      )}
    </>
  );
};

/**
 * Draws the dynamic anti-copy watermark (shield emblem + platform name + user mobile)
 * directly onto an HTML5 Canvas pixel buffer so saved/inspected images retain attribution.
 */
export function canUseCanvas2d(): boolean {
  if (typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return false;
  }
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext && probe.getContext('2d'));
  } catch {
    return false;
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawShieldLogo(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number
): void {
  const half = size / 2;
  ctx.save();
  ctx.translate(centerX, centerY);

  // Outer shield
  ctx.beginPath();
  ctx.moveTo(0, -half);
  ctx.lineTo(half * 0.88, -half * 0.62);
  ctx.lineTo(half * 0.88, half * 0.08);
  ctx.quadraticCurveTo(half * 0.82, half * 0.68, 0, half);
  ctx.quadraticCurveTo(-half * 0.82, half * 0.68, -half * 0.88, half * 0.08);
  ctx.lineTo(-half * 0.88, -half * 0.62);
  ctx.closePath();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.92)';
  ctx.fill();

  // Inner eye dot
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  ctx.restore();
}

export function drawWatermarkedCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  brandName: string,
  phoneText: string,
  compact: boolean = false
): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const naturalW = img.naturalWidth || img.width || 800;
  const naturalH = img.naturalHeight || img.height || 600;
  const maxWidth = compact ? 520 : 1280;
  const minWidth = compact ? 320 : 720;

  let targetW = naturalW;
  let targetH = naturalH;
  if (targetW > maxWidth) {
    const scale = maxWidth / targetW;
    targetW = Math.round(targetW * scale);
    targetH = Math.round(targetH * scale);
  } else if (targetW < minWidth) {
    const scale = minWidth / Math.max(1, targetW);
    targetW = Math.round(targetW * scale);
    targetH = Math.round(targetH * scale);
  }

  targetW = Math.max(1, targetW);
  targetH = Math.max(1, targetH);

  canvas.width = targetW;
  canvas.height = targetH;

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const baseSize = Math.min(targetW, Math.round(targetH * (4 / 3)));
  const fontSize = Math.max(
    compact ? 9 : 10,
    Math.round(baseSize * (compact ? 0.024 : 0.0165))
  );
  const iconSize = Math.round(fontSize * 1.15);
  const gap = Math.round(fontSize * 0.45);
  const padX = Math.round(fontSize * 0.75);
  const padY = Math.round(fontSize * 0.45);
  const fontSpec = `700 ${fontSize}px Vazirmatn, Tahoma, Arial, sans-serif`;
  const monoSpec = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

  ctx.font = fontSpec;
  const brandWidth = ctx.measureText(brandName).width;
  ctx.font = monoSpec;
  const phoneWidth = ctx.measureText(phoneText).width;

  const pillWidth = padX * 2 + iconSize + gap + brandWidth + gap + phoneWidth;
  const pillHeight = fontSize + padY * 2;
  const cols = compact ? 2 : 3;
  const rows = compact ? 2 : 3;
  const angleRad = (-24 * Math.PI) / 180;

  const cosA = Math.abs(Math.cos(angleRad));
  const sinA = Math.abs(Math.sin(angleRad));
  const rotatedHalfW = (pillWidth * cosA + pillHeight * sinA) / 2;
  const rotatedHalfH = (pillWidth * sinA + pillHeight * cosA) / 2;

  const maxAllowedHalfW = targetW * (compact ? 0.2 : 0.135);
  const maxAllowedHalfH = targetH * (compact ? 0.14 : 0.135);
  const stampScale = Math.min(
    1,
    maxAllowedHalfW / Math.max(1, rotatedHalfW),
    maxAllowedHalfH / Math.max(1, rotatedHalfH)
  );
  const effHalfW = rotatedHalfW * stampScale;
  const effHalfH = rotatedHalfH * stampScale;

  const padEdgeX = Math.max(10, Math.round(targetW * (compact ? 0.04 : 0.035)));
  const padEdgeY = Math.max(10, Math.round(targetH * (compact ? 0.06 : 0.055)));

  const minCenterX = Math.min(
    targetW * (compact ? 0.34 : 0.26),
    Math.max(targetW * (compact ? 0.27 : 0.21), effHalfW + padEdgeX)
  );
  const maxCenterX = targetW - minCenterX;

  const minCenterY = Math.min(
    targetH * (compact ? 0.37 : 0.27),
    Math.max(targetH * (compact ? 0.32 : 0.22), effHalfH + padEdgeY)
  );
  const maxCenterY = targetH - minCenterY;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx =
        cols > 1 ? minCenterX + (c / (cols - 1)) * (maxCenterX - minCenterX) : targetW / 2;
      const cy =
        rows > 1 ? minCenterY + (r / (rows - 1)) * (maxCenterY - minCenterY) : targetH / 2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleRad);
      if (stampScale < 1) {
        ctx.scale(stampScale, stampScale);
      }

      const left = -pillWidth / 2;
      const top = -pillHeight / 2;

      drawRoundedRectPath(ctx, left, top, pillWidth, pillHeight, Math.round(pillHeight * 0.28));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.46)';
      ctx.fill();
      ctx.lineWidth = Math.max(1, Math.round(fontSize * 0.08));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.stroke();

      // Layout segments explicitly left-to-right: [phone] [brand] [shield]
      const phoneCenterX = left + padX + phoneWidth / 2;
      const brandCenterX = left + padX + phoneWidth + gap + brandWidth / 2;
      const shieldCenterX = left + padX + phoneWidth + gap + brandWidth + gap + iconSize / 2;

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      ctx.direction = 'ltr';
      ctx.font = monoSpec;
      ctx.fillStyle = 'rgba(253, 230, 138, 0.96)';
      ctx.fillText(phoneText, phoneCenterX, 1);

      ctx.direction = 'rtl';
      ctx.font = fontSpec;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fillText(brandName, brandCenterX, 1);

      drawShieldLogo(ctx, shieldCenterX, 0, iconSize);

      ctx.restore();
    }
  }

  return true;
}

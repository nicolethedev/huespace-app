import type { ExportOptions, Palette, Swatch } from '../types';
import { formatMomentDateTime } from './format';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, isDark: boolean) {
  // Subtle archival paper grain using deterministic pseudo-random speckles
  ctx.save();
  const count = Math.floor((width * height) / 260);
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const alpha = rand() * (isDark ? 0.032 : 0.028);
    ctx.fillStyle = isDark
      ? `rgba(255, 248, 236, ${alpha.toFixed(3)})`
      : `rgba(60, 50, 38, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(truncateText(ctx, current, maxWidth));
  }
  return lines;
}

function drawSwatchComposition(
  ctx: CanvasRenderingContext2D,
  swatches: Swatch[],
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  borderColor: string
) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const count = swatches.length;
  if (count <= 5) {
    const colW = w / count;
    swatches.forEach((swatch, i) => {
      ctx.fillStyle = swatch.hex;
      // +1px overlap avoids hairline subpixel seams between adjacent colours
      ctx.fillRect(x + i * colW, y, Math.ceil(colW) + 1, h);
    });
  } else {
    const cols = count === 6 ? 3 : 4;
    const rows = 2;
    const topCount = Math.ceil(count / 2);
    const bottomCount = count - topCount;
    const rowH = h / rows;

    const topW = w / topCount;
    for (let i = 0; i < topCount; i++) {
      ctx.fillStyle = swatches[i].hex;
      ctx.fillRect(x + i * topW, y, Math.ceil(topW) + 1, Math.ceil(rowH) + 1);
    }

    const bottomW = w / Math.max(bottomCount, cols - 1);
    const actualBottomW = w / bottomCount;
    for (let i = 0; i < bottomCount; i++) {
      ctx.fillStyle = swatches[topCount + i].hex;
      ctx.fillRect(
        x + i * actualBottomW,
        y + rowH,
        Math.ceil(Math.max(actualBottomW, bottomW * 0.5)) + 1,
        Math.ceil(rowH) + 1
      );
    }
  }

  ctx.restore();

  // Subtle recessed inner frame hairline
  ctx.save();
  roundedRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function getThemeColors(finish: ExportOptions['finish']) {
  if (finish === 'charcoal') {
    return {
      isDark: true,
      bg: '#1B1A18',
      cardBg: '#22201D',
      ink: '#F2EDE4',
      inkMuted: '#A79F93',
      inkSoft: '#7B746A',
      rule: 'rgba(242, 237, 228, 0.12)',
      frameBorder: 'rgba(255, 255, 255, 0.1)',
    };
  }
  return {
    isDark: false,
    bg: '#F8F5EF',
    cardBg: '#FDFBF7',
    ink: '#24211D',
    inkMuted: '#6D655B',
    inkSoft: '#968D81',
    rule: 'rgba(36, 33, 29, 0.11)',
    frameBorder: 'rgba(36, 33, 29, 0.08)',
  };
}

function renderPolaroid(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  options: ExportOptions
) {
  const W = 1200;
  const H = 1520;
  const theme = getThemeColors(options.finish);

  // Outer warm archival stock
  ctx.fillStyle = theme.cardBg;
  ctx.fillRect(0, 0, W, H);
  drawPaperGrain(ctx, W, H, theme.isDark);

  // Gentle outer vignette/border
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // Instant-film photo window
  const padX = 76;
  const padTop = 76;
  const photoW = W - padX * 2;
  const photoH = 820;

  drawSwatchComposition(
    ctx,
    palette.swatches,
    padX,
    padTop,
    photoW,
    photoH,
    8,
    theme.frameBorder
  );

  // Bottom Polaroid margin
  let cursorY = padTop + photoH + 64;
  const titleText = palette.title.trim() || 'Untitled moment';

  // Title (left) & Date (right)
  ctx.fillStyle = theme.ink;
  ctx.font = '400 44px "Newsreader", Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  const maxTitleW = options.showDate ? photoW * 0.66 : photoW;
  ctx.fillText(truncateText(ctx, titleText, maxTitleW), padX, cursorY);

  if (options.showDate) {
    ctx.fillStyle = theme.inkSoft;
    ctx.font = '400 20px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(formatMomentDateTime(palette.createdAt), W - padX, cursorY - 6);
    ctx.textAlign = 'left';
  }

  cursorY += 36;

  // Optional one-line reflection
  if (palette.reflection.trim()) {
    ctx.fillStyle = theme.inkMuted;
    ctx.font = 'italic 400 25px "Newsreader", Georgia, serif';
    const lines = wrapLines(ctx, palette.reflection.trim(), photoW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, padX, cursorY);
      cursorY += 34;
    });
    cursorY += 10;
  } else {
    cursorY += 12;
  }

  // Soft divider line
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, cursorY);
  ctx.lineTo(W - padX, cursorY);
  ctx.stroke();

  cursorY += 38;

  // Swatch legend (1 col for 1-4? 2 cols for 2-8 keeps it compact and balanced!)
  const count = palette.swatches.length;
  const cols = count === 1 ? 1 : 2;
  const colGap = 44;
  const colW = (photoW - colGap * (cols - 1)) / cols;
  const rowH = count <= 4 ? 72 : 66;

  palette.swatches.forEach((swatch, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (colW + colGap);
    const y = cursorY + row * rowH;

    // Swatch chip
    ctx.save();
    roundedRect(ctx, x, y, 36, 36, 9);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.strokeStyle = theme.frameBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    const textX = x + 52;
    const availW = colW - 52;
    const label = swatch.name.trim() || `Colour ${i + 1}`;

    if (options.showHex) {
      ctx.fillStyle = theme.ink;
      ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(truncateText(ctx, label, availW), textX, y + 17);

      ctx.fillStyle = theme.inkSoft;
      ctx.font = '400 18px "IBM Plex Mono", monospace';
      ctx.fillText(swatch.hex, textX, y + 40);
    } else {
      ctx.fillStyle = theme.ink;
      ctx.font = '500 23px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(truncateText(ctx, label, availW), textX, y + 26);
    }
  });

  // Subtle huespace.app signature in bottom margin
  if (options.showSignature) {
    ctx.fillStyle = theme.inkSoft;
    ctx.font = '400 20px "Newsreader", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('huespace.app', W - padX, H - 46);
    ctx.textAlign = 'left';
  }
}

function renderGallery(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  options: ExportOptions
) {
  const W = 1200;
  const H = 1600;
  const theme = getThemeColors(options.finish);

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);
  drawPaperGrain(ctx, W, H, theme.isDark);

  const pad = 96;
  const contentW = W - pad * 2;
  let y = 108;

  // Museum eyebrow
  ctx.fillStyle = theme.inkSoft;
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText('COLOUR STUDY', pad, y);

  if (options.showDate) {
    ctx.textAlign = 'right';
    ctx.fillText(formatMomentDateTime(palette.createdAt).toUpperCase(), W - pad, y);
    ctx.textAlign = 'left';
  }

  y += 28;
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();

  y += 72;

  // Title
  const titleText = palette.title.trim() || 'Untitled moment';
  ctx.fillStyle = theme.ink;
  ctx.font = '400 58px "Newsreader", Georgia, serif';
  ctx.fillText(truncateText(ctx, titleText, contentW), pad, y);
  y += 40;

  if (palette.reflection.trim()) {
    ctx.fillStyle = theme.inkMuted;
    ctx.font = 'italic 400 27px "Newsreader", Georgia, serif';
    const lines = wrapLines(ctx, palette.reflection.trim(), contentW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, pad, y);
      y += 38;
    });
    y += 22;
  } else {
    y += 30;
  }

  // Editorial swatch rows
  const count = palette.swatches.length;
  const footerReserve = 120;
  const availH = H - y - footerReserve;
  const gap = count <= 4 ? 26 : 18;
  const rowH = Math.min(186, Math.floor((availH - gap * (count - 1)) / count));
  const chipW = Math.min(240, Math.max(150, Math.floor(rowH * 1.65)));

  palette.swatches.forEach((swatch, i) => {
    const rowY = y + i * (rowH + gap);

    // Subtle card strip
    ctx.save();
    roundedRect(ctx, pad, rowY, contentW, rowH, 16);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Colour block
    const inset = 12;
    ctx.save();
    roundedRect(ctx, pad + inset, rowY + inset, chipW, rowH - inset * 2, 10);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.strokeStyle = theme.frameBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const textX = pad + inset + chipW + 34;
    const centerY = rowY + rowH / 2;
    const label = swatch.name.trim() || `Colour ${i + 1}`;
    const maxNameW = contentW - chipW - (options.showHex ? 230 : 80);

    ctx.fillStyle = theme.ink;
    ctx.font = '400 30px "Newsreader", Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(truncateText(ctx, label, maxNameW), textX, centerY);

    if (options.showHex) {
      ctx.fillStyle = theme.inkSoft;
      ctx.font = '400 22px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(swatch.hex, W - pad - 32, centerY);
      ctx.textAlign = 'left';
    }
    ctx.textBaseline = 'alphabetic';
  });

  // Footer
  const footerY = H - 72;
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, footerY - 34);
  ctx.lineTo(W - pad, footerY - 34);
  ctx.stroke();

  ctx.fillStyle = theme.inkSoft;
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.fillText(`${count} ${count === 1 ? 'colour' : 'colours'} noticed`, pad, footerY);

  if (options.showSignature) {
    ctx.font = '400 24px "Newsreader", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('huespace.app', W - pad, footerY);
    ctx.textAlign = 'left';
  }
}

function renderWallpaper(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  options: ExportOptions
) {
  const W = 1080;
  const H = 1920;
  const theme = getThemeColors(options.finish);

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Soft atmospheric ambient aura using the user's own collected colours
  const glowColors = palette.swatches.slice(0, 3);
  const positions = [
    { x: W * 0.25, y: H * 0.28, r: 540 },
    { x: W * 0.78, y: H * 0.48, r: 520 },
    { x: W * 0.45, y: H * 0.78, r: 560 },
  ];
  glowColors.forEach((swatch, idx) => {
    const pos = positions[idx];
    const grad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, pos.r);
    grad.addColorStop(0, `${swatch.hex}${theme.isDark ? '33' : '2E'}`);
    grad.addColorStop(1, `${swatch.hex}00`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  });

  drawPaperGrain(ctx, W, H, theme.isDark);

  // Leave generous top breathing room (~380px) for phone lock-screen clock
  const cardPadX = 88;
  const cardW = W - cardPadX * 2;
  const cardTop = 410;
  const cardH = 1230;

  // Floating keepsake card
  ctx.save();
  ctx.shadowColor = theme.isDark ? 'rgba(0,0,0,0.42)' : 'rgba(42,35,26,0.09)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundedRect(ctx, cardPadX, cardTop, cardW, cardH, 32);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRect(ctx, cardPadX, cardTop, cardW, cardH, 32);
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  const innerPad = 56;
  const innerW = cardW - innerPad * 2;
  const compTop = cardTop + innerPad;
  const compH = 560;

  drawSwatchComposition(
    ctx,
    palette.swatches,
    cardPadX + innerPad,
    compTop,
    innerW,
    compH,
    18,
    theme.frameBorder
  );

  let y = compTop + compH + 64;
  const titleText = palette.title.trim() || 'Untitled moment';

  ctx.fillStyle = theme.ink;
  ctx.font = '400 44px "Newsreader", Georgia, serif';
  ctx.fillText(truncateText(ctx, titleText, innerW), cardPadX + innerPad, y);
  y += 34;

  if (options.showDate) {
    ctx.fillStyle = theme.inkSoft;
    ctx.font = '400 19px "IBM Plex Mono", monospace';
    ctx.fillText(formatMomentDateTime(palette.createdAt), cardPadX + innerPad, y);
    y += 36;
  }

  if (palette.reflection.trim()) {
    ctx.fillStyle = theme.inkMuted;
    ctx.font = 'italic 400 24px "Newsreader", Georgia, serif';
    const lines = wrapLines(ctx, palette.reflection.trim(), innerW, 2);
    lines.forEach((line) => {
      ctx.fillText(line, cardPadX + innerPad, y);
      y += 32;
    });
    y += 12;
  } else {
    y += 10;
  }

  // Divider
  ctx.strokeStyle = theme.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardPadX + innerPad, y);
  ctx.lineTo(cardPadX + cardW - innerPad, y);
  ctx.stroke();
  y += 38;

  // Swatches list (2 columns for compact fit)
  const count = palette.swatches.length;
  const cols = count === 1 ? 1 : 2;
  const colGap = 32;
  const colW = (innerW - colGap * (cols - 1)) / cols;
  const rowH = count <= 4 ? 76 : 68;

  palette.swatches.forEach((swatch, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = cardPadX + innerPad + col * (colW + colGap);
    const sy = y + row * rowH;

    ctx.save();
    roundedRect(ctx, x, sy, 32, 32, 8);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.strokeStyle = theme.frameBorder;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const textX = x + 46;
    const availW = colW - 46;
    const label = swatch.name.trim() || `Colour ${i + 1}`;

    ctx.fillStyle = theme.ink;
    ctx.font = '500 21px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(truncateText(ctx, label, availW), textX, sy + (options.showHex ? 15 : 23));

    if (options.showHex) {
      ctx.fillStyle = theme.inkSoft;
      ctx.font = '400 17px "IBM Plex Mono", monospace';
      ctx.fillText(swatch.hex, textX, sy + 37);
    }
  });

  if (options.showSignature) {
    ctx.fillStyle = theme.inkSoft;
    ctx.font = '400 24px "Newsreader", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('huespace.app', W / 2, H - 110);
    ctx.textAlign = 'left';
  }
}

export async function renderKeepsakeCanvas(
  palette: Palette,
  options: ExportOptions
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails offline
    }
  }

  const canvas = document.createElement('canvas');
  if (options.style === 'polaroid') {
    canvas.width = 1200;
    canvas.height = 1520;
  } else if (options.style === 'gallery') {
    canvas.width = 1200;
    canvas.height = 1600;
  } else {
    canvas.width = 1080;
    canvas.height = 1920;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (options.style === 'polaroid') {
    renderPolaroid(ctx, palette, options);
  } else if (options.style === 'gallery') {
    renderGallery(ctx, palette, options);
  } else {
    renderWallpaper(ctx, palette, options);
  }

  return canvas;
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not export keepsake image'));
      },
      'image/png',
      1
    );
  });
}

export function buildKeepsakeFilename(palette: Palette, style: ExportOptions['style']): string {
  const slug = (palette.title.trim() || 'moment')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  return `huespace-${slug || 'moment'}-${style}.png`;
}

export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const testFile = new File([new Uint8Array([1])], 'test.png', { type: 'image/png' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}

/**
 * Shares the keepsake PNG via the native Share Sheet.
 * Intentionally passes ONLY `files` (no title/text/url) so iOS Safari routes
 * raw images cleanly to Apple Journal, Photos, and Notes.
 */
export async function shareKeepsakeImage(blob: Blob, filename: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  const file = new File([blob], filename, { type: 'image/png' });
  const shareData: ShareData = { files: [file] };

  if (!navigator.canShare || !navigator.canShare(shareData)) {
    return 'unsupported';
  }

  try {
    await navigator.share(shareData);
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    throw err;
  }
}

export function downloadKeepsakeBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import type { Palette } from '../types';

export function formatMomentDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMomentTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatMomentDateTime(timestamp: number): string {
  return `${formatMomentDate(timestamp)} · ${formatMomentTime(timestamp)}`;
}

/**
 * Formats a clean, poetic text note ready to paste into Apple Journal, Notes, etc.
 */
export function formatPaletteNotes(palette: Palette): string {
  const lines: string[] = [];

  const title = palette.title.trim() || 'Untitled moment';
  lines.push(title);
  lines.push(formatMomentDateTime(palette.createdAt));

  if (palette.reflection.trim()) {
    lines.push('');
    lines.push(`“${palette.reflection.trim()}”`);
  }

  lines.push('');
  palette.swatches.forEach((swatch, index) => {
    const label = swatch.name.trim() || `Colour ${index + 1}`;
    lines.push(`• ${label} — ${swatch.hex}`);
  });

  lines.push('');
  lines.push('Noticed with huespace.app');
  return lines.join('\n');
}

export function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

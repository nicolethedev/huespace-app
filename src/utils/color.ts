import type { HSL, HSV, RGB } from '../types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHsl(hsl: HSL): HSL {
  return {
    h: ((Math.round(hsl.h) % 360) + 360) % 360,
    s: clamp(Math.round(hsl.s), 0, 100),
    l: clamp(Math.round(hsl.l), 0, 100),
  };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = ((hsl.h % 360) + 360) % 360;
  const s = clamp(hsl.s, 0, 100) / 100;
  const l = clamp(hsl.l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (h < 60) {
    rPrime = c;
    gPrime = x;
  } else if (h < 120) {
    rPrime = x;
    gPrime = c;
  } else if (h < 180) {
    gPrime = c;
    bPrime = x;
  } else if (h < 240) {
    gPrime = x;
    bPrime = c;
  } else if (h < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  return {
    r: Math.round((rPrime + m) * 255),
    g: Math.round((gPrime + m) * 255),
    b: Math.round((bPrime + m) * 255),
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hslToCss(hsl: HSL): string {
  return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
}

export function hslToHsv(hsl: HSL): HSV {
  const h = ((hsl.h % 360) + 360) % 360;
  const s = clamp(hsl.s, 0, 100) / 100;
  const l = clamp(hsl.l, 0, 100) / 100;

  const v = l + s * Math.min(l, 1 - l);
  const sv = v === 0 ? 0 : 2 * (1 - l / v);

  return {
    h,
    s: sv * 100,
    v: v * 100,
  };
}

export function hsvToHsl(hsv: HSV): HSL {
  const h = ((hsv.h % 360) + 360) % 360;
  const s = clamp(hsv.s, 0, 100) / 100;
  const v = clamp(hsv.v, 0, 100) / 100;

  const l = v * (1 - s / 2);
  const sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);

  return {
    h: Math.round(h),
    s: Math.round(sl * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Relative luminance per WCAG 2.1 (0 = black, 1 = white)
 */
export function getRelativeLuminance(hsl: HSL): number {
  const { r, g, b } = hslToRgb(hsl);
  const linearize = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Returns true if dark text/icons provide better readability over this colour
 */
export function prefersDarkInk(hsl: HSL): boolean {
  return getRelativeLuminance(hsl) > 0.34;
}

/**
 * Gentle, organic starting tones so each new swatch opens on a calm,
 * low-stimulation canvas rather than harsh neon red.
 */
const CALM_STARTING_TONES: HSL[] = [
  { h: 28, s: 24, l: 64 },  // warm clay
  { h: 152, s: 18, l: 58 }, // soft sage
  { h: 215, s: 20, l: 60 }, // misty slate
  { h: 38, s: 28, l: 72 },  // linen oat
  { h: 350, s: 20, l: 66 }, // dusty rose
  { h: 192, s: 18, l: 56 }, // rain glass
  { h: 85, s: 15, l: 62 },  // lichen
  { h: 268, s: 16, l: 64 }, // twilight lavender
];

export function getCalmStartingColor(index: number): HSL {
  return { ...CALM_STARTING_TONES[index % CALM_STARTING_TONES.length] };
}

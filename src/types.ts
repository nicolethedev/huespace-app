export interface HSL {
  /** Hue: 0 - 360 */
  h: number;
  /** Saturation: 0 - 100 */
  s: number;
  /** Lightness: 0 - 100 */
  l: number;
}

export interface HSV {
  /** Hue: 0 - 360 */
  h: number;
  /** Saturation: 0 - 100 */
  s: number;
  /** Value (brightness): 0 - 100 */
  v: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface Swatch {
  id: string;
  hsl: HSL;
  hex: string;
  name: string;
  createdAt: number;
}

export interface Palette {
  id: string;
  title: string;
  reflection: string;
  swatches: Swatch[];
  createdAt: number;
  updatedAt: number;
  promptUsed?: string;
}

export type ThemePreference = 'light' | 'dim' | 'system';

export interface AppSettings {
  showPrompts: boolean;
  saveArchive: boolean;
  theme: ThemePreference;
  reducedMotion: boolean;
  largerText: boolean;
  highContrast: boolean;
  showColorHints: boolean;
  preferredPickerMode: 'field' | 'hsl';
}

export type AppView = 'home' | 'matcher' | 'review' | 'archive';

export type ExportStyle = 'polaroid' | 'gallery' | 'wallpaper';
export type ExportFinish = 'paper' | 'charcoal';

export interface ExportOptions {
  style: ExportStyle;
  finish: ExportFinish;
  showDate: boolean;
  showHex: boolean;
  showSignature: boolean;
}

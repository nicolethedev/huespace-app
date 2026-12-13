import type { AppSettings, Palette } from '../types';

const KEYS = {
  settings: 'huespace.app:settings:v1',
  archive: 'huespace.app:archive:v1',
  draft: 'huespace.app:draft:v1',
} as const;

const LEGACY_KEYS = {
  settings: 'hue.space:settings:v1',
  archive: 'hue.space:archive:v1',
  draft: 'hue.space:draft:v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  showPrompts: true,
  saveArchive: true,
  theme: 'system',
  reducedMotion: false,
  largerText: false,
  highContrast: false,
  showColorHints: false,
  preferredPickerMode: 'field',
};

function safeRead<T>(key: string, fallback: T, legacyKey?: string): T {
  try {
    const raw =
      window.localStorage.getItem(key) ??
      (legacyKey ? window.localStorage.getItem(legacyKey) : null);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode storage errors gracefully
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): AppSettings {
  const saved = safeRead<Partial<AppSettings>>(KEYS.settings, {}, LEGACY_KEYS.settings);
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.settings, settings);
}

export function loadArchive(): Palette[] {
  const data = safeRead<Palette[]>(KEYS.archive, [], LEGACY_KEYS.archive);
  return Array.isArray(data) ? data : [];
}

export function saveArchive(palettes: Palette[]): void {
  safeWrite(KEYS.archive, palettes);
}

export function clearArchiveStorage(): void {
  safeRemove(KEYS.archive);
  safeRemove(LEGACY_KEYS.archive);
}

export function loadDraft(): Palette | null {
  return safeRead<Palette | null>(KEYS.draft, null, LEGACY_KEYS.draft);
}

export function saveDraft(palette: Palette | null): void {
  if (!palette) {
    safeRemove(KEYS.draft);
    safeRemove(LEGACY_KEYS.draft);
    return;
  }
  safeWrite(KEYS.draft, palette);
}

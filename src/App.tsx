import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { AppSettings, AppView, HSL, Palette, Swatch } from './types';
import { pickRandomPrompt } from './data/prompts';
import { getCalmStartingColor, hslToHex, normalizeHsl } from './utils/color';
import { makeId } from './utils/format';
import {
  clearArchiveStorage,
  loadArchive,
  loadDraft,
  loadSettings,
  saveArchive,
  saveDraft,
  saveSettings,
} from './utils/storage';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { FullscreenMatcher } from './components/FullscreenMatcher';
import { PaletteReviewView } from './components/PaletteReviewView';
import { ArchiveView } from './components/ArchiveView';
import { ExportStudioModal } from './components/ExportStudioModal';
import { SettingsDrawer } from './components/SettingsDrawer';

const MAX_SWATCHES = 8;

function createEmptyPalette(promptUsed?: string): Palette {
  const now = Date.now();
  return {
    id: makeId('pal'),
    title: '',
    reflection: '',
    swatches: [],
    createdAt: now,
    updatedAt: now,
    promptUsed,
  };
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [archive, setArchive] = useState<Palette[]>(() => loadArchive());
  const [activePalette, setActivePalette] = useState<Palette | null>(() => loadDraft());
  const [view, setView] = useState<AppView>('home');
  const [prompt, setPrompt] = useState<string>(() => pickRandomPrompt());

  // Matcher state
  const [editingSwatchId, setEditingSwatchId] = useState<string | null>(null);
  const [matcherSeedColor, setMatcherSeedColor] = useState<HSL>(() =>
    getCalmStartingColor(0)
  );

  // Overlays
  const [exportOpen, setExportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Reversible undo state
  const [recentlyRemovedSwatch, setRecentlyRemovedSwatch] = useState<{
    swatch: Swatch;
    index: number;
  } | null>(null);
  const undoSwatchTimer = useRef<number | null>(null);

  const [recentlyDeletedPalette, setRecentlyDeletedPalette] = useState<Palette | null>(null);
  const undoPaletteTimer = useRef<number | null>(null);

  // OS preferences
  const [osPrefersDark, setOsPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [osPrefersReducedMotion, setOsPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onDark = (e: MediaQueryListEvent) => setOsPrefersDark(e.matches);
    const onMotion = (e: MediaQueryListEvent) => setOsPrefersReducedMotion(e.matches);
    darkMq.addEventListener('change', onDark);
    motionMq.addEventListener('change', onMotion);
    return () => {
      darkMq.removeEventListener('change', onDark);
      motionMq.removeEventListener('change', onMotion);
    };
  }, []);

  const isDimTheme =
    settings.theme === 'dim' || (settings.theme === 'system' && osPrefersDark);
  const effectiveReducedMotion = settings.reducedMotion || osPrefersReducedMotion;

  // Apply accessibility & theme attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', isDimTheme ? 'dim' : 'light');
    root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');
    root.setAttribute('data-text-size', settings.largerText ? 'large' : 'normal');
    root.setAttribute('data-reduced-motion', effectiveReducedMotion ? 'true' : 'false');

    if (view !== 'matcher') {
      const meta = document.getElementById('meta-theme-color');
      meta?.setAttribute('content', isDimTheme ? '#161513' : '#F5F2EC');
    }
  }, [
    isDimTheme,
    settings.highContrast,
    settings.largerText,
    effectiveReducedMotion,
    view,
  ]);

  // Persist settings, archive, and active draft
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveArchive(archive);
  }, [archive]);

  useEffect(() => {
    saveDraft(activePalette);
  }, [activePalette]);

  // Helper to sync active palette into local archive when archive saving is enabled
  const syncPaletteToArchive = useCallback(
    (palette: Palette) => {
      if (!settings.saveArchive || palette.swatches.length === 0) return;
      setArchive((prev) => {
        const exists = prev.some((p) => p.id === palette.id);
        const updated = exists
          ? prev.map((p) => (p.id === palette.id ? palette : p))
          : [palette, ...prev];
        return [...updated].sort((a, b) => b.createdAt - a.createdAt);
      });
    },
    [settings.saveArchive]
  );

  const commitActivePalette = useCallback(
    (updater: (current: Palette) => Palette) => {
      setActivePalette((prev) => {
        const base = prev ?? createEmptyPalette(settings.showPrompts ? prompt : undefined);
        const next = { ...updater(base), updatedAt: Date.now() };
        syncPaletteToArchive(next);
        return next;
      });
    },
    [prompt, settings.showPrompts, syncPaletteToArchive]
  );

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleStartNew = () => {
    const fresh = createEmptyPalette(settings.showPrompts ? prompt : undefined);
    setActivePalette(fresh);
    setEditingSwatchId(null);
    setMatcherSeedColor(getCalmStartingColor(0));
    setView('matcher');
  };

  const handleContinueDraft = () => {
    const current =
      activePalette ?? createEmptyPalette(settings.showPrompts ? prompt : undefined);
    setActivePalette(current);
    setEditingSwatchId(null);
    setMatcherSeedColor(getCalmStartingColor(current.swatches.length));
    setView('matcher');
  };

  const handleCaptureColor = (hsl: HSL) => {
    const clean = normalizeHsl(hsl);
    const newSwatch: Swatch = {
      id: makeId('sw'),
      hsl: clean,
      hex: hslToHex(clean),
      name: '',
      createdAt: Date.now(),
    };

    const nextCount = (activePalette?.swatches.length ?? 0) + 1;
    commitActivePalette((current) => {
      if (current.swatches.length >= MAX_SWATCHES) return current;
      return {
        ...current,
        swatches: [...current.swatches, newSwatch],
      };
    });

    if (nextCount >= MAX_SWATCHES) {
      // Gently transition to review once the 8th colour is gathered
      window.setTimeout(() => {
        setEditingSwatchId(null);
        setView('review');
      }, 420);
    } else {
      // Slightly shift starting colour for the next observation while staying calm
      setMatcherSeedColor(getCalmStartingColor(nextCount));
    }
  };

  const handleUpdateSwatchColor = (swatchId: string, hsl: HSL) => {
    const clean = normalizeHsl(hsl);
    commitActivePalette((current) => ({
      ...current,
      swatches: current.swatches.map((s) =>
        s.id === swatchId ? { ...s, hsl: clean, hex: hslToHex(clean) } : s
      ),
    }));
    setEditingSwatchId(null);
    setView('review');
  };

  const handleSelectSwatchToEdit = (swatch: Swatch) => {
    setEditingSwatchId(swatch.id);
    setMatcherSeedColor(swatch.hsl);
    setView('matcher');
  };

  const handleUpdatePaletteMeta = (patch: Partial<Pick<Palette, 'title' | 'reflection'>>) => {
    commitActivePalette((current) => ({ ...current, ...patch }));
  };

  const handleUpdateSwatchName = (swatchId: string, name: string) => {
    commitActivePalette((current) => ({
      ...current,
      swatches: current.swatches.map((s) => (s.id === swatchId ? { ...s, name } : s)),
    }));
  };

  const handleMoveSwatch = (swatchId: string, direction: 'up' | 'down') => {
    commitActivePalette((current) => {
      const idx = current.swatches.findIndex((s) => s.id === swatchId);
      if (idx === -1) return current;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= current.swatches.length) return current;
      const next = [...current.swatches];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...current, swatches: next };
    });
  };

  const handleRemoveSwatch = (swatch: Swatch) => {
    const index = activePalette?.swatches.findIndex((s) => s.id === swatch.id) ?? 0;
    commitActivePalette((current) => ({
      ...current,
      swatches: current.swatches.filter((s) => s.id !== swatch.id),
    }));

    setRecentlyRemovedSwatch({ swatch, index });
    if (undoSwatchTimer.current) window.clearTimeout(undoSwatchTimer.current);
    undoSwatchTimer.current = window.setTimeout(() => {
      setRecentlyRemovedSwatch(null);
    }, 6000);
  };

  const handleUndoRemoveSwatch = () => {
    if (!recentlyRemovedSwatch) return;
    const { swatch, index } = recentlyRemovedSwatch;
    commitActivePalette((current) => {
      const next = [...current.swatches];
      next.splice(Math.min(index, next.length), 0, swatch);
      return { ...current, swatches: next };
    });
    setRecentlyRemovedSwatch(null);
    if (undoSwatchTimer.current) window.clearTimeout(undoSwatchTimer.current);
  };

  const handleOpenArchivePalette = (palette: Palette) => {
    setActivePalette(palette);
    setEditingSwatchId(null);
    setView('review');
  };

  const handleDeleteArchivePalette = (palette: Palette) => {
    setArchive((prev) => prev.filter((p) => p.id !== palette.id));
    if (activePalette?.id === palette.id) {
      setActivePalette(null);
    }
    setRecentlyDeletedPalette(palette);
    if (undoPaletteTimer.current) window.clearTimeout(undoPaletteTimer.current);
    undoPaletteTimer.current = window.setTimeout(() => {
      setRecentlyDeletedPalette(null);
    }, 6000);
  };

  const handleUndoDeletePalette = () => {
    if (!recentlyDeletedPalette) return;
    const restored = recentlyDeletedPalette;
    setArchive((prev) =>
      [restored, ...prev.filter((p) => p.id !== restored.id)].sort(
        (a, b) => b.createdAt - a.createdAt
      )
    );
    setRecentlyDeletedPalette(null);
    if (undoPaletteTimer.current) window.clearTimeout(undoPaletteTimer.current);
  };

  const handleClearArchive = () => {
    setArchive([]);
    clearArchiveStorage();
  };

  const currentSwatches = useMemo(
    () => activePalette?.swatches ?? [],
    [activePalette]
  );

  return (
    <div className="relative min-h-[100dvh] text-[var(--ink-primary)]">
      {view !== 'matcher' && (
        <AmbientBackdrop
          swatches={view === 'review' ? currentSwatches : []}
          breathing={view === 'home'}
          isDim={isDimTheme}
        />
      )}

      {view !== 'matcher' && (
        <Header
          currentView={view}
          archiveCount={archive.length}
          onGoHome={() => setView('home')}
          onOpenArchive={() => setView('archive')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      <div className={view === 'matcher' ? '' : 'relative z-10'}>
      {view === 'home' && (
        <HomeView
          prompt={prompt}
          showPrompts={settings.showPrompts}
          draftPalette={activePalette}
          reducedMotion={effectiveReducedMotion}
          onShufflePrompt={() => setPrompt((prev) => pickRandomPrompt(prev))}
          onStartNew={handleStartNew}
          onContinueDraft={handleContinueDraft}
          onReviewDraft={() => setView('review')}
        />
      )}

      {view === 'matcher' && (
        <FullscreenMatcher
          initialColor={matcherSeedColor}
          collectedSwatches={currentSwatches}
          editingSwatchId={editingSwatchId}
          pickerMode={settings.preferredPickerMode}
          showColorHints={settings.showColorHints}
          reducedMotion={effectiveReducedMotion}
          onChangePickerMode={(preferredPickerMode) =>
            handleUpdateSettings({ preferredPickerMode })
          }
          onCaptureColor={handleCaptureColor}
          onUpdateSwatch={handleUpdateSwatchColor}
          onSelectSwatchToEdit={handleSelectSwatchToEdit}
          onFinishToReview={() => {
            setEditingSwatchId(null);
            setView('review');
          }}
          onBack={() => {
            setEditingSwatchId(null);
            if (currentSwatches.length > 0) {
              setView('review');
            } else {
              setView('home');
            }
          }}
        />
      )}

      {view === 'review' && activePalette && (
        <PaletteReviewView
          palette={activePalette}
          reducedMotion={effectiveReducedMotion}
          saveArchiveEnabled={settings.saveArchive}
          showColorHints={settings.showColorHints}
          onUpdatePaletteMeta={handleUpdatePaletteMeta}
          onUpdateSwatchName={handleUpdateSwatchName}
          onEditSwatchColor={handleSelectSwatchToEdit}
          onMoveSwatch={handleMoveSwatch}
          onRemoveSwatch={handleRemoveSwatch}
          onUndoRemoveSwatch={handleUndoRemoveSwatch}
          recentlyRemoved={recentlyRemovedSwatch?.swatch ?? null}
          onAddAnotherColor={() => {
            setEditingSwatchId(null);
            setMatcherSeedColor(getCalmStartingColor(activePalette.swatches.length));
            setView('matcher');
          }}
          onOpenExport={() => setExportOpen(true)}
          onStartNewMoment={handleStartNew}
        />
      )}

      {view === 'archive' && (
        <ArchiveView
          palettes={archive}
          saveArchiveEnabled={settings.saveArchive}
          reducedMotion={effectiveReducedMotion}
          recentlyDeletedPalette={recentlyDeletedPalette}
          onOpenPalette={handleOpenArchivePalette}
          onDeletePalette={handleDeleteArchivePalette}
          onUndoDeletePalette={handleUndoDeletePalette}
          onStartNew={handleStartNew}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}
      </div>

      <AnimatePresence>
        {exportOpen && activePalette && activePalette.swatches.length > 0 && (
          <ExportStudioModal
            palette={activePalette}
            isDimTheme={isDimTheme}
            reducedMotion={effectiveReducedMotion}
            onClose={() => setExportOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {settingsOpen && (
          <SettingsDrawer
            settings={settings}
            archiveCount={archive.length}
            reducedMotion={effectiveReducedMotion}
            onUpdateSettings={handleUpdateSettings}
            onClearArchive={handleClearArchive}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

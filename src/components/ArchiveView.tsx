import { AnimatePresence, motion } from 'framer-motion';
import { Plus, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { Palette } from '../types';
import { formatMomentDate } from '../utils/format';

interface ArchiveViewProps {
  palettes: Palette[];
  saveArchiveEnabled: boolean;
  reducedMotion: boolean;
  recentlyDeletedPalette: Palette | null;
  onOpenPalette: (palette: Palette) => void;
  onDeletePalette: (palette: Palette) => void;
  onUndoDeletePalette: () => void;
  onStartNew: () => void;
  onOpenSettings: () => void;
}

export function ArchiveView({
  palettes,
  saveArchiveEnabled,
  reducedMotion,
  recentlyDeletedPalette,
  onOpenPalette,
  onDeletePalette,
  onUndoDeletePalette,
  onStartNew,
  onOpenSettings,
}: ArchiveViewProps) {
  return (
    <main className="pb-safe mx-auto w-full max-w-5xl px-5 pt-4 pb-24 sm:px-8 sm:pt-6">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-soft text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Local archive
            </p>
            <h1 className="font-serif-editorial mt-1 text-3xl text-[var(--ink-primary)] sm:text-4xl">
              Some moments you noticed
            </h1>
          </div>

          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--accent-bg)] px-5 py-2.5 text-sm font-medium text-[var(--accent-ink)] shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            <span>Notice new colours</span>
          </button>
        </div>

        {!saveArchiveEnabled && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-5 py-4 text-sm text-[var(--ink-secondary)]">
            <span>
              Local archive saving is currently paused. New sessions won’t be stored automatically.
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
          </div>
        )}

        {palettes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-20 text-center shadow-[var(--shadow-soft)]">
            <div className="mb-5 flex items-center gap-2">
              {['#D9B6A1', '#A6BDB0', '#AEB2C7', '#DFC99E'].map((c) => (
                <span
                  key={c}
                  className="h-6 w-6 rounded-full opacity-75 ring-1 ring-black/10"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              Your shelf is quiet
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
              Palettes you notice stay privately right here in your browser—no accounts, no cloud.
            </p>
            <button
              type="button"
              onClick={onStartNew}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-bg)] px-6 py-3 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Begin your first palette</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {palettes.map((palette) => (
              <article
                key={palette.id}
                className="group relative flex flex-col rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenPalette(palette)}
                  className="flex flex-1 flex-col text-left focus:outline-none"
                >
                  {/* Mini Polaroid colour window */}
                  <div className="mb-4 flex h-44 w-full overflow-hidden rounded-xl ring-1 ring-black/8">
                    {palette.swatches.map((swatch) => (
                      <div
                        key={swatch.id}
                        className="h-full flex-1"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>

                  {/* Polaroid bottom margin */}
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-serif-editorial truncate text-xl text-[var(--ink-primary)]">
                      {palette.title.trim() || 'Untitled moment'}
                    </h2>
                    <span className="font-mono-soft shrink-0 text-[11px] text-[var(--ink-muted)]">
                      {formatMomentDate(palette.createdAt)}
                    </span>
                  </div>

                  {palette.reflection.trim() ? (
                    <p className="font-serif-editorial mt-1 line-clamp-2 text-sm italic text-[var(--ink-secondary)]">
                      {palette.reflection}
                    </p>
                  ) : (
                    <p className="mt-1 truncate text-xs text-[var(--ink-muted)]">
                      {palette.swatches
                        .map((s) => s.name.trim())
                        .filter(Boolean)
                        .slice(0, 3)
                        .join(' · ') || `${palette.swatches.length} colours noticed`}
                    </p>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-soft)] pt-3">
                  <span className="font-mono-soft text-[11px] text-[var(--ink-muted)]">
                    {palette.swatches.length}{' '}
                    {palette.swatches.length === 1 ? 'colour' : 'colours'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeletePalette(palette)}
                    aria-label={`Delete ${palette.title || 'untitled moment'}`}
                    className="rounded-full p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </motion.div>

      {/* Reversible undo pill for deleted archive moments */}
      <AnimatePresence>
        {recentlyDeletedPalette && (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pb-safe fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm shadow-[var(--shadow-card)] backdrop-blur-xl">
              <span className="text-[var(--ink-secondary)]">
                Removed “{recentlyDeletedPalette.title.trim() || 'Untitled moment'}”
              </span>
              <button
                type="button"
                onClick={onUndoDeletePalette}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Undo</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

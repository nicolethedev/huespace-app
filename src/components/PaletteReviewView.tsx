import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Palette as PaletteIcon,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
} from 'lucide-react';
import type { Palette, Swatch } from '../types';
import { describeColor } from '../utils/color';
import { formatMomentDateTime } from '../utils/format';

const MAX_SWATCHES = 8;

interface PaletteReviewViewProps {
  palette: Palette;
  reducedMotion: boolean;
  saveArchiveEnabled: boolean;
  showColorHints: boolean;
  onUpdatePaletteMeta: (patch: Partial<Pick<Palette, 'title' | 'reflection'>>) => void;
  onUpdateSwatchName: (swatchId: string, name: string) => void;
  onEditSwatchColor: (swatch: Swatch) => void;
  onMoveSwatch: (swatchId: string, direction: 'up' | 'down') => void;
  onRemoveSwatch: (swatch: Swatch) => void;
  onUndoRemoveSwatch: () => void;
  recentlyRemoved: Swatch | null;
  onAddAnotherColor: () => void;
  onOpenExport: () => void;
  onStartNewMoment: () => void;
}

export function PaletteReviewView({
  palette,
  reducedMotion,
  saveArchiveEnabled,
  showColorHints,
  onUpdatePaletteMeta,
  onUpdateSwatchName,
  onEditSwatchColor,
  onMoveSwatch,
  onRemoveSwatch,
  onUndoRemoveSwatch,
  recentlyRemoved,
  onAddAnotherColor,
  onOpenExport,
  onStartNewMoment,
}: PaletteReviewViewProps) {
  const [copiedHexId, setCopiedHexId] = useState<string | null>(null);

  const handleCopyHex = async (swatch: Swatch) => {
    try {
      await navigator.clipboard.writeText(swatch.hex);
      setCopiedHexId(swatch.id);
      window.setTimeout(() => {
        setCopiedHexId((curr) => (curr === swatch.id ? null : curr));
      }, 1400);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const canAddMore = palette.swatches.length < MAX_SWATCHES;

  return (
    <main className="pb-safe mx-auto w-full max-w-4xl px-5 pt-4 pb-24 sm:px-8 sm:pt-6">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        {/* Editorial header + colour study ribbon */}
        <section className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-soft)] sm:p-7">
          {/* Continuous swatch ribbon */}
          {palette.swatches.length > 0 ? (
            <div className="mb-6 flex h-24 w-full overflow-hidden rounded-2xl ring-1 ring-black/8 sm:h-32">
              {palette.swatches.map((swatch, idx) => (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => onEditSwatchColor(swatch)}
                  title={`Refine ${swatch.name || `colour ${idx + 1}`} (${swatch.hex})`}
                  aria-label={`Refine ${swatch.name || `colour ${idx + 1}`}`}
                  className="group relative h-full flex-1 transition-all duration-300 hover:flex-[1.2] focus-visible:z-10"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span className="sr-only">Edit colour {swatch.hex}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mb-6 flex h-24 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] text-sm text-[var(--ink-muted)] sm:h-28">
              <span>No colours in this moment yet</span>
            </div>
          )}

          {/* Title, timestamp, and optional reflection */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <input
                type="text"
                value={palette.title}
                maxLength={60}
                onChange={(e) => onUpdatePaletteMeta({ title: e.target.value })}
                placeholder="Name this moment (optional)…"
                aria-label="Palette title"
                className="font-serif-editorial w-full bg-transparent text-2xl text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none sm:text-3xl"
              />
              <span className="font-mono-soft shrink-0 text-xs text-[var(--ink-muted)]">
                {formatMomentDateTime(palette.createdAt)}
              </span>
            </div>

            <input
              type="text"
              value={palette.reflection}
              maxLength={140}
              onChange={(e) => onUpdatePaletteMeta({ reflection: e.target.value })}
              placeholder="A quiet note about where you are or how this moment feels (optional)…"
              aria-label="Optional reflection note"
              className="font-serif-editorial w-full bg-transparent text-base italic text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)]/65 focus:outline-none sm:text-lg"
            />
          </div>

          {/* Primary toolbar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              {canAddMore && (
                <button
                  type="button"
                  onClick={onAddAnotherColor}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.8} />
                  <span>Notice another</span>
                  <span className="font-mono-soft text-xs text-[var(--ink-muted)]">
                    {palette.swatches.length}/{MAX_SWATCHES}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onStartNewMoment}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <PaletteIcon className="h-4 w-4" strokeWidth={1.7} />
                <span>New moment</span>
              </button>
            </div>

            <button
              type="button"
              disabled={palette.swatches.length === 0}
              onClick={onOpenExport}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-bg)] px-5 py-2.5 text-sm font-medium text-[var(--accent-ink)] shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-4 w-4" strokeWidth={1.8} />
              <span>Create your keepsake</span>
            </button>
          </div>
        </section>

        {/* Swatch naming cards */}
        <section aria-label="Noticed colours" className="space-y-3">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="font-serif-editorial text-xl text-[var(--ink-primary)]">
              What you noticed
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Give your colours a name to remember it in this moment.
            </p>
          </div>

          {palette.swatches.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-12 text-center">
              <p className="font-serif-editorial text-xl text-[var(--ink-secondary)]">
                Your palette is clear.
              </p>
              <button
                type="button"
                onClick={onAddAnotherColor}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--accent-bg)] px-5 py-2.5 text-sm font-medium text-[var(--accent-ink)]"
              >
                <Plus className="h-4 w-4" />
                <span>Notice a colour</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {palette.swatches.map((swatch, index) => (
                <div
                  key={swatch.id}
                  className="group flex items-center gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3.5 transition-colors hover:border-[var(--border-strong)]"
                >
                  {/* Tap colour square to refine in full-screen matcher */}
                  <button
                    type="button"
                    onClick={() => onEditSwatchColor(swatch)}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl shadow-xs ring-1 ring-black/10 transition-transform hover:scale-[1.03]"
                    style={{ backgroundColor: swatch.hex }}
                    aria-label={`Refine colour ${swatch.name || index + 1} (${swatch.hex})`}
                    title="Tap to refine colour full-screen"
                  >
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/15 group-hover:opacity-100">
                      <Sliders className="h-4 w-4 text-white drop-shadow" strokeWidth={1.8} />
                    </span>
                  </button>

                  {/* Name input + hex copy */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={swatch.name}
                      maxLength={48}
                      onChange={(e) => onUpdateSwatchName(swatch.id, e.target.value)}
                      placeholder={`Colour ${index + 1} — what did you see?`}
                      aria-label={`Description for colour ${index + 1}`}
                      className="w-full rounded-lg bg-transparent py-0.5 text-sm font-medium text-[var(--ink-primary)] placeholder:font-normal placeholder:text-[var(--ink-muted)]/75 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch)}
                        className="font-mono-soft inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--ink-primary)]"
                        title="Copy hex code"
                      >
                        <span>{swatch.hex}</span>
                        {copiedHexId === swatch.id ? (
                          <Check className="h-3 w-3" strokeWidth={2} />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60" strokeWidth={1.8} />
                        )}
                      </button>
                      {showColorHints && (
                        <span className="text-xs capitalize text-[var(--ink-muted)]">
                          {describeColor(swatch.hsl)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditSwatchColor(swatch)}
                        className="text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                      >
                        Adjust
                      </button>
                    </div>
                  </div>

                  {/* Reorder & remove controls */}
                  <div className="flex flex-col items-center gap-0.5">
                    {palette.swatches.length > 1 && (
                      <div className="flex items-center">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => onMoveSwatch(swatch.id, 'up')}
                          aria-label="Move colour earlier"
                          className="rounded-lg p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] disabled:opacity-25"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === palette.swatches.length - 1}
                          onClick={() => onMoveSwatch(swatch.id, 'down')}
                          aria-label="Move colour later"
                          className="rounded-lg p-1 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] disabled:opacity-25"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveSwatch(swatch)}
                      aria-label={`Remove ${swatch.name || `colour ${index + 1}`}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {saveArchiveEnabled && palette.swatches.length > 0 && (
            <p className="pt-2 text-center text-xs text-[var(--ink-muted)]">
              Saved to your browser archive, only on this device.
            </p>
          )}
        </section>
      </motion.div>

      {/* Calm reversible Undo pill instead of scary delete alerts */}
      <AnimatePresence>
        {recentlyRemoved && (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pb-safe fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm shadow-[var(--shadow-card)] backdrop-blur-xl">
              <span
                className="h-4 w-4 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: recentlyRemoved.hex }}
              />
              <span className="text-[var(--ink-secondary)]">
                Removed {recentlyRemoved.name || recentlyRemoved.hex}
              </span>
              <button
                type="button"
                onClick={onUndoRemoveSwatch}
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

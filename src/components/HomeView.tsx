import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react';
import type { Palette } from '../types';
import { getTimeGreeting } from '../data/prompts';

interface HomeViewProps {
  prompt: string;
  showPrompts: boolean;
  draftPalette: Palette | null;
  reducedMotion: boolean;
  onShufflePrompt: () => void;
  onStartNew: () => void;
  onContinueDraft: () => void;
  onReviewDraft: () => void;
}

export function HomeView({
  prompt,
  showPrompts,
  draftPalette,
  reducedMotion,
  onShufflePrompt,
  onStartNew,
  onContinueDraft,
  onReviewDraft,
}: HomeViewProps) {
  const greeting = getTimeGreeting();
  const hasDraft = Boolean(draftPalette && draftPalette.swatches.length > 0);

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-5.5rem)] w-full max-w-3xl flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full max-w-xl flex-col items-center"
      >
        <p className="font-mono-soft mb-6 text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)]">
          {greeting}
        </p>

        {showPrompts ? (
          <div className="space-y-5">
            <h1 className="font-serif-editorial text-3xl leading-[1.28] font-normal text-[var(--ink-primary)] sm:text-4xl md:text-[2.65rem]">
              “{prompt}”
            </h1>
            <button
              type="button"
              onClick={onShufflePrompt}
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span>Try another prompt</span>
            </button>
          </div>
        ) : (
          <h1 className="font-serif-editorial text-3xl leading-[1.25] font-normal text-[var(--ink-primary)] sm:text-4xl md:text-[2.65rem]">
            Slow down and notice the colours around you.
          </h1>
        )}

        {/* Primary actions */}
        <div className="mt-11 flex w-full flex-col items-center gap-3 sm:mt-12">
          {hasDraft && draftPalette ? (
            <>
              <button
                type="button"
                onClick={onContinueDraft}
                className="group inline-flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full bg-[var(--accent-bg)] px-7 py-3.5 text-sm font-medium text-[var(--accent-ink)] shadow-[var(--shadow-soft)] transition-all hover:bg-[var(--accent-hover)]"
              >
                <span>Continue noticing</span>
                <span className="font-mono-soft text-xs opacity-75">
                  ({draftPalette.swatches.length})
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={1.8}
                />
              </button>

              {/* Preview dots of in-progress palette */}
              <div className="mt-1 flex items-center gap-2">
                <div className="flex items-center -space-x-1">
                  {draftPalette.swatches.map((s) => (
                    <span
                      key={s.id}
                      className="h-4 w-4 rounded-full ring-2 ring-[var(--bg-canvas)]"
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onReviewDraft}
                  className="text-xs text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--ink-primary)]"
                >
                  Review &amp; name
                </button>
                <span className="text-[var(--ink-muted)]">·</span>
                <button
                  type="button"
                  onClick={onStartNew}
                  className="text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  Start fresh
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartNew}
              className="group inline-flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full bg-[var(--accent-bg)] px-7 py-3.5 text-sm font-medium text-[var(--accent-ink)] shadow-[var(--shadow-soft)] transition-all hover:bg-[var(--accent-hover)]"
            >
              <Sparkles className="h-4 w-4 opacity-80" strokeWidth={1.7} />
              <span>Find a colour</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.8}
              />
            </button>
          )}
        </div>

        <p className="mt-12 max-w-sm text-xs leading-relaxed text-[var(--ink-muted)]">
          No camera needed. Look around, then match what catches your eye. I believe in you.
        </p>
      </motion.div>
    </main>
  );
}

import { Archive, SlidersHorizontal } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  currentView: AppView;
  archiveCount: number;
  onGoHome: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
}

export function Header({
  currentView,
  archiveCount,
  onGoHome,
  onOpenArchive,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="pt-safe sticky top-0 z-20 w-full backdrop-blur-md bg-[var(--bg-canvas)]/70 border-b border-transparent">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 rounded-full py-1 pr-2 text-left transition-opacity hover:opacity-80"
          aria-label="Go to huespace.app home"
        >
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 rounded-full shadow-xs ring-1 ring-black/10 transition-transform duration-500 group-hover:scale-110"
            style={{
              background:
                'radial-gradient(circle at 30% 30%, #E2B397 0%, #9CB5A8 55%, #9B9FB9 100%)',
            }}
          />
          <span className="font-serif-editorial text-xl tracking-tight text-[var(--ink-primary)]">
            huespace.app
          </span>
        </button>

        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenArchive}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm transition-colors ${
              currentView === 'archive'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
            }`}
            aria-current={currentView === 'archive' ? 'page' : undefined}
          >
            <Archive className="h-4 w-4" strokeWidth={1.7} />
            <span>Archive</span>
            {archiveCount > 0 && (
              <span
                className={`font-mono-soft text-xs ${
                  currentView === 'archive'
                    ? 'opacity-80'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                {archiveCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            aria-label="Open settings, guide, and accessibility options"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.7} />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

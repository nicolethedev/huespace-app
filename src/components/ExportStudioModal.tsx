import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Share2,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import type { ExportOptions, ExportStyle, Palette } from '../types';
import {
  buildKeepsakeFilename,
  canShareFiles,
  canvasToPngBlob,
  downloadKeepsakeBlob,
  renderKeepsakeCanvas,
  shareKeepsakeImage,
} from '../utils/exportCanvas';
import { formatPaletteNotes } from '../utils/format';

interface ExportStudioModalProps {
  palette: Palette;
  isDimTheme: boolean;
  reducedMotion: boolean;
  onClose: () => void;
}

const STYLE_OPTIONS: {
  id: ExportStyle;
  label: string;
  caption: string;
  icon: typeof ImageIcon;
}[] = [
  {
    id: 'polaroid',
    label: 'Polaroid',
    caption: 'Classic keepsake frame',
    icon: Square,
  },
  {
    id: 'gallery',
    label: 'Gallery Card',
    caption: 'Editorial colour study',
    icon: ImageIcon,
  },
  {
    id: 'wallpaper',
    label: 'Wallpaper',
    caption: '9:16 lock screen & story',
    icon: Smartphone,
  },
];

export function ExportStudioModal({
  palette,
  isDimTheme,
  reducedMotion,
  onClose,
}: ExportStudioModalProps) {
  const [options, setOptions] = useState<ExportOptions>({
    style: 'polaroid',
    finish: isDimTheme ? 'charcoal' : 'paper',
    showDate: true,
    showHex: true,
    showSignature: true,
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedNotes, setCopiedNotes] = useState(false);

  const supportsNativeShare = canShareFiles();

  // Render live PNG preview whenever options or palette change
  useEffect(() => {
    let cancelled = false;
    let currentUrl: string | null = null;

    setRendering(true);
    renderKeepsakeCanvas(palette, options)
      .then((canvas) => canvasToPngBlob(canvas))
      .then((blob) => {
        if (cancelled) return;
        currentUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return currentUrl;
        });
        setRendering(false);
      })
      .catch(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [palette, options]);

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const showTempStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleShare = async () => {
    try {
      const canvas = await renderKeepsakeCanvas(palette, options);
      const blob = await canvasToPngBlob(canvas);
      const filename = buildKeepsakeFilename(palette, options.style);
      const result = await shareKeepsakeImage(blob, filename);
      if (result === 'shared') {
        showTempStatus('Shared keepsake image');
      } else if (result === 'unsupported') {
        downloadKeepsakeBlob(blob, filename);
        showTempStatus('Saved PNG to your device');
      }
    } catch {
      showTempStatus('Could not open share sheet — try Download PNG');
    }
  };

  const handleDownload = async () => {
    try {
      const canvas = await renderKeepsakeCanvas(palette, options);
      const blob = await canvasToPngBlob(canvas);
      const filename = buildKeepsakeFilename(palette, options.style);
      downloadKeepsakeBlob(blob, filename);
      showTempStatus('Saved PNG keepsake to your device');
    } catch {
      showTempStatus('Could not generate image');
    }
  };

  const handleCopyNotes = async () => {
    try {
      await navigator.clipboard.writeText(formatPaletteNotes(palette));
      setCopiedNotes(true);
      showTempStatus('Notes & hex codes copied — ready to paste into Journal');
      window.setTimeout(() => setCopiedNotes(false), 1800);
    } catch {
      showTempStatus('Could not copy notes');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keepsake export studio"
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] shadow-[var(--shadow-card)] sm:rounded-3xl"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4 sm:px-7">
          <div>
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              Keep this moment
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Export a high-resolution image for Photos, Apple Journal, or your lock screen.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keepsake studio"
            className="rounded-full p-2 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" strokeWidth={1.7} />
          </button>
        </div>

        {/* Studio body: side-by-side on desktop, stacked on mobile */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Live high-res preview stage */}
          <div className="flex items-center justify-center bg-[var(--bg-subtle)] p-6 sm:p-8 lg:col-span-7">
            <div className="relative flex w-full items-center justify-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview of your custom colour keepsake"
                  className={`max-h-[48dvh] w-auto rounded-xl shadow-[var(--shadow-card)] ring-1 ring-black/10 transition-opacity duration-200 lg:max-h-[68dvh] ${
                    rendering ? 'opacity-65' : 'opacity-100'
                  }`}
                />
              ) : (
                <div className="flex h-72 w-56 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs text-[var(--ink-muted)]">
                  Preparing keepsake…
                </div>
              )}
            </div>
          </div>

          {/* Controls & Export actions */}
          <div className="pb-safe flex flex-col justify-between gap-6 border-t border-[var(--border-soft)] bg-[var(--bg-surface)] p-5 sm:p-7 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div className="space-y-6">
              {/* Style selector */}
              <div className="space-y-2.5">
                <p className="font-mono-soft text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  Keepsake style
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {STYLE_OPTIONS.map((item) => {
                    const Icon = item.icon;
                    const active = options.style === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setOptions((prev) => ({ ...prev, style: item.id }))}
                        className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-[var(--ink-primary)] bg-[var(--accent-bg)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.7} />
                        <span className="text-xs font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paper stock finish */}
              <div className="space-y-2.5">
                <p className="font-mono-soft text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  Card tone
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'paper', label: 'Warm paper', swatch: '#FAF7F1' },
                      { id: 'charcoal', label: 'Soft charcoal', swatch: '#22201D' },
                    ] as const
                  ).map((tone) => {
                    const active = options.finish === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setOptions((prev) => ({ ...prev, finish: tone.id }))}
                        className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm transition-colors ${
                          active
                            ? 'border-[var(--ink-primary)] bg-[var(--bg-subtle-hover)] font-medium text-[var(--ink-primary)]'
                            : 'border-[var(--border-soft)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full ring-1 ring-black/20"
                          style={{ backgroundColor: tone.swatch }}
                        />
                        <span>{tone.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Details toggles */}
              <div className="space-y-2">
                <p className="font-mono-soft text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  Include on card
                </p>
                <div className="divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4">
                  {[
                    { key: 'showDate' as const, label: 'Date & time' },
                    { key: 'showHex' as const, label: 'Hex colour codes' },
                    { key: 'showSignature' as const, label: 'Subtle huespace.app mark' },
                  ].map((toggle) => (
                    <label
                      key={toggle.key}
                      className="flex cursor-pointer items-center justify-between py-3 text-sm text-[var(--ink-primary)]"
                    >
                      <span>{toggle.label}</span>
                      <input
                        type="checkbox"
                        checked={options[toggle.key]}
                        onChange={(e) =>
                          setOptions((prev) => ({
                            ...prev,
                            [toggle.key]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[var(--ink-primary)]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Export buttons */}
            <div className="space-y-2.5 pt-2">
              {supportsNativeShare && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-bg)] px-5 py-3.5 text-sm font-medium text-[var(--accent-ink)] shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Share2 className="h-4 w-4" strokeWidth={1.8} />
                  <span>Share / Save to Journal or Photos</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                    supportsNativeShare
                      ? 'border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
                      : 'col-span-2 bg-[var(--accent-bg)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  <Download className="h-4 w-4" strokeWidth={1.8} />
                  <span>Download PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyNotes}
                  className={`flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] ${
                    supportsNativeShare ? '' : 'col-span-2'
                  }`}
                >
                  {copiedNotes ? (
                    <Check className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.7} />
                  )}
                  <span>{copiedNotes ? 'Notes copied' : 'Copy notes'}</span>
                </button>
              </div>

              <p className="pt-1 text-center text-[11px] leading-relaxed text-[var(--ink-muted)]">
                {statusMessage ? (
                  <span className="font-medium text-[var(--ink-primary)]">{statusMessage}</span>
                ) : (
                  'Tip for iPhone: tap Share and choose Apple Journal to attach this keepsake to a new entry.'
                )}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Accessibility,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Mail,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import type { AppSettings, ThemePreference } from '../types';
import { CREATOR_CONFIG } from '../config/creator';

interface SettingsDrawerProps {
  settings: AppSettings;
  archiveCount: number;
  reducedMotion: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearArchive: () => void;
  onClose: () => void;
}

type SettingsTab = 'preferences' | 'howto' | 'accessibility' | 'support';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3.5">
      <div className="space-y-0.5">
        <span className="block text-sm font-medium text-[var(--ink-primary)]">{label}</span>
        <span className="block text-xs leading-relaxed text-[var(--ink-muted)]">
          {description}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'border-[var(--accent-bg)] bg-[var(--accent-bg)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
            checked
              ? 'translate-x-5.5 bg-[var(--accent-ink)]'
              : 'translate-x-1 bg-[var(--ink-muted)]'
          }`}
        />
      </button>
    </label>
  );
}

export function SettingsDrawer({
  settings,
  archiveCount,
  reducedMotion,
  onUpdateSettings,
  onClearArchive,
  onClose,
}: SettingsDrawerProps) {
  const [tab, setTab] = useState<SettingsTab>('preferences');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmailId(id);
      window.setTimeout(() => {
        setCopiedEmailId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const tabs: { id: SettingsTab; label: string; icon: typeof SlidersHorizontal }[] = [
    { id: 'preferences', label: 'Space', icon: SlidersHorizontal },
    { id: 'howto', label: 'How to', icon: BookOpen },
    { id: 'accessibility', label: 'Access', icon: Accessibility },
    { id: 'support', label: 'Support', icon: Heart },
  ];

  const themeChoices: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Warm paper', icon: Sun },
    { id: 'dim', label: 'Dim calm', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings, how-to guide, accessibility, and creator support"
      className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.aside
        initial={reducedMotion ? false : { x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { x: 40, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-[var(--border-soft)] bg-[var(--bg-canvas)] shadow-[var(--shadow-card)]"
      >
        {/* Header */}
        <div className="pt-safe flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-4">
          <div>
            <h2 className="font-serif-editorial text-2xl text-[var(--ink-primary)]">
              Settings &amp; Guide
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Make huespace.app feel comfortable for your needs.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-2 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" strokeWidth={1.7} />
          </button>
        </div>

        {/* Section tabs */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="grid grid-cols-4 gap-1 border-b border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-medium transition-colors sm:flex-row sm:gap-1.5 ${
                  active
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="pb-safe flex-1 overflow-y-auto px-6 py-6">
          {tab === 'preferences' && (
            <div className="space-y-6">
              <div className="divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4">
                <ToggleRow
                  label="Mindful greeting prompts"
                  description="Show a grounding prompt when you open huespace.app. Turn off for a blank arrival."
                  checked={settings.showPrompts}
                  onChange={(showPrompts) => onUpdateSettings({ showPrompts })}
                />
                <ToggleRow
                  label="Save archive on this device"
                  description="Keep your finished palettes privately in your browser’s local storage. Nothing ever leaves your device."
                  checked={settings.saveArchive}
                  onChange={(saveArchive) => onUpdateSettings({ saveArchive })}
                />
              </div>

              {/* Privacy & local data */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                    Privacy &amp; local data
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                    huespace.app has no accounts, no analytics, and never accesses your camera. You
                    currently have{' '}
                    <span className="font-mono-soft text-[var(--ink-secondary)]">
                      {archiveCount}
                    </span>{' '}
                    saved {archiveCount === 1 ? 'moment' : 'moments'} in this browser.
                  </p>
                </div>

                {archiveCount > 0 && (
                  <div className="pt-1">
                    {!confirmClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear local archive</span>
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[var(--ink-secondary)]">
                          Remove all saved palettes from this browser?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClearArchive();
                            setConfirmClear(false);
                          }}
                          className="rounded-full bg-[var(--accent-bg)] px-3.5 py-1 text-xs font-medium text-[var(--accent-ink)]"
                        >
                          Yes, clear all
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="rounded-full px-3 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'howto' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <h3 className="font-serif-editorial text-xl text-[var(--ink-primary)]">
                  Why is there no camera needed?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  When we feel overwhelmed or overstimulated, our senses can go numb. Matching a
                  colour by hand invites you to actually look closely — to notice whether a shadow
                  leans cool blue or warm brown. Give yourself time to notice the details. Your eyes are the only camera you need. And remember...{' '}
                  <em className="font-serif-editorial text-base text-[var(--ink-primary)]">
                    close enough is enough.
                  </em>
                </p>
              </div>

              <ol className="space-y-3">
                {[
                  {
                    step: '01',
                    title: 'Look around & open the matcher',
                    body: 'Let your eyes settle on one ordinary thing near you — a mug, a plant, a patch of sky, or light on a wall.',
                  },
                  {
                    step: '02',
                    title: 'Hold your screen beside it',
                    body: 'Use the Field pad or HSL sliders to gently mix the colour. Tap “Pure view” (or press Space on desktop) to hide every control and compare pure colour side-by-side.',
                  },
                  {
                    step: '03',
                    title: 'Capture 1 to 8 colours at your own pace',
                    body: 'There is no rush and no naming mid-flow. Gather as few or as many colours as feel right (up to 8), then tap Done.',
                  },
                  {
                    step: '04',
                    title: 'Name your colours & save a keepsake',
                    body: 'Add gentle descriptions, a title, or a short reflection afterwards. Export a Polaroid, Gallery Card, or Lock Screen wallpaper—or share straight into Apple Journal on iPhone.',
                  },
                ].map((item) => (
                  <li
                    key={item.step}
                    className="flex gap-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4"
                  >
                    <span className="font-mono-soft mt-0.5 text-xs text-[var(--ink-muted)]">
                      {item.step}
                    </span>
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium text-[var(--ink-primary)]">
                        {item.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                Tip: On mobile, choose “Add to Home Screen” in your browser’s share menu to use
                huespace.app full-screen and offline.
              </p>
            </div>
          )}

          {tab === 'accessibility' && (
            <div className="space-y-6">
              {/* Theme / low-glare picker */}
              <div className="space-y-2.5">
                <p className="font-mono-soft text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                  Surface &amp; light comfort
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {themeChoices.map((choice) => {
                    const Icon = choice.icon;
                    const active = settings.theme === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => onUpdateSettings({ theme: choice.id })}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--ink-primary)] bg-[var(--accent-bg)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.7} />
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-[var(--border-soft)] rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4">
                <ToggleRow
                  label="Reduced motion"
                  description="Pauses the breathing ambient glow and softens transitions to near-instant crossfades."
                  checked={settings.reducedMotion}
                  onChange={(reducedMotionVal) =>
                    onUpdateSettings({ reducedMotion: reducedMotionVal })
                  }
                />
                <ToggleRow
                  label="Larger text"
                  description="Increases reading size across prompts, guides, and controls for easier scanning."
                  checked={settings.largerText}
                  onChange={(largerText) => onUpdateSettings({ largerText })}
                />
                <ToggleRow
                  label="Higher contrast UI"
                  description="Strengthens borders, labels, and button contrast without altering the colours you mix."
                  checked={settings.highContrast}
                  onChange={(highContrast) => onUpdateSettings({ highContrast })}
                />
                <ToggleRow
                  label="Show colour name hints"
                  description="Displays a plain-language colour description (like “muted sage green” or “warm brown”) beside hex codes to support colour vision differences."
                  checked={settings.showColorHints}
                  onChange={(showColorHints) => onUpdateSettings({ showColorHints })}
                />
              </div>

              {/* Warm, transparent note on visual accessibility */}
              <div className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <h3 className="font-serif-editorial text-lg text-[var(--ink-primary)]">
                  A note on visual accessibility
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  huespace.app is built around visual observation, which means it isn’t accessible
                  to everyone—especially those who are blind or have significant vision loss. Sight
                  is only one doorway into grounding, and noticing through sound, touch, or breath
                  is just as real. For those with low vision, light sensitivity, or colour vision
                  differences, these settings are here to help—and if there’s something that would
                  make this space gentler for you, I’d truly love to hear from you.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('support')}
                  className="inline-flex items-center gap-1 pt-0.5 text-xs font-medium text-[var(--ink-primary)] transition-opacity hover:opacity-75"
                >
                  <span>Say hello or share a suggestion →</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
                <div className="flex items-center gap-2 text-[var(--ink-primary)]">
                  <Heart className="h-4 w-4" strokeWidth={1.7} />
                  <h3 className="font-serif-editorial text-xl">Support the creator</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {CREATOR_CONFIG.note}
                </p>
                <p className="mt-3 text-xs italic text-[var(--ink-muted)]">
                  — {CREATOR_CONFIG.name} · {CREATOR_CONFIG.tagline}
                </p>
              </div>

              <div className="space-y-2.5">
                {CREATOR_CONFIG.links.map((link) => {
                  const hasUrl = Boolean(link.url.trim());
                  const isMailto = link.url.trim().toLowerCase().startsWith('mailto:');

                  if (hasUrl && isMailto) {
                    const emailAddress = link.url.trim().replace(/^mailto:/i, '').split('?')[0];
                    const copied = copiedEmailId === link.id;
                    return (
                      <div
                        key={link.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                      >
                        <a
                          href={link.url}
                          className="min-w-0 flex-1"
                        >
                          <span className="block text-sm font-medium text-[var(--ink-primary)]">
                            {link.label}
                          </span>
                          <span className="block text-xs text-[var(--ink-muted)]">
                            {link.description}
                          </span>
                        </a>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(link.id, emailAddress)}
                            aria-label={`Copy ${emailAddress}`}
                            title="Copy email address"
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <a
                            href={link.url}
                            aria-label={`Email ${emailAddress}`}
                            title="Open email app"
                            className="rounded-full p-2 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                          >
                            <Mail className="h-4 w-4" strokeWidth={1.7} />
                          </a>
                        </div>
                      </div>
                    );
                  }

                  if (hasUrl) {
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                      >
                        <div>
                          <span className="block text-sm font-medium text-[var(--ink-primary)]">
                            {link.label}
                          </span>
                          <span className="block text-xs text-[var(--ink-muted)]">
                            {link.description}
                          </span>
                        </div>
                        <ExternalLink
                          className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                          strokeWidth={1.7}
                        />
                      </a>
                    );
                  }
                  return (
                    <div
                      key={link.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)]/60 p-4"
                    >
                      <div>
                        <span className="block text-sm font-medium text-[var(--ink-secondary)]">
                          {link.label}
                        </span>
                        <span className="block text-xs text-[var(--ink-muted)]">
                          {link.description}
                        </span>
                      </div>
                      <span className="font-mono-soft shrink-0 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Coming soon
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.aside>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Plus,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type { HSL, Swatch } from '../types';
import {
  clamp,
  describeColor,
  hslToCss,
  hslToHex,
  hslToHsv,
  hsvToHsl,
  normalizeHsl,
  prefersDarkInk,
} from '../utils/color';

const MAX_SWATCHES = 8;

interface FullscreenMatcherProps {
  initialColor: HSL;
  collectedSwatches: Swatch[];
  editingSwatchId: string | null;
  pickerMode: 'field' | 'hsl';
  showColorHints: boolean;
  reducedMotion: boolean;
  onChangePickerMode: (mode: 'field' | 'hsl') => void;
  onCaptureColor: (hsl: HSL) => void;
  onUpdateSwatch: (swatchId: string, hsl: HSL) => void;
  onSelectSwatchToEdit: (swatch: Swatch) => void;
  onFinishToReview: () => void;
  onBack: () => void;
}

export function FullscreenMatcher({
  initialColor,
  collectedSwatches,
  editingSwatchId,
  pickerMode,
  showColorHints,
  reducedMotion,
  onChangePickerMode,
  onCaptureColor,
  onUpdateSwatch,
  onSelectSwatchToEdit,
  onFinishToReview,
  onBack,
}: FullscreenMatcherProps) {
  const [hsl, setHsl] = useState<HSL>(() => normalizeHsl(initialColor));
  const [pureView, setPureView] = useState(false);
  const [showPureHint, setShowPureHint] = useState(false);
  const [capturePulse, setCapturePulse] = useState(false);
  const [justCapturedHex, setJustCapturedHex] = useState<string | null>(null);

  const fieldRef = useRef<HTMLDivElement | null>(null);
  const isDraggingField = useRef(false);

  useEffect(() => {
    setHsl(normalizeHsl(initialColor));
  }, [initialColor, editingSwatchId]);

  const hex = useMemo(() => hslToHex(hsl), [hsl]);
  const colorHint = useMemo(() => describeColor(hsl), [hsl]);
  const hsv = useMemo(() => hslToHsv(hsl), [hsl]);
  const darkInk = useMemo(() => prefersDarkInk(hsl), [hsl]);

  // Sync mobile browser status bar tint with the live full-screen colour
  useEffect(() => {
    const meta = document.getElementById('meta-theme-color');
    const previous = meta?.getAttribute('content') ?? '#F5F2EC';
    meta?.setAttribute('content', hex);
    return () => {
      meta?.setAttribute('content', previous);
    };
  }, [hex]);

  // Brief whisper hint when entering Pure View, then completely vanish
  useEffect(() => {
    if (!pureView) {
      setShowPureHint(false);
      return;
    }
    setShowPureHint(true);
    const timer = window.setTimeout(() => setShowPureHint(false), 1800);
    return () => window.clearTimeout(timer);
  }, [pureView]);

  const handleCapture = useCallback(() => {
    const clean = normalizeHsl(hsl);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore if unsupported
      }
    }

    if (editingSwatchId) {
      onUpdateSwatch(editingSwatchId, clean);
      return;
    }

    setCapturePulse(true);
    setJustCapturedHex(hslToHex(clean));
    window.setTimeout(() => setCapturePulse(false), 650);
    window.setTimeout(() => setJustCapturedHex(null), 1500);
    onCaptureColor(clean);
  }, [editingSwatchId, hsl, onCaptureColor, onUpdateSwatch]);

  // Subtle keyboard controls for desktop comfort
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'h' || e.key === 'H' || e.key === ' ') {
        e.preventDefault();
        setPureView((v) => !v);
      } else if (e.key === 'Escape') {
        if (pureView) {
          setPureView(false);
        } else if (collectedSwatches.length > 0) {
          onFinishToReview();
        } else {
          onBack();
        }
      } else if (e.key === 'Enter' && !pureView) {
        e.preventDefault();
        handleCapture();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [collectedSwatches.length, handleCapture, onBack, onFinishToReview, pureView]);

  const updateFromFieldPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = fieldRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = clamp((clientX - rect.left) / rect.width, 0, 1);
      const y = clamp((clientY - rect.top) / rect.height, 0, 1);

      const nextHsl = hsvToHsl({
        h: hsl.h,
        s: x * 100,
        v: (1 - y) * 100,
      });
      setHsl({ h: hsl.h, s: nextHsl.s, l: nextHsl.l });
    },
    [hsl.h]
  );

  const handleFieldPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingField.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromFieldPointer(e.clientX, e.clientY);
  };

  const handleFieldPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingField.current) return;
    updateFromFieldPointer(e.clientX, e.clientY);
  };

  const handleFieldPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingField.current) return;
    isDraggingField.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const handleFieldKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 2;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHsl((prev) => normalizeHsl({ ...prev, s: prev.s + step }));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHsl((prev) => normalizeHsl({ ...prev, s: prev.s - step }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHsl((prev) => normalizeHsl({ ...prev, l: prev.l + step }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHsl((prev) => normalizeHsl({ ...prev, l: prev.l - step }));
    }
  };

  const inkText = darkInk ? 'text-[#1E1B18]' : 'text-[#FAF8F4]';
  const inkMuted = darkInk ? 'text-[#1E1B18]/70' : 'text-[#FAF8F4]/72';
  const pillSurface = darkInk
    ? 'bg-[#FAF8F4]/60 hover:bg-[#FAF8F4]/78 border-[#1E1B18]/12 text-[#1E1B18]'
    : 'bg-[#171513]/42 hover:bg-[#171513]/58 border-[#FAF8F4]/18 text-[#FAF8F4]';
  const dockSurface = darkInk
    ? 'bg-[#FAF8F4]/76 border-[#1E1B18]/12 text-[#1E1B18]'
    : 'bg-[#171513]/62 border-[#FAF8F4]/16 text-[#FAF8F4]';
  const primaryButton = darkInk
    ? 'bg-[#1E1B18] text-[#FAF8F4] hover:bg-[#322D28]'
    : 'bg-[#FAF8F4] text-[#1E1B18] hover:bg-[#EFECE5]';

  const isAtMax = !editingSwatchId && collectedSwatches.length >= MAX_SWATCHES;
  const huePureColor = `hsl(${hsl.h}, 100%, 50%)`;

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between select-none transition-colors duration-150"
      style={{ backgroundColor: hslToCss(hsl) }}
      onClick={() => {
        if (pureView) setPureView(false);
      }}
    >
      {/* Gentle radial settle pulse when capturing a colour */}
      <AnimatePresence>
        {capturePulse && !reducedMotion && (
          <motion.div
            key="pulse"
            initial={{ opacity: 0.45, scale: 0.7 }}
            animate={{ opacity: 0, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 m-auto h-72 w-72 rounded-full border-2"
            style={{
              borderColor: darkInk
                ? 'rgba(30, 27, 24, 0.35)'
                : 'rgba(250, 248, 244, 0.45)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Pure View gentle fading whisper */}
      <AnimatePresence>
        {pureView && showPureHint && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-x-0 bottom-10 flex justify-center"
          >
            <span
              className={`rounded-full border px-4 py-2 text-xs backdrop-blur-md ${pillSurface}`}
            >
              Hold beside what you notice · Tap anywhere to return
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top adaptive chrome */}
      <AnimatePresence>
        {!pureView && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="pt-safe relative z-10 flex w-full items-center justify-between gap-2 px-4 py-4 sm:px-7 sm:py-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Back or Cancel */}
            <button
              type="button"
              onClick={editingSwatchId ? onFinishToReview : onBack}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium backdrop-blur-md transition-colors ${pillSurface}`}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
              <span>{editingSwatchId ? 'Cancel' : 'Back'}</span>
            </button>

            {/* Center: Collected swatches harmony dots */}
            {collectedSwatches.length > 0 && (
              <div
                className={`hidden sm:flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-md ${pillSurface}`}
                aria-label={`${collectedSwatches.length} colours noticed so far`}
              >
                <div className="flex items-center gap-1.5">
                  {collectedSwatches.map((swatch, idx) => {
                    const isEditing = swatch.id === editingSwatchId;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => onSelectSwatchToEdit(swatch)}
                        title={swatch.name || `Colour ${idx + 1} (${swatch.hex})`}
                        aria-label={`Edit ${swatch.name || `colour ${idx + 1}`}`}
                        className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                          isEditing
                            ? 'ring-2 ring-offset-2 ring-current scale-110'
                            : 'ring-1 ring-black/15'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
                <span className="font-mono-soft text-xs opacity-75">
                  {collectedSwatches.length}/{MAX_SWATCHES}
                </span>
              </div>
            )}

            {/* Right: Pure View & Done */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPureView(true)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium backdrop-blur-md transition-colors ${pillSurface}`}
                aria-label="Hide controls to compare colour full screen"
                title="Pure view (Space or H)"
              >
                <EyeOff className="h-4 w-4" strokeWidth={1.8} />
                <span className="hidden xs:inline sm:inline">Pure view</span>
              </button>

              {!editingSwatchId && collectedSwatches.length > 0 && (
                <button
                  type="button"
                  onClick={onFinishToReview}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition-colors ${primaryButton}`}
                >
                  <span>Done</span>
                  <span className="font-mono-soft text-xs opacity-75">
                    ({collectedSwatches.length})
                  </span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center subtle feedback when a colour is captured */}
      <div className="pointer-events-none flex flex-1 flex-col items-center justify-center px-6">
        <AnimatePresence>
          {justCapturedHex && !pureView && (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm backdrop-blur-md ${pillSurface}`}
            >
              <Check className="h-4 w-4" strokeWidth={2} />
              <span>Noticed</span>
              <span className="font-mono-soft text-xs opacity-80">{justCapturedHex}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom floating translucent control dock */}
      <AnimatePresence>
        {!pureView && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.28 }}
            className="pb-safe relative z-10 w-full px-4 pb-5 sm:px-6 sm:pb-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto w-full max-w-md">
              {/* Mobile swatch dots strip above dock */}
              {collectedSwatches.length > 0 && (
                <div className="mb-2.5 flex items-center justify-center sm:hidden">
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 backdrop-blur-md ${pillSurface}`}
                  >
                    {collectedSwatches.map((swatch, idx) => {
                      const isEditing = swatch.id === editingSwatchId;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => onSelectSwatchToEdit(swatch)}
                          aria-label={`Edit colour ${idx + 1}`}
                          className={`h-4 w-4 rounded-full ${
                            isEditing ? 'ring-2 ring-current scale-110' : 'ring-1 ring-black/15'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}
                    <span className="ml-1 font-mono-soft text-[11px] opacity-75">
                      {collectedSwatches.length}/{MAX_SWATCHES}
                    </span>
                  </div>
                </div>
              )}

              <div
                className={`rounded-3xl border p-4 shadow-lg backdrop-blur-xl sm:p-5 ${dockSurface}`}
              >
                {/* Top row: Mode switch & live hex */}
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <div
                    role="tablist"
                    aria-label="Colour picker mode"
                    className={`inline-flex rounded-full p-0.5 ${
                      darkInk ? 'bg-[#1E1B18]/8' : 'bg-[#FAF8F4]/12'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerMode === 'field'}
                      onClick={() => onChangePickerMode('field')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        pickerMode === 'field'
                          ? primaryButton
                          : `${inkMuted} hover:${inkText}`
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>Field</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={pickerMode === 'hsl'}
                      onClick={() => onChangePickerMode('hsl')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        pickerMode === 'hsl'
                          ? primaryButton
                          : `${inkMuted} hover:${inkText}`
                      }`}
                    >
                      <Sliders className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>HSL</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    {showColorHints && (
                      <span
                        aria-live="polite"
                        className={`truncate text-xs capitalize ${inkText}`}
                      >
                        {colorHint}
                      </span>
                    )}
                    <span className={`font-mono-soft shrink-0 text-xs tracking-wide ${inkMuted}`}>
                      {hex}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPureView(true)}
                      className="rounded-full p-1 opacity-65 transition-opacity hover:opacity-100 sm:hidden"
                      aria-label="Pure full-screen view"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Picker surface */}
                {pickerMode === 'field' ? (
                  <div className="space-y-3.5">
                    {/* 2D Saturation / Value touch canvas */}
                    <div
                      ref={fieldRef}
                      role="slider"
                      tabIndex={0}
                      aria-label="Colour tone and depth field. Use arrow keys or drag to adjust."
                      aria-valuetext={`${colorHint}, ${hex}, saturation ${hsl.s}%, lightness ${hsl.l}%`}
                      onPointerDown={handleFieldPointerDown}
                      onPointerMove={handleFieldPointerMove}
                      onPointerUp={handleFieldPointerUp}
                      onPointerCancel={handleFieldPointerUp}
                      onKeyDown={handleFieldKeyDown}
                      className="relative h-40 w-full cursor-crosshair touch-none overflow-hidden rounded-2xl ring-1 ring-black/15 sm:h-44"
                      style={{
                        backgroundColor: huePureColor,
                        backgroundImage:
                          'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
                      }}
                    >
                      {/* Tactile thumb ring */}
                      <div
                        className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_10px_rgba(0,0,0,0.4)] ring-1 ring-black/25"
                        style={{
                          left: `${clamp(hsv.s, 0, 100)}%`,
                          top: `${clamp(100 - hsv.v, 0, 100)}%`,
                          backgroundColor: hex,
                        }}
                      />
                    </div>

                    {/* Hue spectrum ribbon */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] opacity-75">
                        <span>Hue</span>
                        <span className="font-mono-soft">{hsl.h}°</span>
                      </div>
                      <div className="relative flex items-center">
                        <div
                          aria-hidden="true"
                          className="h-3.5 w-full rounded-full ring-1 ring-black/12"
                          style={{
                            background:
                              'linear-gradient(to right, #ff3b30, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                          }}
                        />
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={hsl.h}
                          aria-label="Hue"
                          onChange={(e) =>
                            setHsl((prev) =>
                              normalizeHsl({ ...prev, h: Number(e.target.value) })
                            )
                          }
                          className="hue-slider absolute inset-0 h-7 w-full -translate-y-1.5"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 py-1">
                    {/* Hue slider */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={inkMuted}>Hue</span>
                        <span className="font-mono-soft text-xs">{hsl.h}°</span>
                      </div>
                      <div className="relative flex items-center">
                        <div
                          aria-hidden="true"
                          className="h-3.5 w-full rounded-full ring-1 ring-black/12"
                          style={{
                            background:
                              'linear-gradient(to right, #ff3b30, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                          }}
                        />
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={hsl.h}
                          aria-label="Hue"
                          onChange={(e) =>
                            setHsl((prev) =>
                              normalizeHsl({ ...prev, h: Number(e.target.value) })
                            )
                          }
                          className="hue-slider absolute inset-0 h-7 w-full -translate-y-1.5"
                        />
                      </div>
                    </div>

                    {/* Saturation slider */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={inkMuted}>Saturation</span>
                        <span className="font-mono-soft text-xs">{hsl.s}%</span>
                      </div>
                      <div className="relative flex items-center">
                        <div
                          aria-hidden="true"
                          className="h-3.5 w-full rounded-full ring-1 ring-black/12"
                          style={{
                            background: `linear-gradient(to right, hsl(${hsl.h}, 0%, ${hsl.l}%), hsl(${hsl.h}, 100%, ${hsl.l}%))`,
                          }}
                        />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={hsl.s}
                          aria-label="Saturation"
                          onChange={(e) =>
                            setHsl((prev) =>
                              normalizeHsl({ ...prev, s: Number(e.target.value) })
                            )
                          }
                          className="hue-slider absolute inset-0 h-7 w-full -translate-y-1.5"
                        />
                      </div>
                    </div>

                    {/* Lightness slider */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={inkMuted}>Lightness</span>
                        <span className="font-mono-soft text-xs">{hsl.l}%</span>
                      </div>
                      <div className="relative flex items-center">
                        <div
                          aria-hidden="true"
                          className="h-3.5 w-full rounded-full ring-1 ring-black/12"
                          style={{
                            background: `linear-gradient(to right, #000000, hsl(${hsl.h}, ${hsl.s}%, 50%), #ffffff)`,
                          }}
                        />
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={hsl.l}
                          aria-label="Lightness"
                          onChange={(e) =>
                            setHsl((prev) =>
                              normalizeHsl({ ...prev, l: Number(e.target.value) })
                            )
                          }
                          className="hue-slider absolute inset-0 h-7 w-full -translate-y-1.5"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Action row */}
                <div className="mt-4 flex items-center gap-2.5">
                  {isAtMax ? (
                    <button
                      type="button"
                      onClick={onFinishToReview}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${primaryButton}`}
                    >
                      <Check className="h-4 w-4" strokeWidth={2} />
                      <span>Palette full (8/8) · Review &amp; name</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCapture}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${primaryButton}`}
                    >
                      {editingSwatchId ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth={2} />
                          <span>Save refined colour</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" strokeWidth={2} />
                          <span>
                            {collectedSwatches.length === 0
                              ? 'Capture this colour'
                              : 'Capture colour'}
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className={`mt-2.5 hidden text-center text-[11px] sm:block ${inkMuted}`}>
                  Press <kbd className="font-mono-soft">Space</kbd> for pure view ·{' '}
                  <kbd className="font-mono-soft">Enter</kbd> to capture
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

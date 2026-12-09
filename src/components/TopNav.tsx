import { useEffect, useRef, useState } from 'react';
import { HelpCircle, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import {
  ERA_PRESETS,
  type EraPreset,
  type ScaleMode,
} from '../engine/timelineMath';

interface TopNavProps {
  scaleMode: ScaleMode;
  activePresetId: string | null;
  onSelectPreset: (preset: EraPreset) => void;
  onToggleScale: (mode: ScaleMode) => void;
  onResetView: () => void;
  onOpenHelp: () => void;
}

export function TopNav({
  scaleMode,
  activePresetId,
  onSelectPreset,
  onToggleScale,
  onResetView,
  onOpenHelp,
}: TopNavProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [settingsOpen]);

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-white/[0.08] bg-[#060608] px-5 py-3">
      {/* Editorial Masthead */}
      <div className="flex items-baseline gap-3">
        <h1 className="font-display text-sm font-medium tracking-[0.14em] text-[#f2f0eb] uppercase">
          Exponential Evolution
        </h1>
        <span className="font-mono-num hidden text-[10px] tracking-wider text-[#7c7b77] sm:inline">
          13.8 BYA — 2026
        </span>
      </div>

      {/* Bare Typographic Era Links */}
      <nav
        aria-label="Jump to historical era"
        className="order-3 flex w-full items-center gap-5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0"
      >
        {ERA_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          const isAi = preset.id === 'ai';
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`relative shrink-0 cursor-pointer py-1 text-xs tracking-wide transition-colors ${
                isActive
                  ? isAi
                    ? 'font-medium text-[#ff6b3d]'
                    : 'font-medium text-[#f2f0eb]'
                  : isAi
                    ? 'text-[#ff7847]/80 hover:text-[#ff6b3d]'
                    : 'text-[#878580] hover:text-[#f2f0eb]'
              }`}
            >
              <span>{preset.shortLabel}</span>
              {isActive && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-[1.5px]"
                  style={{ backgroundColor: preset.accent }}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Utilities + Advanced Scale Popover */}
      <div className="order-2 flex items-center gap-2 lg:order-3">
        {/* Only surface an explicit indicator when non-default Log mode is active */}
        {scaleMode === 'log' && (
          <button
            type="button"
            onClick={() => onToggleScale('linear')}
            title="Return to True Scale (Linear)"
            className="font-mono-num inline-flex cursor-pointer items-center gap-1.5 border border-[#ff5a26]/45 bg-[#ff5a26]/12 px-2 py-1 text-[10px] tracking-wider text-[#ff7b52] uppercase transition-colors hover:border-[#ff5a26] hover:bg-[#ff5a26]/20"
          >
            <span>Log Scale</span>
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onResetView}
          title="Reset to full 13.8B-year view (0)"
          aria-label="Reset to full timeline view"
          className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#878580] transition-colors hover:text-[#f2f0eb]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Advanced Display Settings (tucks Logarithmic mode out of accidental reach) */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-haspopup="menu"
            onClick={() => setSettingsOpen((prev) => !prev)}
            title="Advanced display settings"
            aria-label="Advanced display settings"
            className={`flex h-7 w-7 cursor-pointer items-center justify-center transition-colors ${
              settingsOpen || scaleMode === 'log'
                ? 'text-[#f2f0eb]'
                : 'text-[#878580] hover:text-[#f2f0eb]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {settingsOpen && (
            <div
              role="menu"
              aria-label="Advanced scale settings"
              className="absolute right-0 mt-2 w-72 border border-white/[0.14] bg-[#0a0a0e] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
            >
              <div className="font-mono-num text-[10px] tracking-[0.14em] text-[#7c7b77] uppercase">
                Advanced · Time Projection
              </div>

              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={scaleMode === 'linear'}
                  onClick={() => {
                    onToggleScale('linear');
                    setSettingsOpen(false);
                  }}
                  className={`cursor-pointer border p-2.5 text-left transition-colors ${
                    scaleMode === 'linear'
                      ? 'border-[#f2f0eb]/60 bg-white/[0.06]'
                      : 'border-white/[0.08] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-medium text-[#f2f0eb]">
                      True Scale (Linear)
                    </span>
                    {scaleMode === 'linear' && (
                      <span className="font-mono-num text-[9px] tracking-wider text-[#f2f0eb] uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#8c8a84]">
                    Accurate physical proportions. Experience billions of years of
                    empty cosmic time before modern history.
                  </p>
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={scaleMode === 'log'}
                  onClick={() => {
                    onToggleScale('log');
                    setSettingsOpen(false);
                  }}
                  className={`cursor-pointer border p-2.5 text-left transition-colors ${
                    scaleMode === 'log'
                      ? 'border-[#ff5a26]/70 bg-[#ff5a26]/10'
                      : 'border-white/[0.08] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-medium text-[#f2f0eb]">
                      Compressed (Logarithmic)
                    </span>
                    {scaleMode === 'log' && (
                      <span className="font-mono-num text-[9px] tracking-wider text-[#ff7847] uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#8c8a84]">
                    Compresses deep cosmic time mathematically so ancient eras and
                    recent decades can be viewed side by side.
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenHelp}
          title="How to explore (?)"
          aria-label="Open guide"
          className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#878580] transition-colors hover:text-[#f2f0eb]"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

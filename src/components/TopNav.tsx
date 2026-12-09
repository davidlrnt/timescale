import { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import {
  ERA_PRESETS,
  type EraPreset,
  type ScaleMode,
} from '../engine/timelineMath';
import { THEMES, type ThemeMode } from '../theme';

interface TopNavProps {
  theme: ThemeMode;
  scaleMode: ScaleMode;
  activePresetId: string | null;
  onSelectPreset: (preset: EraPreset) => void;
  onToggleScale: (mode: ScaleMode) => void;
  onToggleTheme: () => void;
  onResetView: () => void;
  onOpenHelp: () => void;
}

export function TopNav({
  theme,
  scaleMode,
  activePresetId,
  onSelectPreset,
  onToggleScale,
  onToggleTheme,
  onResetView,
  onOpenHelp,
}: TopNavProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const palette = THEMES[theme];
  const isLight = theme === 'light';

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

  const iconBtnClass = isLight
    ? 'flex h-7 w-7 cursor-pointer items-center justify-center text-[#6f695f] transition-colors hover:text-[#181613]'
    : 'flex h-7 w-7 cursor-pointer items-center justify-center text-[#878580] transition-colors hover:text-[#f2f0eb]';

  return (
    <header
      className="relative z-30 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b px-5 py-3 transition-colors duration-200"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
      }}
    >
      {/* Editorial Masthead */}
      <div className="flex items-baseline gap-3">
        <h1
          className="font-display text-sm font-medium tracking-[0.14em] uppercase"
          style={{ color: palette.ink }}
        >
          Exponential Evolution
        </h1>
        <span
          className="font-mono-num hidden text-[10px] tracking-wider sm:inline"
          style={{ color: palette.inkMuted }}
        >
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
          const accentColor = isAi
            ? palette.aiAccent
            : isLight
              ? '#181613'
              : preset.accent;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="relative shrink-0 cursor-pointer py-1 text-xs tracking-wide transition-colors"
              style={{
                color: isActive
                  ? isAi
                    ? palette.aiAccent
                    : palette.ink
                  : isAi
                    ? palette.aiAccentSoft
                    : palette.inkMuted,
                fontWeight: isActive ? 600 : 400,
              }}
            >
              <span>{preset.shortLabel}</span>
              {isActive && (
                <span
                  className="absolute right-0 bottom-0 left-0 h-[1.5px]"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Utilities: Theme Switch + Reset + Advanced Scale Popover + Help */}
      <div className="order-2 flex items-center gap-2 lg:order-3">
        {scaleMode === 'log' && (
          <button
            type="button"
            onClick={() => onToggleScale('linear')}
            title="Return to True Scale (Linear)"
            className="font-mono-num inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1 text-[10px] tracking-wider uppercase transition-colors"
            style={{
              borderColor: `${palette.aiAccent}66`,
              backgroundColor: `${palette.aiAccent}18`,
              color: palette.aiAccent,
            }}
          >
            <span>Log Scale</span>
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        )}

        {/* Obsidian / Paper Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={
            isLight
              ? 'Switch to Obsidian dark theme'
              : 'Switch to Archival Paper light theme'
          }
          aria-label={
            isLight
              ? 'Switch to Obsidian dark theme'
              : 'Switch to Archival Paper light theme'
          }
          className="font-mono-num inline-flex h-7 cursor-pointer items-center gap-1.5 border px-2 text-[10px] tracking-wider uppercase transition-colors"
          style={{
            borderColor: palette.borderStrong,
            color: palette.inkSecondary,
          }}
        >
          {isLight ? (
            <>
              <Moon className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Obsidian</span>
            </>
          ) : (
            <>
              <Sun className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Paper</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onResetView}
          title="Reset to full 13.8B-year view (0)"
          aria-label="Reset to full timeline view"
          className={iconBtnClass}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Advanced Display Settings */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-haspopup="menu"
            onClick={() => setSettingsOpen((prev) => !prev)}
            title="Advanced display settings"
            aria-label="Advanced display settings"
            className={iconBtnClass}
            style={{
              color:
                settingsOpen || scaleMode === 'log' ? palette.ink : undefined,
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {settingsOpen && (
            <div
              role="menu"
              aria-label="Advanced scale settings"
              className="absolute right-0 mt-2 w-72 border p-4 shadow-2xl"
              style={{
                backgroundColor: palette.surfaceElevated,
                borderColor: palette.borderStrong,
              }}
            >
              <div
                className="font-mono-num text-[10px] tracking-[0.14em] uppercase"
                style={{ color: palette.inkMuted }}
              >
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
                  className="cursor-pointer border p-2.5 text-left transition-colors"
                  style={{
                    borderColor:
                      scaleMode === 'linear'
                        ? palette.ink
                        : palette.border,
                    backgroundColor:
                      scaleMode === 'linear'
                        ? isLight
                          ? 'rgba(24,22,19,0.05)'
                          : 'rgba(255,255,255,0.06)'
                        : 'transparent',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display text-xs font-medium"
                      style={{ color: palette.ink }}
                    >
                      True Scale (Linear)
                    </span>
                    {scaleMode === 'linear' && (
                      <span
                        className="font-mono-num text-[9px] tracking-wider uppercase"
                        style={{ color: palette.ink }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <p
                    className="mt-1 text-[11px] leading-snug"
                    style={{ color: palette.inkMuted }}
                  >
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
                  className="cursor-pointer border p-2.5 text-left transition-colors"
                  style={{
                    borderColor:
                      scaleMode === 'log'
                        ? palette.aiAccent
                        : palette.border,
                    backgroundColor:
                      scaleMode === 'log'
                        ? `${palette.aiAccent}14`
                        : 'transparent',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display text-xs font-medium"
                      style={{ color: palette.ink }}
                    >
                      Compressed (Logarithmic)
                    </span>
                    {scaleMode === 'log' && (
                      <span
                        className="font-mono-num text-[9px] tracking-wider uppercase"
                        style={{ color: palette.aiAccent }}
                      >
                        Active
                      </span>
                    )}
                  </div>
                  <p
                    className="mt-1 text-[11px] leading-snug"
                    style={{ color: palette.inkMuted }}
                  >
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
          className={iconBtnClass}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

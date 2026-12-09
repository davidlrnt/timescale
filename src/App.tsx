import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ContextMinimap } from './components/ContextMinimap';
import { IntroDialog } from './components/IntroDialog';
import { MilestoneDrawer } from './components/MilestoneDrawer';
import { SpeedHud } from './components/SpeedHud';
import { TimelineCanvas } from './components/TimelineCanvas';
import { TopNav } from './components/TopNav';
import { CATEGORY_META, type Milestone } from './data/milestones';
import {
  clampViewport,
  convertViewportMode,
  ERA_PRESETS,
  getFullViewport,
  getVisibleYearsBounds,
  viewportForRange,
  yearsAgoToCoord,
  zoomViewportAt,
  type EraPreset,
  type ScaleMode,
  type Viewport,
} from './engine/timelineMath';
import { THEMES, type ThemeMode } from './theme';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('timescale-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('linear');
  const [viewport, setViewport] = useState<Viewport>(() =>
    getFullViewport('linear'),
  );
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(
    null,
  );
  const [showIntro, setShowIntro] = useState(true);

  const animFrameRef = useRef<number | null>(null);
  const viewportRef = useRef<Viewport>(viewport);
  viewportRef.current = viewport;

  const palette = THEMES[theme];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('timescale-theme', theme);
    } catch {
      // ignore storage restrictions
    }
  }, [theme]);

  const cancelAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const animateToViewport = useCallback(
    (target: Viewport, durationMs = 520) => {
      cancelAnimation();
      const start = viewportRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased = easeOutCubic(t);
        const next: Viewport = {
          left: start.left + (target.left - start.left) * eased,
          right: start.right + (target.right - start.right) * eased,
        };
        setViewport(next);
        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [cancelAnimation],
  );

  useEffect(() => cancelAnimation, [cancelAnimation]);

  const handleDirectViewportChange = useCallback(
    (next: Viewport) => {
      cancelAnimation();
      setViewport(next);
    },
    [cancelAnimation],
  );

  const handleToggleScale = useCallback(
    (nextMode: ScaleMode) => {
      if (nextMode === scaleMode) return;
      cancelAnimation();
      const converted = convertViewportMode(
        viewportRef.current,
        scaleMode,
        nextMode,
      );
      setScaleMode(nextMode);
      setViewport(converted);
    },
    [scaleMode, cancelAnimation],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleSelectPreset = useCallback(
    (preset: EraPreset) => {
      const target = viewportForRange(
        preset.startYearsAgo,
        preset.endYearsAgo,
        scaleMode,
        0.1,
      );
      animateToViewport(target, 560);
    },
    [scaleMode, animateToViewport],
  );

  const handleResetView = useCallback(() => {
    animateToViewport(getFullViewport(scaleMode), 520);
  }, [scaleMode, animateToViewport]);

  const handleSmoothZoomAt = useCallback(
    (zoomFactor: number, anchorRatio: number) => {
      const target = zoomViewportAt(
        viewportRef.current,
        zoomFactor,
        anchorRatio,
        scaleMode,
      );
      animateToViewport(target, 320);
    },
    [scaleMode, animateToViewport],
  );

  const handleScrubToYearsAgo = useCallback(
    (centerYearsAgo: number) => {
      cancelAnimation();
      const cur = viewportRef.current;
      const span = cur.left - cur.right;
      const centerCoord = yearsAgoToCoord(centerYearsAgo, scaleMode);
      setViewport(
        clampViewport(
          { left: centerCoord + span / 2, right: centerCoord - span / 2 },
          scaleMode,
        ),
      );
    },
    [scaleMode, cancelAnimation],
  );

  const handleZoomToMilestone = useCallback(
    (m: Milestone) => {
      const ya = m.yearsAgo;
      let startYA: number;
      let endYA: number;
      if (ya >= 1e9) {
        startYA = Math.min(13.8e9, ya + 2.2e9);
        endYA = Math.max(0, ya - 2.2e9);
      } else if (ya >= 1e6) {
        startYA = ya * 1.65;
        endYA = Math.max(0, ya * 0.45);
      } else if (ya >= 1000) {
        startYA = ya * 1.8;
        endYA = Math.max(0, ya * 0.35);
      } else if (ya >= 20) {
        startYA = ya + 35;
        endYA = Math.max(0, ya - 35);
      } else {
        startYA = Math.max(2.5, ya + 2.5);
        endYA = Math.max(0, ya - 1.5);
      }
      animateToViewport(viewportForRange(startYA, endYA, scaleMode, 0.1), 540);
    },
    [scaleMode, animateToViewport],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showIntro) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleSmoothZoomAt(0.62, 0.5);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleSmoothZoomAt(1.6, 0.5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const cur = viewportRef.current;
        const delta = (cur.left - cur.right) * 0.22;
        animateToViewport(
          clampViewport(
            { left: cur.left + delta, right: cur.right + delta },
            scaleMode,
          ),
          220,
        );
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const cur = viewportRef.current;
        const delta = (cur.left - cur.right) * 0.22;
        animateToViewport(
          clampViewport(
            { left: cur.left - delta, right: cur.right - delta },
            scaleMode,
          ),
          220,
        );
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetView();
      } else if (e.key === '?') {
        e.preventDefault();
        setShowIntro(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showIntro,
    scaleMode,
    handleSmoothZoomAt,
    handleResetView,
    animateToViewport,
  ]);

  const activePresetId = useMemo(() => {
    const { leftYA, rightYA, spanYears } = getVisibleYearsBounds(
      viewport,
      scaleMode,
    );
    if (spanYears > 11e9) return null;
    const midYA = (leftYA + rightYA) / 2;
    for (const preset of ERA_PRESETS) {
      if (midYA <= preset.startYearsAgo && midYA >= preset.endYearsAgo) {
        return preset.id;
      }
    }
    return null;
  }, [viewport, scaleMode]);

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.ink }}
    >
      <TopNav
        theme={theme}
        scaleMode={scaleMode}
        activePresetId={activePresetId}
        onSelectPreset={handleSelectPreset}
        onToggleScale={handleToggleScale}
        onToggleTheme={handleToggleTheme}
        onResetView={handleResetView}
        onOpenHelp={() => setShowIntro(true)}
      />

      <main className="relative flex-1 overflow-hidden">
        <TimelineCanvas
          theme={theme}
          viewport={viewport}
          scaleMode={scaleMode}
          selectedMilestoneId={selectedMilestone?.id ?? null}
          onViewportChange={handleDirectViewportChange}
          onSelectMilestone={setSelectedMilestone}
          onSmoothZoomAt={handleSmoothZoomAt}
        />

        {/* Frameless Top-Left Architectural Telemetry */}
        <div className="pointer-events-none absolute top-4 left-5 z-10 flex flex-col gap-2">
          <SpeedHud theme={theme} viewport={viewport} scaleMode={scaleMode} />

          {/* Quiet Typographic Category Legend */}
          <div
            className="hidden items-center gap-4 text-[10px] tracking-wider uppercase sm:flex"
            style={{ color: palette.inkMuted }}
          >
            {Object.values(CATEGORY_META).map((cat) => {
              const catColor = palette.categoryColors[cat.id].color;
              return (
                <span
                  key={cat.id}
                  className="font-mono-num inline-flex items-center gap-1.5"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: catColor }}
                    aria-hidden="true"
                  />
                  <span
                    style={{ color: cat.id === 'ai' ? catColor : undefined }}
                  >
                    {cat.label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Minimal Hairline Zoom Controls */}
        <div
          className="pointer-events-auto absolute bottom-8 left-5 z-10 flex items-center border transition-colors"
          style={{
            borderColor: palette.borderStrong,
            backgroundColor: palette.scrim,
          }}
        >
          <button
            type="button"
            onClick={() => handleSmoothZoomAt(0.55, 0.5)}
            aria-label="Zoom in"
            title="Zoom in (+)"
            className="font-mono-num flex h-7 w-7 cursor-pointer items-center justify-center text-xs transition-opacity hover:opacity-100"
            style={{ color: palette.ink }}
          >
            +
          </button>
          <div
            className="h-4 w-px"
            style={{ backgroundColor: palette.borderStrong }}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => handleSmoothZoomAt(1.8, 0.5)}
            aria-label="Zoom out"
            title="Zoom out (-)"
            className="font-mono-num flex h-7 w-7 cursor-pointer items-center justify-center text-xs transition-opacity hover:opacity-100"
            style={{ color: palette.ink }}
          >
            −
          </button>
        </div>

        {/* Editorial Slide-Over Event Drawer */}
        <MilestoneDrawer
          theme={theme}
          milestone={selectedMilestone}
          onClose={() => setSelectedMilestone(null)}
          onSelectMilestone={setSelectedMilestone}
          onZoomToMilestone={handleZoomToMilestone}
        />
      </main>

      <ContextMinimap
        theme={theme}
        viewport={viewport}
        scaleMode={scaleMode}
        onScrubToYearsAgo={handleScrubToYearsAgo}
      />

      <IntroDialog
        theme={theme}
        open={showIntro}
        onClose={() => setShowIntro(false)}
      />
    </div>
  );
}

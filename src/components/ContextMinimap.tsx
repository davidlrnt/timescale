import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { MILESTONES } from '../data/milestones';
import {
  formatCosmicPercent,
  getVisibleYearsBounds,
  UNIVERSE_AGE,
  type ScaleMode,
  type Viewport,
} from '../engine/timelineMath';
import { THEMES, type ThemeMode } from '../theme';

interface ContextMinimapProps {
  theme: ThemeMode;
  viewport: Viewport;
  scaleMode: ScaleMode;
  onScrubToYearsAgo: (centerYearsAgo: number) => void;
}

const MIN_HIGHLIGHT_PX = 5;

function formatPixelWidth(px: number): string {
  if (px >= 1) return `${px.toFixed(1)} px`;
  if (px >= 0.01) return `${px.toFixed(3)} px`;
  if (px >= 0.0001) return `${px.toFixed(5)} px`;
  return `${px.toExponential(2)} px`;
}

export function ContextMinimap({
  theme,
  viewport,
  scaleMode,
  onScrubToYearsAgo,
}: ContextMinimapProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [trackWidthPx, setTrackWidthPx] = useState(1200);
  const palette = THEMES[theme];
  const isLight = theme === 'light';

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setTrackWidthPx(entry.contentRect.width);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { leftYA, rightYA, spanYears } = useMemo(
    () => getVisibleYearsBounds(viewport, scaleMode),
    [viewport, scaleMode],
  );

  const rawLeftFrac = Math.max(
    0,
    Math.min(1, (UNIVERSE_AGE - leftYA) / UNIVERSE_AGE),
  );
  const rawRightFrac = Math.max(
    0,
    Math.min(1, (UNIVERSE_AGE - rightYA) / UNIVERSE_AGE),
  );
  const rawWidthFrac = Math.max(0, rawRightFrac - rawLeftFrac);
  const trueWidthPx = rawWidthFrac * trackWidthPx;
  const isBeyondTrueScale = trueWidthPx < MIN_HIGHLIGHT_PX;

  const clampedWidthPx = Math.max(MIN_HIGHLIGHT_PX, trueWidthPx);
  const centerPx = ((rawLeftFrac + rawRightFrac) / 2) * trackWidthPx;
  const boxLeftPx = Math.max(
    0,
    Math.min(trackWidthPx - clampedWidthPx, centerPx - clampedWidthPx / 2),
  );
  const boxRightPx = boxLeftPx + clampedWidthPx;

  const boxLeftPct = trackWidthPx > 0 ? (boxLeftPx / trackWidthPx) * 100 : 0;
  const boxRightPct = trackWidthPx > 0 ? (boxRightPx / trackWidthPx) * 100 : 100;

  const cosmicPips = useMemo(() => {
    return MILESTONES.filter((m) => m.tier <= 2 || m.id === 'today-ai-era').map(
      (m) => ({
        id: m.id,
        pct: ((UNIVERSE_AGE - m.yearsAgo) / UNIVERSE_AGE) * 100,
        color: palette.categoryColors[m.category].color,
        isAi: m.category === 'ai',
      }),
    );
  }, [palette]);

  const scrubAtClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const targetYA = UNIVERSE_AGE * (1 - frac);
      onScrubToYearsAgo(targetYA);
    },
    [onScrubToYearsAgo],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    scrubAtClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubAtClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      draggingRef.current = false;
    }
  };

  const coneAccent = isBeyondTrueScale ? palette.aiAccent : palette.ink;

  return (
    <section
      aria-label="Full 13.8-billion-year cosmic timeline reference"
      className="relative z-20 px-5 pt-0 pb-3.5 transition-colors duration-200"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Optical Projection Cone */}
      <div className="pointer-events-none relative h-6 w-full overflow-hidden">
        <svg
          className="h-full w-full"
          viewBox="0 0 1000 24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coneFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={coneAccent} stopOpacity="0.015" />
              <stop
                offset="100%"
                stopColor={coneAccent}
                stopOpacity={
                  isBeyondTrueScale
                    ? isLight
                      ? '0.24'
                      : '0.16'
                    : isLight
                      ? '0.16'
                      : '0.07'
                }
              />
            </linearGradient>
          </defs>
          <polygon
            points={`0,0 1000,0 ${(boxRightPct * 10).toFixed(2)},24 ${(boxLeftPct * 10).toFixed(2)},24`}
            fill="url(#coneFill)"
          />
          <line
            x1="0"
            y1="0"
            x2={(boxLeftPct * 10).toFixed(2)}
            y2="24"
            stroke={coneAccent}
            strokeOpacity={
              isBeyondTrueScale
                ? isLight
                  ? '0.72'
                  : '0.5'
                : isLight
                  ? '0.42'
                  : '0.2'
            }
            strokeWidth={isLight ? '1' : '0.75'}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="1000"
            y1="0"
            x2={(boxRightPct * 10).toFixed(2)}
            y2="24"
            stroke={coneAccent}
            strokeOpacity={
              isBeyondTrueScale
                ? isLight
                  ? '0.72'
                  : '0.5'
                : isLight
                  ? '0.42'
                  : '0.2'
            }
            strokeWidth={isLight ? '1' : '0.75'}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Single Unchanging 13.8B-Year Cosmic Ruler */}
      <div className="flex flex-col gap-2">
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative h-5 w-full cursor-ew-resize overflow-hidden border transition-colors"
          style={{
            borderColor: isBeyondTrueScale
              ? isLight
                ? 'rgba(200, 40, 0, 0.55)'
                : `${palette.aiAccent}66`
              : palette.borderStrong,
            backgroundColor: isBeyondTrueScale
              ? isLight
                ? '#e9ddd2'
                : '#0c0a0a'
              : isLight
                ? '#e6dfd1'
                : palette.surface,
          }}
        >
          {[10e9, 5e9, 1e9].map((ya) => {
            const pct = ((UNIVERSE_AGE - ya) / UNIVERSE_AGE) * 100;
            return (
              <span
                key={ya}
                className="pointer-events-none absolute top-0 bottom-0 w-px"
                style={{
                  left: `${pct}%`,
                  backgroundColor: isLight
                    ? 'rgba(18, 16, 14, 0.16)'
                    : palette.border,
                }}
              />
            );
          })}

          {cosmicPips.map((m) => (
            <span
              key={m.id}
              className="pointer-events-none absolute top-1 bottom-1 w-[1.5px]"
              style={{
                left: `${m.pct}%`,
                backgroundColor: m.color,
                opacity: m.isAi ? 1 : isLight ? 0.75 : 0.55,
              }}
            />
          ))}

          {/* Active Viewport Highlight */}
          <div
            className={`pointer-events-none absolute top-0 bottom-0 ${
              isBeyondTrueScale ? 'animate-signal-pulse border' : 'border-x-2'
            }`}
            style={{
              left: `${boxLeftPx}px`,
              width: `${clampedWidthPx}px`,
              backgroundColor: isBeyondTrueScale
                ? palette.aiAccent
                : isLight
                  ? 'rgba(18, 16, 14, 0.22)'
                  : 'rgba(242, 240, 235, 0.14)',
              borderColor: isBeyondTrueScale
                ? isLight
                  ? '#12100e'
                  : palette.aiAccent
                : isLight
                  ? '#12100e'
                  : 'rgba(242, 240, 235, 0.85)',
            }}
          />
        </div>

        {/* Bottom Architectural Readout Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-wider uppercase">
          <span
            className="font-mono-num"
            style={{ color: palette.inkMuted }}
          >
            13.8 BYA · Big Bang
          </span>

          {isBeyondTrueScale ? (
            <div
              role="status"
              className="font-mono-num inline-flex items-center gap-1.5"
              style={{ color: palette.aiAccent }}
            >
              <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                Beyond true scale — actual window {formatPixelWidth(trueWidthPx)}{' '}
                <span style={{ color: palette.inkMuted }}>(clamped to 5px)</span>
                {' · '}
                {formatCosmicPercent(spanYears)} of universe
              </span>
            </div>
          ) : (
            <span
              className="font-mono-num"
              style={{ color: palette.inkSecondary }}
            >
              Viewing {formatCosmicPercent(spanYears)} of cosmic history
            </span>
          )}

          <span
            className="font-mono-num"
            style={{ color: palette.inkMuted }}
          >
            Today · 2026
          </span>
        </div>
      </div>
    </section>
  );
}

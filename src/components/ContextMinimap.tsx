import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { CATEGORY_META, MILESTONES } from '../data/milestones';
import {
  formatCosmicPercent,
  getVisibleYearsBounds,
  UNIVERSE_AGE,
  type ScaleMode,
  type Viewport,
} from '../engine/timelineMath';

interface ContextMinimapProps {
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
  viewport,
  scaleMode,
  onScrubToYearsAgo,
}: ContextMinimapProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [trackWidthPx, setTrackWidthPx] = useState(1200);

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

  // Exact linear cosmic coordinates on the permanent 13.8B-year bar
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

  // Compute rendered highlight box in pixels (clamped to 5px minimum)
  const clampedWidthPx = Math.max(MIN_HIGHLIGHT_PX, trueWidthPx);
  const centerPx = ((rawLeftFrac + rawRightFrac) / 2) * trackWidthPx;
  const boxLeftPx = Math.max(
    0,
    Math.min(trackWidthPx - clampedWidthPx, centerPx - clampedWidthPx / 2),
  );
  const boxRightPx = boxLeftPx + clampedWidthPx;

  const boxLeftPct = trackWidthPx > 0 ? (boxLeftPx / trackWidthPx) * 100 : 0;
  const boxRightPct = trackWidthPx > 0 ? (boxRightPx / trackWidthPx) * 100 : 100;

  // Milestone pips on the true 13.8B-year linear bar
  const cosmicPips = useMemo(() => {
    return MILESTONES.filter((m) => m.tier <= 2 || m.id === 'today-ai-era').map(
      (m) => ({
        id: m.id,
        pct: ((UNIVERSE_AGE - m.yearsAgo) / UNIVERSE_AGE) * 100,
        color: CATEGORY_META[m.category].color,
        isAi: m.category === 'ai',
      }),
    );
  }, []);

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

  const coneAccent = isBeyondTrueScale ? '#ff5a26' : '#f2f0eb';

  return (
    <section
      aria-label="Full 13.8-billion-year cosmic timeline reference"
      className="relative z-20 bg-[#060608] px-5 pt-0 pb-3.5"
    >
      {/* Optical Projection Cone connecting main viewport edges down to the cosmic bar sliver */}
      <div className="pointer-events-none relative h-6 w-full overflow-hidden">
        <svg
          className="h-full w-full"
          viewBox="0 0 1000 24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coneFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={coneAccent} stopOpacity="0.01" />
              <stop
                offset="100%"
                stopColor={coneAccent}
                stopOpacity={isBeyondTrueScale ? '0.16' : '0.07'}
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
            strokeOpacity={isBeyondTrueScale ? '0.45' : '0.2'}
            strokeWidth="0.75"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="1000"
            y1="0"
            x2={(boxRightPct * 10).toFixed(2)}
            y2="24"
            stroke={coneAccent}
            strokeOpacity={isBeyondTrueScale ? '0.45' : '0.2'}
            strokeWidth="0.75"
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
          className={`relative h-5 w-full cursor-ew-resize overflow-hidden border transition-colors ${
            isBeyondTrueScale
              ? 'border-[#ff5a26]/35 bg-[#0c0a0a]'
              : 'border-white/[0.1] bg-[#0a0a0d]'
          }`}
        >
          {/* Subtle decade/billion-year architectural ticks (10B, 5B, 1B YA) */}
          {[10e9, 5e9, 1e9].map((ya) => {
            const pct = ((UNIVERSE_AGE - ya) / UNIVERSE_AGE) * 100;
            return (
              <span
                key={ya}
                className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/[0.06]"
                style={{ left: `${pct}%` }}
              />
            );
          })}

          {/* Major cosmic milestones plotted at true linear position */}
          {cosmicPips.map((m) => (
            <span
              key={m.id}
              className="pointer-events-none absolute top-1.5 bottom-1.5 w-px"
              style={{
                left: `${m.pct}%`,
                backgroundColor: m.color,
                opacity: m.isAi ? 0.95 : 0.45,
              }}
            />
          ))}

          {/* Active Viewport Highlight (exact proportion, or clamped to 5px with warning pulse) */}
          <div
            className={`pointer-events-none absolute top-0 bottom-0 ${
              isBeyondTrueScale
                ? 'animate-signal-pulse border border-[#ff7a4d] bg-[#ff5a26]'
                : 'border-x border-[#f2f0eb]/80 bg-[#f2f0eb]/12'
            }`}
            style={{
              left: `${boxLeftPx}px`,
              width: `${clampedWidthPx}px`,
            }}
          />
        </div>

        {/* Bottom Architectural Readout Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-wider uppercase">
          <span className="font-mono-num text-[#7c7b77]">
            13.8 BYA · Big Bang
          </span>

          {isBeyondTrueScale ? (
            <div
              role="status"
              className="font-mono-num inline-flex items-center gap-1.5 text-[#ff7847]"
            >
              <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                Beyond true scale — actual window {formatPixelWidth(trueWidthPx)}{' '}
                <span className="text-[#9e9b95]">(clamped to 5px)</span>
                {' · '}
                {formatCosmicPercent(spanYears)} of universe
              </span>
            </div>
          ) : (
            <span className="font-mono-num text-[#b5b3ad]">
              Viewing {formatCosmicPercent(spanYears)} of cosmic history
            </span>
          )}

          <span className="font-mono-num text-[#7c7b77]">
            Today · 2026
          </span>
        </div>
      </div>
    </section>
  );
}

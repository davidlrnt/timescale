import { useMemo } from 'react';
import { MILESTONES } from '../data/milestones';
import {
  formatDuration,
  getVisibleYearsBounds,
  LOG_MAX,
  LOG_MIN,
  toLogCoord,
  type ScaleMode,
  type Viewport,
} from '../engine/timelineMath';
import { THEMES, type ThemeMode } from '../theme';

interface SpeedHudProps {
  theme: ThemeMode;
  viewport: Viewport;
  scaleMode: ScaleMode;
}

interface PaceInfo {
  label: string;
  color: string;
}

function classifyPace(avgGapYears: number, theme: ThemeMode): PaceInfo {
  const c = THEMES[theme].categoryColors;
  if (avgGapYears > 500e6) {
    return { label: 'Cosmic Drift', color: c.cosmic.color };
  }
  if (avgGapYears > 10e6) {
    return { label: 'Geological', color: c.biological.color };
  }
  if (avgGapYears > 20_000) {
    return { label: 'Evolutionary', color: c.human.color };
  }
  if (avgGapYears > 100) {
    return { label: 'Historical', color: c.human.color };
  }
  if (avgGapYears > 3) {
    return { label: 'Industrial', color: c.technological.color };
  }
  return { label: 'Exponential AI', color: c.ai.color };
}

function formatCompactDuration(years: number): string {
  if (!Number.isFinite(years) || years <= 0) return '< 1 mo';
  if (years >= 1e9) {
    const val = years / 1e9;
    return `${val >= 10 ? val.toFixed(1) : val.toFixed(2)}B yrs`;
  }
  if (years >= 1e6) {
    const val = years / 1e6;
    return `${val >= 100 ? Math.round(val) : val >= 10 ? val.toFixed(1) : val.toFixed(2)}M yrs`;
  }
  return formatDuration(years);
}

export function SpeedHud({ theme, viewport, scaleMode }: SpeedHudProps) {
  const palette = THEMES[theme];

  const telemetry = useMemo(() => {
    const { leftYA, rightYA, spanYears } = getVisibleYearsBounds(
      viewport,
      scaleMode,
    );

    const inView = MILESTONES.filter(
      (m) => m.yearsAgo <= leftYA && m.yearsAgo >= rightYA,
    );

    let avgGapYears: number;
    if (inView.length >= 2) {
      let sum = 0;
      for (let i = 1; i < inView.length; i++) {
        sum += Math.max(0, inView[i - 1].yearsAgo - inView[i].yearsAgo);
      }
      avgGapYears = sum / (inView.length - 1);
    } else {
      const midYA = (leftYA + rightYA) / 2;
      let nearestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < MILESTONES.length; i++) {
        const d = Math.abs(MILESTONES[i].yearsAgo - midYA);
        if (d < bestDist) {
          bestDist = d;
          nearestIdx = i;
        }
      }
      if (nearestIdx > 0 && nearestIdx < MILESTONES.length - 1) {
        avgGapYears =
          (MILESTONES[nearestIdx - 1].yearsAgo -
            MILESTONES[nearestIdx + 1].yearsAgo) /
          2;
      } else if (nearestIdx > 0) {
        avgGapYears =
          MILESTONES[nearestIdx - 1].yearsAgo - MILESTONES[nearestIdx].yearsAgo;
      } else {
        avgGapYears = MILESTONES[0].yearsAgo - MILESTONES[1].yearsAgo;
      }
    }

    const pace = classifyPace(avgGapYears, theme);
    const midYA = Math.max(0, (leftYA + rightYA) / 2);
    const logPos = (LOG_MAX - toLogCoord(midYA)) / (LOG_MAX - LOG_MIN);

    return {
      spanYears,
      avgGapYears,
      inViewCount: inView.length,
      pace,
      curvePos: Math.max(0, Math.min(1, logPos)),
    };
  }, [viewport, scaleMode, theme]);

  const sparkW = 112;
  const sparkH = 20;
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * sparkW;
      const y = sparkH - 2 - Math.pow(t, 4.2) * (sparkH - 4);
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const markerX = telemetry.curvePos * sparkW;
  const markerY =
    sparkH - 2 - Math.pow(telemetry.curvePos, 4.2) * (sparkH - 4);

  return (
    <aside
      aria-label="Speed of Evolution telemetry"
      className="pointer-events-none flex flex-col gap-2"
    >
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
        <div className="flex flex-col">
          <span
            className="font-mono-num text-[9px] tracking-[0.14em] uppercase"
            style={{ color: palette.inkMuted }}
          >
            Window
          </span>
          <span
            className="font-mono-num text-sm font-medium"
            style={{ color: palette.ink }}
          >
            {formatCompactDuration(telemetry.spanYears)}
          </span>
        </div>

        <div
          className="h-5 w-px self-center"
          style={{ backgroundColor: palette.borderStrong }}
          aria-hidden="true"
        />

        <div className="flex flex-col">
          <span
            className="font-mono-num text-[9px] tracking-[0.14em] uppercase"
            style={{ color: palette.inkMuted }}
          >
            Avg. Leap Gap
          </span>
          <span
            className="font-mono-num text-sm font-medium"
            style={{ color: telemetry.pace.color }}
          >
            {formatCompactDuration(telemetry.avgGapYears)}
          </span>
        </div>

        <div
          className="h-5 w-px self-center"
          style={{ backgroundColor: palette.borderStrong }}
          aria-hidden="true"
        />

        <div className="flex flex-col">
          <span
            className="font-mono-num text-[9px] tracking-[0.14em] uppercase"
            style={{ color: palette.inkMuted }}
          >
            Pace · {telemetry.inViewCount} leaps
          </span>
          <div className="flex items-center gap-2.5">
            <span
              className="font-display text-xs font-medium tracking-wide"
              style={{ color: telemetry.pace.color }}
            >
              {telemetry.pace.label}
            </span>
            <svg
              width={sparkW}
              height={sparkH}
              viewBox={`0 0 ${sparkW} ${sparkH}`}
              className="hidden overflow-visible sm:block"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1={sparkH - 2}
                x2={sparkW}
                y2={sparkH - 2}
                stroke={palette.borderStrong}
                strokeWidth="0.75"
              />
              <path
                d={curvePath}
                fill="none"
                stroke={palette.inkMuted}
                strokeWidth="1"
              />
              <circle
                cx={markerX}
                cy={markerY}
                r="2.4"
                fill={telemetry.pace.color}
              />
            </svg>
          </div>
        </div>
      </div>
    </aside>
  );
}

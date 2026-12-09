export type ScaleMode = 'linear' | 'log';

export const UNIVERSE_AGE = 13.8e9; // 13.8 billion years
/**
 * Offset in years for logarithmic mapping: log10(yearsAgo + LOG_OFFSET).
 * 0.25 years (3 months) cleanly spreads the 2022-2026 AI Era across ~1.2 decades
 * while keeping cosmic-to-present span at ~10.74 decades.
 */
export const LOG_OFFSET = 0.25;
export const LOG_MIN = Math.log10(LOG_OFFSET); // -0.60206 (Today)
export const LOG_MAX = Math.log10(UNIVERSE_AGE + LOG_OFFSET); // 10.13988 (Big Bang)

export const MIN_LINEAR_SPAN = 0.15; // ~1.8 months
export const MAX_LINEAR_SPAN = 16.0e9; // 16B years (breathing room around 13.8B)

export const MIN_LOG_SPAN = 0.08;
export const MAX_LOG_SPAN = 12.2;

export interface Viewport {
  /** Left edge in scale-native coordinates (larger = older) */
  left: number;
  /** Right edge in scale-native coordinates (smaller = newer) */
  right: number;
}

export interface EraPreset {
  id: string;
  label: string;
  shortLabel: string;
  /** Oldest boundary in yearsAgo */
  startYearsAgo: number;
  /** Newest boundary in yearsAgo */
  endYearsAgo: number;
  accent: string;
}

export const ERA_PRESETS: EraPreset[] = [
  {
    id: 'cosmic',
    label: 'Cosmic',
    shortLabel: 'Cosmic',
    startYearsAgo: 13.8e9,
    endYearsAgo: 4.2e9,
    accent: '#9aa8c2',
  },
  {
    id: 'life',
    label: 'Life on Earth',
    shortLabel: 'Life on Earth',
    startYearsAgo: 4.1e9,
    endYearsAgo: 40e6,
    accent: '#7fb398',
  },
  {
    id: 'human',
    label: 'Human Era',
    shortLabel: 'Human',
    startYearsAgo: 320_000,
    endYearsAgo: 200,
    accent: '#d8b888',
  },
  {
    id: 'industrial',
    label: 'Industrial & Tech',
    shortLabel: 'Industrial',
    startYearsAgo: 235,
    endYearsAgo: 10,
    accent: '#c98e82',
  },
  {
    id: 'ai',
    label: 'The AI Era',
    shortLabel: 'AI Era',
    startYearsAgo: 10.2,
    endYearsAgo: 0,
    accent: '#ff5a26',
  },
];

export function toLogCoord(yearsAgo: number): number {
  return Math.log10(Math.max(0, yearsAgo) + LOG_OFFSET);
}

export function fromLogCoord(logVal: number): number {
  return Math.max(0, Math.pow(10, logVal) - LOG_OFFSET);
}

export function yearsAgoToCoord(yearsAgo: number, mode: ScaleMode): number {
  return mode === 'linear' ? yearsAgo : toLogCoord(yearsAgo);
}

export function coordToYearsAgo(coord: number, mode: ScaleMode): number {
  return mode === 'linear' ? coord : fromLogCoord(coord);
}

export function yearsAgoToScreenX(
  yearsAgo: number,
  viewport: Viewport,
  width: number,
  mode: ScaleMode,
): number {
  const c = yearsAgoToCoord(yearsAgo, mode);
  const span = viewport.left - viewport.right;
  if (span <= 0) return 0;
  return ((viewport.left - c) / span) * width;
}

export function screenXToCoord(
  x: number,
  viewport: Viewport,
  width: number,
): number {
  if (width <= 0) return viewport.left;
  const frac = x / width;
  return viewport.left - frac * (viewport.left - viewport.right);
}

export function screenXToYearsAgo(
  x: number,
  viewport: Viewport,
  width: number,
  mode: ScaleMode,
): number {
  return coordToYearsAgo(screenXToCoord(x, viewport, width), mode);
}

/** Full timeline viewport with generous visual breathing room on both edges */
export function getFullViewport(mode: ScaleMode): Viewport {
  if (mode === 'linear') {
    return { left: 14.7e9, right: -0.9e9 };
  }
  return { left: LOG_MAX + 0.65, right: LOG_MIN - 0.55 };
}

/** Build a padded viewport for a [startYearsAgo, endYearsAgo] range */
export function viewportForRange(
  startYearsAgo: number,
  endYearsAgo: number,
  mode: ScaleMode,
  paddingRatio = 0.08,
): Viewport {
  const cLeft = yearsAgoToCoord(startYearsAgo, mode);
  const cRight = yearsAgoToCoord(endYearsAgo, mode);
  const rawSpan = Math.max(
    mode === 'linear' ? MIN_LINEAR_SPAN : MIN_LOG_SPAN,
    cLeft - cRight,
  );
  const pad = rawSpan * paddingRatio;
  return clampViewport({ left: cLeft + pad, right: cRight - pad }, mode);
}

/** Clamp viewport to sensible pan & zoom limits so the user never gets lost */
export function clampViewport(vp: Viewport, mode: ScaleMode): Viewport {
  let left = vp.left;
  let right = vp.right;
  let span = left - right;

  if (mode === 'linear') {
    span = Math.max(MIN_LINEAR_SPAN, Math.min(MAX_LINEAR_SPAN, span));
    const center = (left + right) / 2;
    left = center + span / 2;
    right = center - span / 2;

    const maxLeft = UNIVERSE_AGE + span * 0.25;
    const minRight = -span * 0.25;
    if (left > maxLeft) {
      left = maxLeft;
      right = left - span;
    }
    if (right < minRight) {
      right = minRight;
      left = right + span;
    }
    return { left, right };
  } else {
    span = Math.max(MIN_LOG_SPAN, Math.min(MAX_LOG_SPAN, span));
    const center = (left + right) / 2;
    left = center + span / 2;
    right = center - span / 2;

    const maxLeft = LOG_MAX + span * 0.22;
    const minRight = LOG_MIN - span * 0.22;
    if (left > maxLeft) {
      left = maxLeft;
      right = left - span;
    }
    if (right < minRight) {
      right = minRight;
      left = right + span;
    }
    return { left, right };
  }
}

/** Zoom centered on a specific normalized cursor position (0..1 across canvas) */
export function zoomViewportAt(
  vp: Viewport,
  zoomFactor: number,
  anchorRatio: number,
  mode: ScaleMode,
): Viewport {
  const currentSpan = vp.left - vp.right;
  const minSpan = mode === 'linear' ? MIN_LINEAR_SPAN : MIN_LOG_SPAN;
  const maxSpan = mode === 'linear' ? MAX_LINEAR_SPAN : MAX_LOG_SPAN;

  const targetSpan = Math.max(
    minSpan,
    Math.min(maxSpan, currentSpan * zoomFactor),
  );
  const anchorCoord = vp.left - anchorRatio * currentSpan;
  const newLeft = anchorCoord + anchorRatio * targetSpan;
  const newRight = newLeft - targetSpan;
  return clampViewport({ left: newLeft, right: newRight }, mode);
}

/**
 * Convert a viewport cleanly between Linear and Log modes while preserving
 * the visible time window and focal point.
 */
export function convertViewportMode(
  vp: Viewport,
  fromMode: ScaleMode,
  toMode: ScaleMode,
): Viewport {
  if (fromMode === toMode) return vp;

  const visLeftYA = Math.max(
    0,
    Math.min(UNIVERSE_AGE, coordToYearsAgo(vp.left, fromMode)),
  );
  const visRightYA = Math.max(
    0,
    Math.min(UNIVERSE_AGE, coordToYearsAgo(vp.right, fromMode)),
  );

  // If viewing essentially the entire universe, jump cleanly to the full view of target mode
  if (visLeftYA > 12.5e9 && visRightYA < 1e7) {
    return getFullViewport(toMode);
  }

  // Otherwise map the exact visible bounds into the target scale without adding drift
  const safeLeft = Math.max(visLeftYA, visRightYA + 0.15);
  return viewportForRange(safeLeft, visRightYA, toMode, 0);
}

/** Get the real-world yearsAgo span currently visible in the viewport */
export function getVisibleYearsBounds(
  vp: Viewport,
  mode: ScaleMode,
): { leftYA: number; rightYA: number; spanYears: number } {
  const rawLeft = coordToYearsAgo(vp.left, mode);
  const rawRight = coordToYearsAgo(vp.right, mode);
  const leftYA = Math.max(0, Math.min(UNIVERSE_AGE, rawLeft));
  const rightYA = Math.max(0, Math.min(UNIVERSE_AGE, rawRight));
  const spanYears = Math.max(0, leftYA - rightYA);
  return { leftYA, rightYA, spanYears };
}

/** Determine maximum milestone tier visible at the current zoom level */
export function getMaxVisibleTier(vp: Viewport, mode: ScaleMode): 1 | 2 | 3 | 4 {
  const { spanYears } = getVisibleYearsBounds(vp, mode);
  if (mode === 'log') {
    const logSpan = vp.left - vp.right;
    if (logSpan > 9.5) return 2;
    if (logSpan > 5.0) return 3;
    return 4;
  }
  if (spanYears > 5.0e9) return 1;
  if (spanYears > 150e6) return 2;
  if (spanYears > 600) return 3;
  return 4;
}

/** Human-friendly duration formatting (e.g., "4.2 billion years", "18 months", "6 weeks") */
export function formatDuration(years: number): string {
  if (!Number.isFinite(years) || years <= 0) return '< 1 month';
  if (years >= 1e9) {
    const val = years / 1e9;
    return `${val >= 10 ? val.toFixed(1) : val.toFixed(2)} billion years`;
  }
  if (years >= 1e6) {
    const val = years / 1e6;
    return `${val >= 100 ? Math.round(val) : val >= 10 ? val.toFixed(1) : val.toFixed(2)} million years`;
  }
  if (years >= 10_000) {
    return `${Math.round(years / 1000).toLocaleString()}K years`;
  }
  if (years >= 1_000) {
    return `${(years / 1000).toFixed(1)}K years`;
  }
  if (years >= 10) {
    return `${Math.round(years).toLocaleString()} years`;
  }
  if (years >= 1.5) {
    return `${years.toFixed(1)} years`;
  }
  const months = years * 12;
  if (months >= 1.5) {
    return `${Math.round(months)} months`;
  }
  const weeks = years * 52;
  if (weeks >= 1.5) {
    return `${Math.round(weeks)} weeks`;
  }
  const days = Math.max(1, Math.round(years * 365));
  return `${days} days`;
}

/** Short axis tick label for a given yearsAgo */
export function formatAxisTick(yearsAgo: number): string {
  if (yearsAgo <= 0.04) return '2026';
  if (yearsAgo < 250) {
    const calendarYear = 2026.95 - yearsAgo;
    if (yearsAgo < 5) {
      const yr = Math.floor(calendarYear);
      const mo = Math.floor((calendarYear - yr) * 12);
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      return `${months[Math.max(0, Math.min(11, mo))]} ${yr}`;
    }
    return `${Math.round(calendarYear)}`;
  }
  if (yearsAgo < 2026.45) {
    return `${Math.max(1, Math.round(2026.95 - yearsAgo))} CE`;
  }
  if (yearsAgo < 10_000) {
    const bce = Math.max(1, Math.round(yearsAgo - 2025.95));
    return `${bce.toLocaleString()} BCE`;
  }
  if (yearsAgo < 1e6) {
    const k = yearsAgo / 1000;
    return `${k >= 100 ? Math.round(k) : Number(k.toFixed(1))}K YA`;
  }
  if (yearsAgo < 1e9) {
    const m = yearsAgo / 1e6;
    return `${m >= 100 ? Math.round(m) : Number(m.toFixed(1))}M YA`;
  }
  const b = yearsAgo / 1e9;
  return `${Number(b.toFixed(2))}B YA`;
}

/** Generate clean grid tick positions in yearsAgo for the current viewport */
export function generateTicks(
  vp: Viewport,
  mode: ScaleMode,
  width: number,
): number[] {
  const targetCount = Math.max(4, Math.min(10, Math.floor(width / 145)));
  const ticks: number[] = [];

  if (mode === 'log') {
    const maxLog = Math.min(LOG_MAX, vp.left);
    const minLog = Math.max(LOG_MIN, vp.right);
    const span = maxLog - minLog;
    if (span <= 0) return [0];

    // Pick decade or sub-decade steps
    if (span > 4) {
      const startExp = Math.ceil(minLog);
      const endExp = Math.floor(maxLog);
      for (let e = startExp; e <= endExp; e++) {
        const ya = Math.pow(10, e);
        if (ya <= UNIVERSE_AGE) ticks.push(ya);
      }
      if (minLog <= LOG_MIN + 0.2) ticks.push(0);
    } else {
      // Sub-decade ticks using nice multipliers (1, 2, 5)
      const startExp = Math.floor(minLog) - 1;
      const endExp = Math.ceil(maxLog);
      const mults = span > 1.8 ? [1, 3] : [1, 2, 5];
      for (let e = startExp; e <= endExp; e++) {
        for (const m of mults) {
          const ya = m * Math.pow(10, e);
          const lg = toLogCoord(ya);
          if (lg >= minLog && lg <= maxLog && ya <= UNIVERSE_AGE) {
            ticks.push(ya);
          }
        }
      }
      if (minLog <= LOG_MIN + 0.08) ticks.push(0);
    }
    return ticks;
  }

  // Linear mode: nice decimal intervals
  const leftYA = Math.min(UNIVERSE_AGE, vp.left);
  const rightYA = Math.max(0, vp.right);
  const span = leftYA - rightYA;
  if (span <= 0) return [0];

  const roughStep = span / targetCount;
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  let niceStep = mag;
  if (norm > 5) niceStep = 10 * mag;
  else if (norm > 2) niceStep = 5 * mag;
  else if (norm > 1) niceStep = 2 * mag;

  const firstTick = Math.ceil(rightYA / niceStep) * niceStep;
  for (let t = firstTick; t <= leftYA + niceStep * 0.001; t += niceStep) {
    if (t >= 0 && t <= UNIVERSE_AGE) {
      ticks.push(t);
    }
  }
  return ticks;
}

/** Parent scale definition for the dual-bar context minimap */
export interface ParentScale {
  id: string;
  label: string;
  startYearsAgo: number;
  endYearsAgo: number;
}

export const PARENT_SCALES: ParentScale[] = [
  { id: 'universe', label: 'Universe (13.8B YA – Today)', startYearsAgo: 13.8e9, endYearsAgo: 0 },
  { id: 'life', label: 'Life on Earth (4.5B YA – Today)', startYearsAgo: 4.54e9, endYearsAgo: 0 },
  { id: 'complex', label: 'Complex Life (540M YA – Today)', startYearsAgo: 540e6, endYearsAgo: 0 },
  { id: 'hominin', label: 'Human Lineage (3M YA – Today)', startYearsAgo: 3e6, endYearsAgo: 0 },
  { id: 'sapiens', label: 'Homo sapiens (300K YA – Today)', startYearsAgo: 300_000, endYearsAgo: 0 },
  { id: 'civilization', label: 'Civilization (12K YA – Today)', startYearsAgo: 12_000, endYearsAgo: 0 },
  { id: 'modern', label: 'Modern Era (1750 – Today)', startYearsAgo: 277, endYearsAgo: 0 },
  { id: 'ai', label: 'AI Era (2012 – Today)', startYearsAgo: 15, endYearsAgo: 0 },
];

/** Pick the tightest parent era that comfortably frames the active viewport */
export function getActiveParentScale(
  leftYA: number,
  rightYA: number,
): ParentScale {
  // Walk from tightest to broadest; pick the first scale that contains leftYA
  // and where the viewport isn't > 92% of the bar (unless it's the tightest)
  for (let i = PARENT_SCALES.length - 1; i >= 0; i--) {
    const scale = PARENT_SCALES[i];
    if (leftYA <= scale.startYearsAgo * 1.02 && rightYA >= scale.endYearsAgo) {
      const coverage = (leftYA - rightYA) / scale.startYearsAgo;
      if (coverage < 0.88 || i === 0) {
        return scale;
      }
    }
  }
  return PARENT_SCALES[0];
}

/** Format cosmic percentage readout with scientific clarity at extreme zoom */
export function formatCosmicPercent(spanYears: number): string {
  const pct = (Math.min(UNIVERSE_AGE, Math.max(0, spanYears)) / UNIVERSE_AGE) * 100;
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  if (pct >= 0.01) return `${pct.toFixed(3)}%`;
  if (pct >= 0.0001) return `${pct.toFixed(5)}%`;
  if (pct >= 0.0000001) return `${pct.toFixed(7)}%`;
  return `${pct.toExponential(2)}%`;
}

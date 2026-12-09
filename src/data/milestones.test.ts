import { describe, expect, it } from 'vitest';
import {
  getTimeSincePrevious,
  MILESTONES,
  PRESENT_YEAR,
} from './milestones';
import {
  convertViewportMode,
  formatAxisTick,
  getFullViewport,
  screenXToYearsAgo,
  UNIVERSE_AGE,
  viewportForRange,
  yearsAgoToScreenX,
} from '../engine/timelineMath';

const MONTHS: Record<string, number> = {
  Jan: 0.04,
  Feb: 0.12,
  Mar: 0.21,
  Apr: 0.29,
  May: 0.37,
  Jun: 0.46,
  Jul: 0.54,
  Aug: 0.62,
  Sep: 0.71,
  Oct: 0.79,
  Nov: 0.87,
  Dec: 0.95,
};

/**
 * Independently parses a human-readable dateLabel into an expected yearsAgo
 * and acceptable tolerance (in years) to cross-check dataset accuracy.
 */
function parseDateLabel(label: string): { expectedYA: number; tolerance: number } {
  const clean = label.trim();

  // "13.8 BYA (+380K yrs)"
  if (clean === '13.8 BYA (+380K yrs)') {
    return { expectedYA: 13.8e9 - 380_000, tolerance: 1000 };
  }

  // "13.8 BYA", "4.54 BYA"
  const bya = clean.match(/^~?([\d.]+)\s*BYA$/);
  if (bya) {
    const val = parseFloat(bya[1]) * 1e9;
    return { expectedYA: val, tolerance: val * 0.001 };
  }

  // "538 MYA", "2.58 MYA"
  const mya = clean.match(/^~?([\d.]+)\s*MYA$/);
  if (mya) {
    const val = parseFloat(mya[1]) * 1e6;
    return { expectedYA: val, tolerance: val * 0.001 };
  }

  // "300,000 YA", "70,000 YA"
  const ya = clean.match(/^~?([\d,]+)\s*YA$/);
  if (ya) {
    const val = parseFloat(ya[1].replace(/,/g, ''));
    return { expectedYA: val, tolerance: val * 0.005 };
  }

  // "~9700 BCE", "~400 BCE"
  const bce = clean.match(/^~?([\d,]+)\s*BCE$/);
  if (bce) {
    const yearBce = parseFloat(bce[1].replace(/,/g, ''));
    const expectedYA = yearBce + PRESENT_YEAR;
    // Approximate BCE dates (~9700 BCE) allow up to 35 years rounding to clean century/thousand
    return { expectedYA, tolerance: 35 };
  }

  // "~820–1021 CE" or "1915–1925" range: expect yearsAgo to fall within the labeled range
  const range = clean.match(/^~?(\d+)[–-](\d+)(?:\s*CE)?$/);
  if (range) {
    const startYr = parseFloat(range[1]);
    const endYr = parseFloat(range[2]);
    const midYr = (startYr + endYr) / 2;
    const halfSpan = (endYr - startYr) / 2 + 1;
    return { expectedYA: PRESENT_YEAR - midYr, tolerance: halfSpan };
  }

  // "105 CE"
  const ce = clean.match(/^(\d+)\s*CE$/);
  if (ce) {
    return { expectedYA: PRESENT_YEAR - parseFloat(ce[1]), tolerance: 1 };
  }

  // "Nov 2022", "Mar 2023", "Dec 2026"
  const monYear = clean.match(/^([A-Z][a-z]{2})\s+(\d{4})$/);
  if (monYear && monYear[1] in MONTHS) {
    const yr = parseFloat(monYear[2]) + MONTHS[monYear[1]];
    return { expectedYA: Math.max(0, PRESENT_YEAR - yr), tolerance: 0.09 };
  }

  // "Mid 2025", "Spring 2026"
  const seasonYear = clean.match(/^(Mid|Spring)\s+(\d{4})$/);
  if (seasonYear) {
    const offset = seasonYear[1] === 'Mid' ? 0.5 : 0.3;
    const yr = parseFloat(seasonYear[2]) + offset;
    return { expectedYA: Math.max(0, PRESENT_YEAR - yr), tolerance: 0.15 };
  }

  // Plain year "1440", "1776", "1903"
  const plainYear = clean.match(/^(\d{4})$/);
  if (plainYear) {
    return { expectedYA: PRESENT_YEAR - parseFloat(plainYear[1]), tolerance: 1.05 };
  }

  throw new Error(`Unrecognized dateLabel format: "${label}"`);
}

describe('Milestone Dataset Date & Accuracy Evals', () => {
  it('contains 65–80 curated milestones with unique IDs and valid bounds', () => {
    expect(MILESTONES.length).toBeGreaterThanOrEqual(65);
    expect(MILESTONES.length).toBeLessThanOrEqual(80);

    const ids = new Set<string>();
    for (const m of MILESTONES) {
      expect(ids.has(m.id), `Duplicate ID: ${m.id}`).toBe(false);
      ids.add(m.id);
      expect(m.yearsAgo).toBeGreaterThanOrEqual(0);
      expect(m.yearsAgo).toBeLessThanOrEqual(UNIVERSE_AGE);
      expect(m.summary.trim().length).toBeGreaterThan(10);
      expect(m.paradigmShift.trim().length).toBeGreaterThan(20);
    }
  });

  it('is strictly sorted from oldest (Big Bang) to newest (Dec 2026)', () => {
    expect(MILESTONES[0].id).toBe('big-bang');
    expect(MILESTONES[0].yearsAgo).toBe(13.8e9);
    expect(MILESTONES[MILESTONES.length - 1].id).toBe('today-ai-era');
    expect(MILESTONES[MILESTONES.length - 1].yearsAgo).toBe(0);

    for (let i = 1; i < MILESTONES.length; i++) {
      const prev = MILESTONES[i - 1];
      const curr = MILESTONES[i];
      expect(
        prev.yearsAgo,
        `Out of order: ${prev.id} (${prev.yearsAgo}) before ${curr.id} (${curr.yearsAgo})`,
      ).toBeGreaterThan(curr.yearsAgo);
    }
  });

  it('matches every milestone yearsAgo accurately against its human-readable dateLabel', () => {
    const mismatches: string[] = [];

    for (const m of MILESTONES) {
      const { expectedYA, tolerance } = parseDateLabel(m.dateLabel);
      const diff = Math.abs(m.yearsAgo - expectedYA);
      if (diff > tolerance) {
        mismatches.push(
          `${m.id} ("${m.dateLabel}"): yearsAgo=${m.yearsAgo}, expected≈${expectedYA.toFixed(3)} (diff=${diff.toFixed(3)}, tol=${tolerance})`,
        );
      }
    }

    expect(mismatches, `Date label mismatches:\n${mismatches.join('\n')}`).toEqual([]);
  });

  it('computes non-negative Time Since Previous Leap for every milestone', () => {
    for (let i = 0; i < MILESTONES.length; i++) {
      const { previous, gapYears } = getTimeSincePrevious(MILESTONES[i]);
      if (i === 0) {
        expect(previous).toBeNull();
        expect(gapYears).toBeNull();
      } else {
        expect(previous?.id).toBe(MILESTONES[i - 1].id);
        expect(gapYears).toBeGreaterThan(0);
      }
    }
  });
});

describe('Timeline Math & Axis Formatting Evals', () => {
  it('never formats Year 0 BCE or 0 CE around the BCE/CE boundary', () => {
    const boundaryTests = [2025.95, 2026.0, 2026.5, 2026.95, 2027.1, 2028.0];
    for (const ya of boundaryTests) {
      const tick = formatAxisTick(ya);
      expect(tick, `Invalid Year 0 output at yearsAgo=${ya}: "${tick}"`).not.toMatch(/^0\s*(BCE|CE)$/);
      expect(tick).not.toContain('NaN');
    }
  });

  it('round-trips screenX <-> yearsAgo accurately across 11 orders of magnitude', () => {
    const width = 1280;
    const testPoints = [13.8e9, 4.54e9, 538e6, 300_000, 11_700, 586.95, 250, 4.04, 0.5, 0];

    for (const mode of ['linear', 'log'] as const) {
      const vp = getFullViewport(mode);
      for (const ya of testPoints) {
        const x = yearsAgoToScreenX(ya, vp, width, mode);
        const recovered = screenXToYearsAgo(x, vp, width, mode);
        const relTolerance = Math.max(1e-6, ya * 1e-6);
        expect(Math.abs(recovered - ya)).toBeLessThan(relTolerance);
      }
    }
  });

  it('preserves focal window when converting between Linear and Log modes', () => {
    const aiLinear = viewportForRange(10, 0, 'linear', 0);
    const aiLog = convertViewportMode(aiLinear, 'linear', 'log');
    const backToLinear = convertViewportMode(aiLog, 'log', 'linear');

    expect(backToLinear.left).toBeCloseTo(10, 4);
    expect(backToLinear.right).toBeCloseTo(0, 4);
  });

  it('spot-checks canonical historical & scientific milestone dates', () => {
    const byId = new Map(MILESTONES.map((m) => [m.id, m]));
    const checks: [string, number, number][] = [
      ['big-bang', 13.8e9, 0],
      ['earth-forms', 4.54e9, 0],
      ['cambrian-explosion', 538e6, 0],
      ['dinosaur-extinction', 66e6, 0],
      ['homo-sapiens', 300_000, 0],
      ['printing-press', PRESENT_YEAR - 1440, 0.01],
      ['scientific-revolution', PRESENT_YEAR - 1687, 0.01],
      ['vaccines', PRESENT_YEAR - 1796, 0.01],
      ['evolution-theory', PRESENT_YEAR - 1859, 0.01],
      ['powered-flight', PRESENT_YEAR - 1903.96, 0.01],
      ['penicillin', PRESENT_YEAR - 1928, 0.01],
      ['transistor', PRESENT_YEAR - 1947.96, 0.01],
      ['dna-structure', PRESENT_YEAR - 1953.3, 0.01],
      ['moon-landing', PRESENT_YEAR - 1969.55, 0.01],
      ['arpanet', PRESENT_YEAR - 1969.82, 0.01],
      ['world-wide-web', PRESENT_YEAR - 1989.2, 0.01],
      ['human-genome', PRESENT_YEAR - 2003.28, 0.01],
      ['iphone', PRESENT_YEAR - 2007.49, 0.01],
      ['crispr', PRESENT_YEAR - 2012.48, 0.01],
      ['alexnet', PRESENT_YEAR - 2012.75, 0.01],
      ['alphago', PRESENT_YEAR - 2016.2, 0.01],
      ['transformer', PRESENT_YEAR - 2017.45, 0.01],
      ['gpt-3', PRESENT_YEAR - 2020.41, 0.01],
      ['alphafold-2', PRESENT_YEAR - 2020.91, 0.01],
      ['chatgpt', PRESENT_YEAR - 2022.91, 0.01],
      ['gpt-4', PRESENT_YEAR - 2023.2, 0.01],
      ['reasoning-models', PRESENT_YEAR - 2024.7, 0.01],
      ['open-reasoning', PRESENT_YEAR - 2025.06, 0.01],
      ['today-ai-era', 0, 0],
    ];

    for (const [id, expected, tol] of checks) {
      const m = byId.get(id);
      expect(m, `Missing milestone: ${id}`).toBeDefined();
      expect(Math.abs(m!.yearsAgo - expected)).toBeLessThanOrEqual(tol);
    }
  });
});

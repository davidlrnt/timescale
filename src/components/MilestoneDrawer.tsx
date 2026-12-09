import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Brain,
  Cpu,
  Crosshair,
  Dna,
  Flame,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  getTimeSincePrevious,
  MILESTONES,
  type Milestone,
  type MilestoneCategory,
} from '../data/milestones';
import { formatDuration } from '../engine/timelineMath';
import { THEMES, type ThemeMode } from '../theme';

interface MilestoneDrawerProps {
  theme: ThemeMode;
  milestone: Milestone | null;
  onClose: () => void;
  onSelectMilestone: (m: Milestone) => void;
  onZoomToMilestone: (m: Milestone) => void;
}

function CategoryIcon({ category }: { category: MilestoneCategory }) {
  const cls = 'h-3 w-3';
  switch (category) {
    case 'cosmic':
      return <Atom className={cls} aria-hidden="true" />;
    case 'biological':
      return <Dna className={cls} aria-hidden="true" />;
    case 'human':
      return <Flame className={cls} aria-hidden="true" />;
    case 'technological':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'ai':
      return <Brain className={cls} aria-hidden="true" />;
  }
}

export function MilestoneDrawer({
  theme,
  milestone,
  onClose,
  onSelectMilestone,
  onZoomToMilestone,
}: MilestoneDrawerProps) {
  useEffect(() => {
    if (!milestone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [milestone, onClose]);

  if (!milestone) return null;

  const palette = THEMES[theme];
  const isLight = theme === 'light';
  const meta = CATEGORY_META[milestone.category];
  const catColor = palette.categoryColors[milestone.category].color;
  const { previous, gapYears } = getTimeSincePrevious(milestone);
  const idx = MILESTONES.findIndex((m) => m.id === milestone.id);
  const nextMilestone =
    idx >= 0 && idx < MILESTONES.length - 1 ? MILESTONES[idx + 1] : null;

  return (
    <aside
      aria-label={`Milestone details: ${milestone.title}`}
      className="pointer-events-auto absolute top-0 right-0 bottom-0 z-30 flex w-[min(390px,100vw)] flex-col border-l backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: isLight
          ? 'rgba(250, 246, 238, 0.96)'
          : 'rgba(8, 8, 11, 0.96)',
        borderColor: palette.borderStrong,
      }}
    >
      <div
        className="h-[2px] w-full shrink-0"
        style={{ backgroundColor: catColor }}
      />

      <div className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
        {/* Top row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="font-mono-num inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase"
              style={{ color: catColor }}
            >
              <CategoryIcon category={milestone.category} />
              <span>{meta.label}</span>
            </span>
            <span
              className="h-3 w-px"
              style={{ backgroundColor: palette.borderStrong }}
              aria-hidden="true"
            />
            <span
              className="font-mono-num text-[10px] tracking-wider uppercase"
              style={{ color: palette.inkMuted }}
            >
              Tier {milestone.tier}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close milestone details"
            className="flex h-7 w-7 cursor-pointer items-center justify-center transition-opacity hover:opacity-100"
            style={{ color: palette.inkMuted }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Date & Title */}
        <div className="mt-6">
          <div
            className="font-mono-num text-[11px] tracking-wider"
            style={{ color: palette.inkMuted }}
          >
            {milestone.dateLabel}
            {milestone.yearsAgo > 0 && (
              <span style={{ color: palette.inkFaint }}>
                {' '}
                / {formatDuration(milestone.yearsAgo)} ago
              </span>
            )}
          </div>
          <h2
            className="font-display mt-2 text-2xl font-medium tracking-tight"
            style={{ color: palette.ink }}
          >
            {milestone.title}
          </h2>
          <p
            className="mt-3 text-sm leading-relaxed"
            style={{ color: palette.inkSecondary }}
          >
            {milestone.summary}
          </p>
        </div>

        <hr className="my-6" style={{ borderColor: palette.border }} />

        {/* Time Since Previous Leap */}
        <div>
          <div
            className="font-mono-num text-[10px] tracking-[0.14em] uppercase"
            style={{ color: palette.inkMuted }}
          >
            Time Since Previous Leap
          </div>
          {previous && gapYears !== null ? (
            <div className="mt-2">
              <div
                className="font-mono-num text-xl font-medium"
                style={{ color: catColor }}
              >
                {formatDuration(gapYears)}
              </div>
              <div
                className="mt-1 text-xs"
                style={{ color: palette.inkMuted }}
              >
                after{' '}
                <button
                  type="button"
                  onClick={() => onSelectMilestone(previous)}
                  className="cursor-pointer underline underline-offset-4 transition-opacity hover:opacity-75"
                  style={{ color: palette.ink }}
                >
                  {previous.title}
                </button>{' '}
                <span
                  className="font-mono-num"
                  style={{ color: palette.inkFaint }}
                >
                  ({previous.dateLabel})
                </span>
              </div>
            </div>
          ) : (
            <div
              className="font-mono-num mt-2 text-sm"
              style={{ color: catColor }}
            >
              Origin of Time (t = 0)
            </div>
          )}
        </div>

        <hr className="my-6" style={{ borderColor: palette.border }} />

        {/* Paradigm Shift */}
        <div>
          <h3
            className="font-mono-num text-[10px] tracking-[0.14em] uppercase"
            style={{ color: palette.inkMuted }}
          >
            Why It Was a Paradigm Shift
          </h3>
          <p
            className="mt-2.5 text-sm leading-relaxed"
            style={{ color: palette.inkSecondary }}
          >
            {milestone.paradigmShift}
          </p>
        </div>

        {/* Focus Action */}
        <div className="mt-7">
          <button
            type="button"
            onClick={() => onZoomToMilestone(milestone)}
            className={`font-mono-num flex w-full cursor-pointer items-center justify-center gap-2 border px-3 py-2.5 text-[11px] tracking-[0.1em] uppercase transition-colors ${
              isLight
                ? 'border-[#181613]/30 text-[#181613] hover:border-[#181613] hover:bg-[#181613] hover:text-[#f4efe6]'
                : 'border-white/[0.18] text-[#f2f0eb] hover:border-[#f2f0eb] hover:bg-[#f2f0eb] hover:text-[#060608]'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Focus & Zoom to Epoch</span>
          </button>
        </div>
      </div>

      {/* Footer Prev / Next */}
      <div
        className="flex items-center justify-between border-t px-6 py-3.5"
        style={{ borderColor: palette.border }}
      >
        <button
          type="button"
          disabled={!previous}
          onClick={() => previous && onSelectMilestone(previous)}
          className="font-mono-num flex cursor-pointer items-center gap-1.5 text-[11px] tracking-wider uppercase transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-30"
          style={{ color: palette.inkSecondary }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Earlier</span>
        </button>

        <span
          className="font-mono-num text-[10px]"
          style={{ color: palette.inkFaint }}
        >
          {String(idx + 1).padStart(2, '0')} / {MILESTONES.length}
        </span>

        <button
          type="button"
          disabled={!nextMilestone}
          onClick={() => nextMilestone && onSelectMilestone(nextMilestone)}
          className="font-mono-num flex cursor-pointer items-center gap-1.5 text-[11px] tracking-wider uppercase transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-30"
          style={{ color: palette.inkSecondary }}
        >
          <span>Later</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

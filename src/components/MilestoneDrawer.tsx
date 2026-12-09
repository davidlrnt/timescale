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

interface MilestoneDrawerProps {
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

  const meta = CATEGORY_META[milestone.category];
  const { previous, gapYears } = getTimeSincePrevious(milestone);
  const idx = MILESTONES.findIndex((m) => m.id === milestone.id);
  const nextMilestone =
    idx >= 0 && idx < MILESTONES.length - 1 ? MILESTONES[idx + 1] : null;

  return (
    <aside
      aria-label={`Milestone details: ${milestone.title}`}
      className="pointer-events-auto absolute top-0 right-0 bottom-0 z-30 flex w-[min(390px,100vw)] flex-col border-l border-white/[0.1] bg-[#08080b]/96 backdrop-blur-md"
    >
      {/* Hairline category accent rule */}
      <div
        className="h-[2px] w-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />

      <div className="flex flex-1 flex-col overflow-y-auto px-6 py-5">
        {/* Top row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="font-mono-num inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase"
              style={{ color: meta.color }}
            >
              <CategoryIcon category={milestone.category} />
              <span>{meta.label}</span>
            </span>
            <span className="h-3 w-px bg-white/[0.12]" aria-hidden="true" />
            <span className="font-mono-num text-[10px] tracking-wider text-[#7c7b77] uppercase">
              Tier {milestone.tier}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close milestone details"
            className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#878580] transition-colors hover:text-[#f2f0eb]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Date & Title */}
        <div className="mt-6">
          <div className="font-mono-num text-[11px] tracking-wider text-[#8c8a84]">
            {milestone.dateLabel}
            {milestone.yearsAgo > 0 && (
              <span className="text-[#666560]">
                {' '}
                / {formatDuration(milestone.yearsAgo)} ago
              </span>
            )}
          </div>
          <h2 className="font-display mt-2 text-2xl font-medium tracking-tight text-[#f2f0eb]">
            {milestone.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#b8b5ae]">
            {milestone.summary}
          </p>
        </div>

        {/* Hairline Divider */}
        <hr className="my-6 border-white/[0.08]" />

        {/* Time Since Previous Leap */}
        <div>
          <div className="font-mono-num text-[10px] tracking-[0.14em] text-[#7c7b77] uppercase">
            Time Since Previous Leap
          </div>
          {previous && gapYears !== null ? (
            <div className="mt-2">
              <div
                className="font-mono-num text-xl font-medium"
                style={{ color: meta.color }}
              >
                {formatDuration(gapYears)}
              </div>
              <div className="mt-1 text-xs text-[#8c8a84]">
                after{' '}
                <button
                  type="button"
                  onClick={() => onSelectMilestone(previous)}
                  className="cursor-pointer text-[#f2f0eb] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#ff7847]"
                >
                  {previous.title}
                </button>{' '}
                <span className="font-mono-num text-[#666560]">
                  ({previous.dateLabel})
                </span>
              </div>
            </div>
          ) : (
            <div className="font-mono-num mt-2 text-sm text-[#9aa8c2]">
              Origin of Time (t = 0)
            </div>
          )}
        </div>

        <hr className="my-6 border-white/[0.08]" />

        {/* Paradigm Shift */}
        <div>
          <h3 className="font-mono-num text-[10px] tracking-[0.14em] text-[#7c7b77] uppercase">
            Why It Was a Paradigm Shift
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#d6d3cc]">
            {milestone.paradigmShift}
          </p>
        </div>

        {/* Focus Action */}
        <div className="mt-7">
          <button
            type="button"
            onClick={() => onZoomToMilestone(milestone)}
            className="font-mono-num flex w-full cursor-pointer items-center justify-center gap-2 border border-white/[0.18] px-3 py-2.5 text-[11px] tracking-[0.1em] text-[#f2f0eb] uppercase transition-colors hover:border-[#f2f0eb] hover:bg-[#f2f0eb] hover:text-[#060608]"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Focus & Zoom to Epoch</span>
          </button>
        </div>
      </div>

      {/* Footer Prev / Next */}
      <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5">
        <button
          type="button"
          disabled={!previous}
          onClick={() => previous && onSelectMilestone(previous)}
          className="font-mono-num flex cursor-pointer items-center gap-1.5 text-[11px] tracking-wider text-[#b5b3ad] uppercase transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Earlier</span>
        </button>

        <span className="font-mono-num text-[10px] text-[#666560]">
          {String(idx + 1).padStart(2, '0')} / {MILESTONES.length}
        </span>

        <button
          type="button"
          disabled={!nextMilestone}
          onClick={() => nextMilestone && onSelectMilestone(nextMilestone)}
          className="font-mono-num flex cursor-pointer items-center gap-1.5 text-[11px] tracking-wider text-[#b5b3ad] uppercase transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <span>Later</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

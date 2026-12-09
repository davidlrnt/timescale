import { useEffect, useRef } from 'react';
import { THEMES, type ThemeMode } from '../theme';

interface IntroDialogProps {
  theme: ThemeMode;
  open: boolean;
  onClose: () => void;
}

export function IntroDialog({ theme, open, onClose }: IntroDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const palette = THEMES[theme];
  const isLight = theme === 'light';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="intro-dialog-title"
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(480px,calc(100vw-32px))] border p-0 shadow-2xl"
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.borderStrong,
        color: palette.ink,
      }}
    >
      <div
        className="h-[2px] w-full"
        style={{ backgroundColor: palette.aiAccent }}
      />
      <div className="p-7">
        <div
          className="font-mono-num text-[10px] tracking-[0.16em] uppercase"
          style={{ color: palette.aiAccent }}
        >
          13.8 Billion Years — Today
        </div>

        <h1
          id="intro-dialog-title"
          className="font-display mt-3 text-2xl font-medium tracking-tight"
          style={{ color: palette.ink }}
        >
          How Fast Is Time Accelerating?
        </h1>

        <p
          className="mt-3 text-sm leading-relaxed"
          style={{ color: palette.inkSecondary }}
        >
          Most of the universe’s history is vast, quiet space. Nearly all of human
          civilization—and the sudden explosion of AI—sits in a microscopic sliver
          at the far right edge. Zoom in on the right to feel billions of years
          collapse into centuries, decades, and months.
        </p>

        <dl
          className="mt-6 space-y-2.5 border-y py-4 text-xs"
          style={{ borderColor: palette.border }}
        >
          <div className="flex items-baseline justify-between gap-4">
            <dt
              className="font-mono-num text-[10px] tracking-wider uppercase"
              style={{ color: palette.inkMuted }}
            >
              Scroll / Pinch
            </dt>
            <dd className="text-right" style={{ color: palette.inkSecondary }}>
              Zoom in anywhere on the timeline
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt
              className="font-mono-num text-[10px] tracking-wider uppercase"
              style={{ color: palette.inkMuted }}
            >
              Click & Drag
            </dt>
            <dd className="text-right" style={{ color: palette.inkSecondary }}>
              Move through time or jump via the top eras
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt
              className="font-mono-num text-[10px] tracking-wider uppercase"
              style={{ color: palette.inkMuted }}
            >
              Click Any Event
            </dt>
            <dd className="text-right" style={{ color: palette.inkSecondary }}>
              See why it mattered & the gap since the last leap
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt
              className="font-mono-num text-[10px] tracking-wider uppercase"
              style={{ color: palette.inkMuted }}
            >
              Bottom Ruler
            </dt>
            <dd className="text-right" style={{ color: palette.inkSecondary }}>
              Always shows the full 13.8-billion-year universe
            </dd>
          </div>
        </dl>

        <form method="dialog" className="mt-6 flex items-center justify-end">
          <button
            type="submit"
            autoFocus
            className={`font-mono-num cursor-pointer px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors ${
              isLight
                ? 'bg-[#181613] text-[#f4efe6] hover:bg-[#d9380b] hover:text-white'
                : 'bg-[#f2f0eb] text-[#060608] hover:bg-[#ff5a26] hover:text-white'
            }`}
          >
            Enter Timeline
          </button>
        </form>
      </div>
    </dialog>
  );
}

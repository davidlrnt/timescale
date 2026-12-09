import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MILESTONES, type Milestone } from '../data/milestones';
import {
  clampViewport,
  formatAxisTick,
  generateTicks,
  getMaxVisibleTier,
  screenXToYearsAgo,
  UNIVERSE_AGE,
  yearsAgoToScreenX,
  zoomViewportAt,
  type ScaleMode,
  type Viewport,
} from '../engine/timelineMath';
import { THEMES, type ThemeMode } from '../theme';

interface TimelineCanvasProps {
  theme: ThemeMode;
  viewport: Viewport;
  scaleMode: ScaleMode;
  selectedMilestoneId: string | null;
  onViewportChange: (next: Viewport) => void;
  onSelectMilestone: (milestone: Milestone) => void;
  onSmoothZoomAt: (zoomFactor: number, anchorRatio: number) => void;
}

interface HitTarget {
  milestone: Milestone;
  dotX: number;
  dotY: number;
  boxX?: number;
  boxY?: number;
  boxW?: number;
  boxH?: number;
}

interface PlacedInterval {
  minX: number;
  maxX: number;
}

interface TexturePoint {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
}

/** Deterministic micro-texture points (starlight in dark mode, archival paper fibers in light mode) */
function createTextureField(count: number): TexturePoint[] {
  const pts: TexturePoint[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    pts.push({
      nx: rand(),
      ny: rand(),
      r: rand() > 0.85 ? 1.1 : 0.65,
      alpha: 0.035 + rand() * 0.12,
    });
  }
  return pts;
}

export function TimelineCanvas({
  theme,
  viewport,
  scaleMode,
  selectedMilestoneId,
  onViewportChange,
  onSelectMilestone,
  onSmoothZoomAt,
}: TimelineCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTargetsRef = useRef<HitTarget[]>([]);
  const [size, setSize] = useState({ width: 1200, height: 640 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cursorX, setCursorX] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const texturePoints = useMemo(() => createTextureField(120), []);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    moved: boolean;
    startViewport: Viewport;
  }>({
    active: false,
    startX: 0,
    moved: false,
    startViewport: viewport,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setSize({ width, height });
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Wheel / trackpad pinch zoom centered on cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;

      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15) {
        const span = viewport.left - viewport.right;
        const deltaCoord = (e.deltaX / rect.width) * span;
        onViewportChange(
          clampViewport(
            {
              left: viewport.left - deltaCoord,
              right: viewport.right - deltaCoord,
            },
            scaleMode,
          ),
        );
        return;
      }

      const anchorRatio = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      const intensity = e.ctrlKey ? 0.0085 : 0.0018;
      const clampedDelta = Math.max(-240, Math.min(240, e.deltaY));
      const zoomFactor = Math.exp(clampedDelta * intensity);
      onViewportChange(
        zoomViewportAt(viewport, zoomFactor, anchorRatio, scaleMode),
      );
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [viewport, scaleMode, onViewportChange]);

  // Main Canvas Render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = THEMES[theme];
    const isLight = theme === 'light';
    const { width, height } = size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (
      canvas.width !== Math.round(width * dpr) ||
      canvas.height !== Math.round(height * dpr)
    ) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const axisY = Math.round(height * 0.54);

    // 1. Background Surface (Obsidian or Warm Archival Paper)
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle procedural grain (starlight dust on obsidian, cotton paper fibers on paper)
    for (const pt of texturePoints) {
      ctx.fillStyle = isLight
        ? `rgba(82, 68, 50, ${pt.alpha * 0.6})`
        : `rgba(242, 240, 235, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.nx * width, pt.ny * height, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. AI Era Vermilion Shaft (2012 - Today)
    const aiStartX = yearsAgoToScreenX(14.5, viewport, width, scaleMode);
    const todayX = yearsAgoToScreenX(0, viewport, width, scaleMode);
    if (todayX > -40 && aiStartX < width + 40) {
      const zoneLeft = Math.max(0, Math.min(aiStartX, todayX));
      const zoneRight = Math.min(width, Math.max(todayX, zoneLeft + 3));
      const zoneW = Math.max(3, zoneRight - zoneLeft);

      const aiGlow = ctx.createLinearGradient(zoneLeft, 0, zoneRight, 0);
      aiGlow.addColorStop(0, 'rgba(217, 56, 11, 0)');
      aiGlow.addColorStop(0.7, palette.aiZoneMid);
      aiGlow.addColorStop(1, palette.aiZoneEnd);
      ctx.fillStyle = aiGlow;
      ctx.fillRect(zoneLeft, 0, zoneW, height);

      if (zoneW < 18 && todayX >= 0 && todayX <= width) {
        const beam = ctx.createLinearGradient(todayX - 28, 0, todayX + 28, 0);
        beam.addColorStop(0, 'rgba(217, 56, 11, 0)');
        beam.addColorStop(0.5, palette.aiBeamMid);
        beam.addColorStop(1, 'rgba(217, 56, 11, 0)');
        ctx.fillStyle = beam;
        ctx.fillRect(todayX - 28, 0, 56, height);
      }
    }

    // 3. Architectural Gridlines & Bottom Monospace Ticks
    const ticks = generateTicks(viewport, scaleMode, width);
    ctx.font = '400 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let lastTickLabelRight = -Infinity;
    const tickCoords = ticks
      .map((ya) => ({
        ya,
        x: yearsAgoToScreenX(ya, viewport, width, scaleMode),
      }))
      .filter((t) => t.x >= -10 && t.x <= width + 10)
      .sort((a, b) => a.x - b.x);

    for (const tick of tickCoords) {
      ctx.strokeStyle = palette.gridLine;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(tick.x, 0);
      ctx.lineTo(tick.x, height - 26);
      ctx.stroke();

      ctx.strokeStyle = palette.reticleTick;
      ctx.beginPath();
      ctx.moveTo(tick.x, axisY - 4);
      ctx.lineTo(tick.x, axisY + 4);
      ctx.stroke();

      const label = formatAxisTick(tick.ya);
      const labelW = ctx.measureText(label).width;
      const leftEdge = tick.x - labelW / 2;
      if (
        leftEdge > lastTickLabelRight + 20 &&
        tick.x > 32 &&
        tick.x < width - 32
      ) {
        ctx.fillStyle = palette.inkMuted;
        ctx.fillText(label, tick.x, height - 13);
        lastTickLabelRight = tick.x + labelW / 2;
      }
    }

    // 4. Vertical Light / Ink Filaments for ALL in-view milestones
    const maxTier = getMaxVisibleTier(viewport, scaleMode);
    const inViewCandidates: { milestone: Milestone; x: number }[] = [];

    for (const m of MILESTONES) {
      const x = yearsAgoToScreenX(m.yearsAgo, viewport, width, scaleMode);
      if (x < -120 || x > width + 120) continue;

      if (x >= 0 && x <= width) {
        const cat = palette.categoryColors[m.category];
        const isAi = m.category === 'ai';
        const rayH = isAi ? 44 : m.tier === 1 ? 34 : 20;
        const rayGrad = ctx.createLinearGradient(
          x,
          axisY - rayH,
          x,
          axisY + rayH,
        );
        rayGrad.addColorStop(0, 'rgba(0,0,0,0)');
        rayGrad.addColorStop(
          0.5,
          isAi ? palette.filamentAi : palette.filamentDefault,
        );
        rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = isAi ? 1 : 0.75;
        ctx.beginPath();
        ctx.moveTo(x, axisY - rayH);
        ctx.lineTo(x, axisY + rayH);
        ctx.stroke();

        ctx.fillStyle = cat.color;
        ctx.globalAlpha = isAi ? 0.85 : 0.55;
        ctx.beginPath();
        ctx.arc(x, axisY, isAi ? 1.8 : 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      const isImportant =
        m.tier <= maxTier ||
        m.id === selectedMilestoneId ||
        m.id === hoveredId;

      if (isImportant) {
        inViewCandidates.push({ milestone: m, x });
      }
    }

    // 5. Hairline Horizontal Timeline Spine
    const bigBangX = yearsAgoToScreenX(UNIVERSE_AGE, viewport, width, scaleMode);
    const spineStart = Math.max(0, Math.min(width, bigBangX));
    const spineEnd = Math.max(0, Math.min(width, todayX));

    if (spineEnd > spineStart) {
      ctx.strokeStyle = palette.spine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(spineStart, axisY);
      ctx.lineTo(spineEnd, axisY);
      ctx.stroke();

      const aiSegStart = Math.max(spineStart, Math.min(spineEnd, aiStartX));
      if (spineEnd > aiSegStart) {
        ctx.strokeStyle = palette.aiAccent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(aiSegStart, axisY);
        ctx.lineTo(spineEnd, axisY);
        ctx.stroke();
      }
    }

    // 6. Deterministic Bare Editorial Typography Placement
    inViewCandidates.sort((a, b) => {
      if (a.milestone.tier !== b.milestone.tier) {
        return a.milestone.tier - b.milestone.tier;
      }
      return a.milestone.yearsAgo - b.milestone.yearsAgo;
    });

    const laneSpacing = Math.max(
      48,
      Math.min(62, Math.floor((height - 150) / 6.6)),
    );
    const lanes = [
      { id: -1, y: axisY - laneSpacing },
      { id: 1, y: axisY + laneSpacing },
      { id: -2, y: axisY - laneSpacing * 2 },
      { id: 2, y: axisY + laneSpacing * 2 },
      { id: -3, y: axisY - laneSpacing * 3 },
      { id: 3, y: axisY + laneSpacing * 3 },
    ].filter((l) => l.y > 46 && l.y < height - 54);

    const occupied = new Map<number, PlacedInterval[]>();
    for (const l of lanes) occupied.set(l.id, []);

    const hudRight = width < 640 ? 280 : 390;
    const hudBottom = width < 640 ? 115 : 108;

    const placedLabels: {
      milestone: Milestone;
      x: number;
      laneY: number;
      boxX: number;
      boxY: number;
      boxW: number;
      boxH: number;
      labelText: string;
    }[] = [];

    const unlabelledDots: { milestone: Milestone; x: number }[] = [];
    const boxH = 34;

    for (const item of inViewCandidates) {
      const { milestone, x } = item;
      const labelText = milestone.shortTitle ?? milestone.title;

      ctx.font = '500 13px "Space Grotesk", "Inter", sans-serif';
      const titleW = ctx.measureText(labelText).width;
      ctx.font = '400 10px "IBM Plex Mono", ui-monospace, monospace';
      const dateW = ctx.measureText(milestone.dateLabel).width;
      const boxW = Math.max(titleW, dateW) + 18;

      let boxX = x + 8;
      if (boxX + boxW > width - 16) {
        boxX = x - boxW - 8;
      }
      if (boxX < 14) boxX = 14;

      const minX = boxX - 10;
      const maxX = boxX + boxW + 10;

      let chosenLane: { id: number; y: number } | null = null;
      for (const lane of lanes) {
        const boxY = lane.y - boxH / 2;
        if (boxX < hudRight && boxY < hudBottom) {
          continue;
        }
        const intervals = occupied.get(lane.id)!;
        const collides = intervals.some(
          (iv) => !(maxX <= iv.minX || minX >= iv.maxX),
        );
        if (!collides) {
          chosenLane = lane;
          intervals.push({ minX, maxX });
          break;
        }
      }

      if (chosenLane) {
        placedLabels.push({
          milestone,
          x,
          laneY: chosenLane.y,
          boxX,
          boxY: chosenLane.y - boxH / 2,
          boxW,
          boxH,
          labelText,
        });
      } else {
        unlabelledDots.push(item);
      }
    }

    const newHitTargets: HitTarget[] = [];

    for (const { milestone, x } of unlabelledDots) {
      if (x < -10 || x > width + 10) continue;
      const cat = palette.categoryColors[milestone.category];
      ctx.fillStyle = cat.color;
      ctx.beginPath();
      ctx.arc(x, axisY, 3, 0, Math.PI * 2);
      ctx.fill();
      newHitTargets.push({ milestone, dotX: x, dotY: axisY });
    }

    placedLabels.sort((a, b) => {
      const aTop =
        a.milestone.id === selectedMilestoneId
          ? 2
          : a.milestone.id === hoveredId
            ? 1
            : 0;
      const bTop =
        b.milestone.id === selectedMilestoneId
          ? 2
          : b.milestone.id === hoveredId
            ? 1
            : 0;
      return aTop - bTop;
    });

    for (const p of placedLabels) {
      const { milestone, x, laneY, boxX, boxY, boxW, boxH: h, labelText } = p;
      const cat = palette.categoryColors[milestone.category];
      const isSelected = milestone.id === selectedMilestoneId;
      const isHovered = milestone.id === hoveredId;
      const isAi = milestone.category === 'ai';
      const isAbove = laneY < axisY;
      const textOnRight = boxX >= x;

      // Architectural leader hairline
      const leaderEndY = isAbove ? boxY + 6 : boxY + h - 6;
      ctx.strokeStyle =
        isSelected || isHovered
          ? cat.color
          : isAi
            ? palette.leaderAi
            : palette.leaderDefault;
      ctx.lineWidth = isSelected || isHovered ? 1.25 : 0.75;
      ctx.beginPath();
      ctx.moveTo(x, axisY);
      ctx.lineTo(x, leaderEndY);
      ctx.stroke();

      // Axis node pinpoint
      if (isSelected || isHovered || isAi || milestone.tier === 1) {
        ctx.fillStyle = cat.glow;
        ctx.beginPath();
        ctx.arc(
          x,
          axisY,
          isSelected ? 8.5 : isHovered ? 7 : isAi ? 6 : 4.5,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.fillStyle =
        isSelected || isHovered
          ? isLight
            ? '#181613'
            : '#ffffff'
          : cat.color;
      ctx.beginPath();
      ctx.arc(
        x,
        axisY,
        isSelected ? 3.8 : isHovered ? 3.4 : 2.6,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Bare Floating Typography
      const textX = textOnRight ? boxX + 2 : boxX + boxW - 2;
      ctx.textAlign = textOnRight ? 'left' : 'right';
      ctx.textBaseline = 'top';

      if (isSelected || isHovered) {
        ctx.fillStyle = palette.scrim;
        ctx.fillRect(boxX - 4, boxY - 2, boxW + 8, h + 4);
      }

      // Vertical mineral ink tick beside label
      ctx.fillStyle = cat.color;
      ctx.fillRect(x - 0.75, boxY + 4, 1.5, h - 8);

      // Milestone Title
      ctx.font = `${isSelected || isHovered ? '600' : '500'} 13px "Space Grotesk", "Inter", sans-serif`;
      ctx.fillStyle =
        isSelected || isHovered
          ? isLight
            ? '#0c0b09'
            : '#ffffff'
          : palette.ink;
      ctx.fillText(labelText, textX, boxY + 2);

      if (isSelected || isHovered) {
        const tw = ctx.measureText(labelText).width;
        ctx.strokeStyle = cat.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(textOnRight ? textX : textX - tw, boxY + 18);
        ctx.lineTo(textOnRight ? textX + tw : textX, boxY + 18);
        ctx.stroke();
      }

      // Monospace Date Sublabel
      ctx.font = '400 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = isAi ? palette.aiAccent : palette.inkMuted;
      ctx.fillText(milestone.dateLabel, textX, boxY + 20);

      newHitTargets.push({
        milestone,
        dotX: x,
        dotY: axisY,
        boxX: boxX - 4,
        boxY: boxY - 2,
        boxW: boxW + 8,
        boxH: h + 4,
      });
    }

    hitTargetsRef.current = newHitTargets;

    // 7. Minimal Cursor Reticle & Date Readout
    if (cursorX !== null && cursorX >= 0 && cursorX <= width && !isDragging) {
      const cursorYA = screenXToYearsAgo(cursorX, viewport, width, scaleMode);
      ctx.save();
      ctx.strokeStyle = palette.reticleTick;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(cursorX, 0);
      ctx.lineTo(cursorX, height - 24);
      ctx.stroke();

      if (cursorYA >= 0 && cursorYA <= UNIVERSE_AGE) {
        const readout = formatAxisTick(cursorYA);
        ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
        const tw = ctx.measureText(readout).width + 12;
        const rx = Math.max(6, Math.min(width - tw - 6, cursorX - tw / 2));
        const ry = height - 22;
        ctx.fillStyle = palette.surface;
        ctx.fillRect(rx, ry, tw, 17);
        ctx.strokeStyle = palette.borderStrong;
        ctx.lineWidth = 0.75;
        ctx.strokeRect(rx, ry, tw, 17);
        ctx.fillStyle = palette.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(readout, rx + tw / 2, ry + 9);
      }
      ctx.restore();
    }
  }, [
    theme,
    size,
    viewport,
    scaleMode,
    selectedMilestoneId,
    hoveredId,
    cursorX,
    isDragging,
    texturePoints,
  ]);

  const hitTest = useCallback((x: number, y: number): Milestone | null => {
    const targets = hitTargetsRef.current;
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (
        t.boxX !== undefined &&
        t.boxY !== undefined &&
        t.boxW !== undefined &&
        t.boxH !== undefined
      ) {
        if (
          x >= t.boxX &&
          x <= t.boxX + t.boxW &&
          y >= t.boxY &&
          y <= t.boxY + t.boxH
        ) {
          return t.milestone;
        }
      }
    }
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      const dx = x - t.dotX;
      const dy = y - t.dotY;
      if (dx * dx + dy * dy <= 100) {
        return t.milestone;
      }
    }
    return null;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      moved: false,
      startViewport: viewport,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCursorX(x);

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 4) {
        dragRef.current.moved = true;
        setIsDragging(true);
      }
      if (dragRef.current.moved && rect.width > 0) {
        const sv = dragRef.current.startViewport;
        const span = sv.left - sv.right;
        const deltaCoord = (dx / rect.width) * span;
        onViewportChange(
          clampViewport(
            { left: sv.left + deltaCoord, right: sv.right + deltaCoord },
            scaleMode,
          ),
        );
      }
      return;
    }

    const hit = hitTest(x, y);
    setHoveredId(hit ? hit.id : null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!wasMoved) {
      const rect = e.currentTarget.getBoundingClientRect();
      const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        onSelectMilestone(hit);
      }
    }
  };

  const handlePointerLeave = () => {
    setCursorX(null);
    setHoveredId(null);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (hitTest(x, y)) return;
    const anchorRatio = Math.max(0, Math.min(1, x / rect.width));
    onSmoothZoomAt(0.32, anchorRatio);
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onDoubleClick={handleDoubleClick}
        aria-label="Interactive Exponential Evolution Timeline canvas"
        className={`block h-full w-full touch-none select-none ${
          isDragging
            ? 'cursor-grabbing'
            : hoveredId
              ? 'cursor-pointer'
              : 'cursor-grab'
        }`}
      />
    </div>
  );
}

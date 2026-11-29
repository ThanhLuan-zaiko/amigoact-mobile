// Pure geometry for the canvas charts. No DOM, so it runs in unit tests.

export type Box = { x: number; y: number; width: number; height: number };
export type Padding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};
export type Scale = { min: number; max: number; step: number; ticks: number[] };
export type StackPoint = { awarded: number; adjusted: number };
export type Column = { center: number; awarded: Box; adjusted: Box };
export type DonutSlice = {
  index: number;
  value: number;
  fraction: number;
  percent: number;
  startAngle: number;
  endAngle: number;
};
export type StackedSegment = {
  index: number;
  value: number;
  fraction: number;
  percent: number;
  x: number;
  width: number;
};
export type LinePoint = { x: number; y: number; value: number };

// Gap between stacked segments, so each one reads as its own mark.
export const SEGMENT_GAP = 2;
const MAX_COLUMN_WIDTH = 28;
const COLUMN_SHARE = 0.6;

// The step of an axis: 1, 2, or 5 times a power of ten.
export function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

// An axis that always holds zero and ends on whole steps. Pass integer = true
// for whole-number counts so small totals never split into 0.5 ticks.
export function niceScale(
  low: number,
  high: number,
  tickCount = 4,
  integer = false,
): Scale {
  const min = Math.min(0, low);
  const max = Math.max(0, high);
  const rawStep = niceStep((max - min || 1) / tickCount);
  const step = integer ? Math.max(1, Math.ceil(rawStep)) : rawStep;
  const start = Math.floor(min / step) * step;
  const end = Math.max(Math.ceil(max / step) * step, start + step);
  const ticks: number[] = [];
  for (let value = start; value <= end + step / 2; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  return { min: start, max: end, step, ticks };
}

// The lowest and highest point a stacked column reaches.
export function stackExtent(points: StackPoint[]): [number, number] {
  let low = 0;
  let high = 0;
  for (const { awarded, adjusted } of points) {
    high = Math.max(high, awarded + Math.max(adjusted, 0));
    low = Math.min(low, Math.min(adjusted, 0));
  }
  return [low, high];
}

export function plotBox(width: number, height: number, padding: Padding): Box {
  return {
    x: padding.left,
    y: padding.top,
    width: Math.max(width - padding.left - padding.right, 0),
    height: Math.max(height - padding.top - padding.bottom, 0),
  };
}

export function yOf(value: number, scale: Scale, plot: Box): number {
  const span = scale.max - scale.min || 1;
  return plot.y + ((scale.max - value) / span) * plot.height;
}

// A box between two values on the axis; empty when both are the same.
function span(
  x: number,
  width: number,
  from: number,
  to: number,
  scale: Scale,
  plot: Box,
): Box {
  const top = yOf(Math.max(from, to), scale, plot);
  const bottom = yOf(Math.min(from, to), scale, plot);
  return { x, y: top, width, height: bottom - top };
}

// Awarded hours rise from zero. A positive adjustment sits on top of them, after a
// small gap; a negative one hangs below zero.
export function columnLayout(
  points: StackPoint[],
  scale: Scale,
  plot: Box,
): Column[] {
  const slot = points.length > 0 ? plot.width / points.length : 0;
  const width = Math.min(slot * COLUMN_SHARE, MAX_COLUMN_WIDTH);
  return points.map(({ awarded, adjusted }, index) => {
    const x = plot.x + index * slot + (slot - width) / 2;
    const awardedBox = span(x, width, 0, Math.max(awarded, 0), scale, plot);
    let adjustedBox: Box;
    if (adjusted > 0) {
      const base = span(x, width, 0, awarded + adjusted, scale, plot);
      const gap = awardedBox.height > 0 ? SEGMENT_GAP : 0;
      adjustedBox = {
        ...base,
        height: Math.max(awardedBox.y - base.y - gap, 0),
      };
    } else {
      adjustedBox = span(x, width, adjusted, 0, scale, plot);
    }
    return {
      center: x + width / 2,
      awarded: awardedBox,
      adjusted: adjustedBox,
    };
  });
}

// Show every n-th label, so labels never overlap on a narrow screen.
export function labelStride(
  count: number,
  plotWidth: number,
  labelWidth: number,
): number {
  if (count === 0 || plotWidth <= 0) return 1;
  const fits = Math.max(Math.floor(plotWidth / labelWidth), 1);
  return Math.max(Math.ceil(count / fits), 1);
}

// The column under the pointer, or null outside the plot.
export function indexAt(x: number, count: number, plot: Box): number | null {
  if (count === 0 || x < plot.x || x > plot.x + plot.width) return null;
  const index = Math.floor(((x - plot.x) / plot.width) * count);
  return Math.min(Math.max(index, 0), count - 1);
}

// Length of a horizontal bar. Any value above zero stays visible.
export function barLength(
  value: number,
  max: number,
  available: number,
): number {
  if (!(value > 0) || !(max > 0) || available <= 0) return 0;
  return Math.max((value / max) * available, 4);
}

// The row of a vertical list under a pointer y coordinate, or null outside.
export function rowAt(
  y: number,
  count: number,
  rowHeight: number,
): number | null {
  if (count === 0 || rowHeight <= 0 || y < 0 || y >= count * rowHeight) {
    return null;
  }
  return Math.floor(y / rowHeight);
}

// Ring slices starting at 12 o'clock (-PI/2), clockwise. Non-positive values
// keep zero-length spans so callers can index slices by input position.
export function donutSlices(values: number[], gap = 0.03): DonutSlice[] {
  const clean = values.map((value) => (value > 0 ? value : 0));
  const total = clean.reduce((sum, value) => sum + value, 0);
  if (total <= 0) {
    return clean.map((value, index) => ({
      index,
      value,
      fraction: 0,
      percent: 0,
      startAngle: -Math.PI / 2,
      endAngle: -Math.PI / 2,
    }));
  }
  const positiveCount = clean.filter((value) => value > 0).length;
  const effectiveGap = positiveCount > 1 ? gap : 0;
  const fullCircle = Math.PI * 2;
  let cursor = -Math.PI / 2;
  return clean.map((value, index) => {
    const fraction = value / total;
    const sweep = fraction * fullCircle;
    const pad = value > 0 ? Math.min(effectiveGap / 2, sweep * 0.25) : 0;
    const startAngle = cursor + pad;
    const endAngle = cursor + sweep - pad;
    cursor += sweep;
    return {
      index,
      value,
      fraction,
      percent: Math.round(fraction * 100),
      startAngle,
      endAngle: Math.max(startAngle, endAngle),
    };
  });
}

// The donut slice under a point relative to the ring center, or null outside.
export function sliceAt(
  dx: number,
  dy: number,
  innerRadius: number,
  outerRadius: number,
  slices: DonutSlice[],
): number | null {
  const distance = Math.hypot(dx, dy);
  if (distance < innerRadius || distance > outerRadius) return null;
  let angle = Math.atan2(dy, dx);
  if (angle < -Math.PI / 2) angle += Math.PI * 2;
  for (const slice of slices) {
    if (
      slice.value > 0 &&
      angle >= slice.startAngle &&
      angle <= slice.endAngle
    ) {
      return slice.index;
    }
  }
  return null;
}

// Proportional horizontal segments filling `totalWidth`, with small gaps between positive parts.
export function stackedSegments(
  values: number[],
  totalWidth: number,
  gap = 3,
): StackedSegment[] {
  const clean = values.map((value) => (value > 0 ? value : 0));
  const total = clean.reduce((sum, value) => sum + value, 0);
  if (total <= 0 || totalWidth <= 0) {
    return clean.map((value, index) => ({
      index,
      value,
      fraction: 0,
      percent: 0,
      x: 0,
      width: 0,
    }));
  }
  const positiveCount = clean.filter((value) => value > 0).length;
  const usable = Math.max(totalWidth - Math.max(positiveCount - 1, 0) * gap, 0);
  let cursor = 0;
  let seenPositive = 0;
  return clean.map((value, index) => {
    const fraction = value / total;
    if (value <= 0) {
      return { index, value: 0, fraction: 0, percent: 0, x: cursor, width: 0 };
    }
    if (seenPositive > 0) cursor += gap;
    const width = Math.max(fraction * usable, 4);
    const x = cursor;
    cursor += width;
    seenPositive += 1;
    return {
      index,
      value,
      fraction,
      percent: Math.round(fraction * 100),
      x,
      width,
    };
  });
}

// The stacked segment under x, or null outside any segment.
export function segmentAt(
  x: number,
  segments: StackedSegment[],
): number | null {
  for (const segment of segments) {
    if (segment.width > 0 && x >= segment.x && x <= segment.x + segment.width) {
      return segment.index;
    }
  }
  return null;
}

// Coordinates of a line/area series spanning the plot width.
export function linePoints(
  values: number[],
  scale: Scale,
  plot: Box,
): LinePoint[] {
  if (values.length === 0) return [];
  if (values.length === 1) {
    return [
      {
        x: plot.x + plot.width / 2,
        y: yOf(values[0], scale, plot),
        value: values[0],
      },
    ];
  }
  const step = plot.width / (values.length - 1);
  return values.map((value, index) => ({
    x: plot.x + index * step,
    y: yOf(value, scale, plot),
    value,
  }));
}

// Nearest point index of a line series for pointer x, or null outside plot.
export function nearestIndex(
  x: number,
  count: number,
  plot: Box,
): number | null {
  if (count === 0 || x < plot.x || x > plot.x + plot.width) return null;
  if (count === 1) return 0;
  const ratio = (x - plot.x) / plot.width;
  return Math.min(Math.max(Math.round(ratio * (count - 1)), 0), count - 1);
}

// Angles of a 180-degree top semicircle gauge from 9 o'clock to 3 o'clock.
export function gaugeAngles(fraction: number): {
  start: number;
  end: number;
  fullEnd: number;
} {
  const clamped = Math.min(
    Math.max(Number.isFinite(fraction) ? fraction : 0, 0),
    1,
  );
  return {
    start: Math.PI,
    end: Math.PI + clamped * Math.PI,
    fullEnd: Math.PI * 2,
  };
}

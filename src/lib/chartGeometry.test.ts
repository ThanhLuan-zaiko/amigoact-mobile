import { describe, expect, test } from "bun:test";
import {
  barLength,
  columnLayout,
  donutSlices,
  gaugeAngles,
  indexAt,
  labelStride,
  linePoints,
  nearestIndex,
  niceScale,
  niceStep,
  plotBox,
  rowAt,
  SEGMENT_GAP,
  segmentAt,
  sliceAt,
  stackExtent,
  stackedSegments,
} from "./chartGeometry";

const PLOT = plotBox(240, 120, { top: 10, right: 0, bottom: 10, left: 40 });

describe("scales", () => {
  test("steps are 1, 2 or 5 times a power of ten", () => {
    expect(niceStep(0.3)).toBe(0.5);
    expect(niceStep(1.4)).toBe(2);
    expect(niceStep(7)).toBe(10);
    expect(niceStep(0)).toBe(1);
  });

  test("the axis holds zero and ends on whole steps", () => {
    expect(niceScale(0, 9)).toEqual({
      min: 0,
      max: 10,
      step: 5,
      ticks: [0, 5, 10],
    });
    expect(niceScale(-1.5, 4).min).toBe(-2);
  });

  test("an empty chart still has an axis", () => {
    const scale = niceScale(0, 0);
    expect(scale.max).toBeGreaterThan(scale.min);
  });

  test("integer scales never emit fractional ticks for small counts", () => {
    expect(niceScale(0, 0, 4, true).ticks).toEqual([0, 1]);
    expect(niceScale(0, 1, 4, true).ticks).toEqual([0, 1]);
    expect(niceScale(0, 2, 4, true).ticks).toEqual([0, 1, 2]);
    expect(niceScale(0, 5, 4, true).ticks).toEqual([0, 2, 4, 6]);
  });

  test("the extent includes adjustments on both sides", () => {
    expect(
      stackExtent([
        { awarded: 4, adjusted: 1 },
        { awarded: 2, adjusted: -3 },
      ]),
    ).toEqual([-3, 5]);
  });
});

describe("columnLayout", () => {
  const scale = niceScale(-2, 8, 5);

  test("awarded hours rise from zero", () => {
    const [column] = columnLayout([{ awarded: 4, adjusted: 0 }], scale, PLOT);
    expect(column.awarded.height).toBeCloseTo(40);
    expect(column.awarded.y + column.awarded.height).toBeCloseTo(90);
    expect(column.adjusted.height).toBe(0);
  });

  test("a positive adjustment sits on top after a gap", () => {
    const [column] = columnLayout([{ awarded: 4, adjusted: 2 }], scale, PLOT);
    const adjustedBottom = column.adjusted.y + column.adjusted.height;
    expect(column.awarded.y - adjustedBottom).toBeCloseTo(SEGMENT_GAP);
  });

  test("a negative adjustment hangs below zero", () => {
    const [column] = columnLayout([{ awarded: 4, adjusted: -2 }], scale, PLOT);
    expect(column.adjusted.y).toBeCloseTo(90);
    expect(column.adjusted.height).toBeCloseTo(20);
  });

  test("columns stay narrow and centered in their slot", () => {
    const columns = columnLayout(
      [
        { awarded: 1, adjusted: 0 },
        { awarded: 1, adjusted: 0 },
      ],
      scale,
      PLOT,
    );
    expect(columns[0].awarded.width).toBe(28);
    expect(columns[0].center).toBeCloseTo(90);
    expect(columns[1].center).toBeCloseTo(190);
  });
});

describe("interaction helpers", () => {
  test("labels thin out on narrow plots", () => {
    expect(labelStride(12, 600, 40)).toBe(1);
    expect(labelStride(52, 300, 40)).toBe(8);
    expect(labelStride(0, 300, 40)).toBe(1);
  });

  test("the pointer maps to a column", () => {
    expect(indexAt(39, 4, PLOT)).toBeNull();
    expect(indexAt(40, 4, PLOT)).toBe(0);
    expect(indexAt(239, 4, PLOT)).toBe(3);
    expect(indexAt(100, 0, PLOT)).toBeNull();
  });

  test("small bars stay visible and empty ones vanish", () => {
    expect(barLength(5, 10, 200)).toBe(100);
    expect(barLength(0.001, 10, 200)).toBe(4);
    expect(barLength(0, 10, 200)).toBe(0);
    expect(barLength(-1, 10, 200)).toBe(0);
  });

  test("pointer y maps to a bar row", () => {
    expect(rowAt(-1, 3, 44)).toBeNull();
    expect(rowAt(0, 3, 44)).toBe(0);
    expect(rowAt(88, 3, 44)).toBe(2);
    expect(rowAt(132, 3, 44)).toBeNull();
  });
});

describe("donutSlices", () => {
  test("splits values proportionally around the circle", () => {
    const slices = donutSlices([3, 1], 0);
    expect(slices[0].percent).toBe(75);
    expect(slices[1].percent).toBe(25);
    expect(slices[0].endAngle - slices[0].startAngle).toBeCloseTo(
      Math.PI * 1.5,
    );
    expect(slices[1].endAngle - slices[1].startAngle).toBeCloseTo(
      Math.PI * 0.5,
    );
  });

  test("keeps a single positive slice closed with no gap", () => {
    const slices = donutSlices([0, 5, 0], 0.04);
    expect(slices[1].endAngle - slices[1].startAngle).toBeCloseTo(Math.PI * 2);
    expect(slices[0].endAngle).toBe(slices[0].startAngle);
  });

  test("handles an all-zero series without NaN", () => {
    const slices = donutSlices([0, 0]);
    expect(slices.every((s) => s.percent === 0 && s.fraction === 0)).toBe(true);
  });

  test("hit-tests ring points and ignores hole and outer area", () => {
    const slices = donutSlices([1, 1], 0);
    expect(sliceAt(0, 0, 30, 60, slices)).toBeNull();
    expect(sliceAt(70, 0, 30, 60, slices)).toBeNull();
    expect(sliceAt(45, 0, 30, 60, slices)).toBe(0);
    expect(sliceAt(-45, 0, 30, 60, slices)).toBe(1);
  });
});

describe("stackedSegments, linePoints and gaugeAngles", () => {
  test("splits width across positive segments with gaps", () => {
    const segments = stackedSegments([3, 0, 1], 203, 3);
    expect(segments[0].width).toBeCloseTo(150);
    expect(segments[1].width).toBe(0);
    expect(segments[2].width).toBeCloseTo(50);
    expect(segments[2].x).toBeCloseTo(153);
    expect(segmentAt(10, segments)).toBe(0);
    expect(segmentAt(160, segments)).toBe(2);
    expect(segmentAt(151.5, segments)).toBeNull();
  });

  test("maps line points evenly and snaps pointer to nearest point", () => {
    const scale = niceScale(0, 10, 4, true);
    const pts = linePoints([0, 5, 10], scale, PLOT);
    expect(pts[0].x).toBeCloseTo(40);
    expect(pts[1].x).toBeCloseTo(140);
    expect(pts[2].x).toBeCloseTo(240);
    expect(nearestIndex(135, 3, PLOT)).toBe(1);
    expect(nearestIndex(235, 3, PLOT)).toBe(2);
    expect(nearestIndex(10, 3, PLOT)).toBeNull();
  });

  test("clamps gauge angles to the upper semicircle", () => {
    expect(gaugeAngles(0.5)).toEqual({
      start: Math.PI,
      end: Math.PI * 1.5,
      fullEnd: Math.PI * 2,
    });
    expect(gaugeAngles(2).end).toBe(Math.PI * 2);
    expect(gaugeAngles(-1).end).toBe(Math.PI);
  });
});

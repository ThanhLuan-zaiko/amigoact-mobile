import { describe, expect, test } from "bun:test";
import {
  connectorY,
  cornerMarks,
  FRAME,
  introY,
  qrPath,
  subtitleRules,
  verifyUrl,
} from "./certificateFrame";
import { type Layout, PAGE_HEIGHT, PAGE_WIDTH } from "./certificates";

const LAYOUT: Layout = {
  name: { x: 50, y: 45, size: 28 },
  activity: { x: 50, y: 55, size: 18 },
  hours: { x: 50, y: 62, size: 14 },
  date: { x: 50, y: 70, size: 12 },
  serial: { x: 50, y: 92, size: 10 },
};

describe("phrases around the name", () => {
  test("the intro sits above the name", () => {
    const nameTop = 0.45 * PAGE_HEIGHT - 14;
    expect(introY(LAYOUT)).toBeCloseTo(nameTop - 16);
  });

  test("the connector sits between the name and the activity", () => {
    const middle = connectorY(LAYOUT);
    expect(middle).not.toBeNull();
    expect(middle as number).toBeGreaterThan(0.45 * PAGE_HEIGHT + 14);
    expect(middle as number).toBeLessThan(0.55 * PAGE_HEIGHT - 9);
  });

  test("no connector when the activity is too close or above the name", () => {
    expect(
      connectorY({ ...LAYOUT, activity: { x: 50, y: 50, size: 18 } }),
    ).toBeNull();
    expect(
      connectorY({ ...LAYOUT, activity: { x: 50, y: 30, size: 18 } }),
    ).toBeNull();
  });
});

describe("frame lines", () => {
  test("four corners of two strokes stay inside the inner border", () => {
    const marks = cornerMarks();
    expect(marks).toHaveLength(8);
    for (const mark of marks) {
      for (const x of [mark.x1, mark.x2]) {
        expect(x).toBeGreaterThan(FRAME.innerInset);
        expect(x).toBeLessThan(PAGE_WIDTH - FRAME.innerInset);
      }
    }
  });

  test("the subtitle rules mirror each other around the center", () => {
    const [left, right] = subtitleRules();
    expect(PAGE_WIDTH - left.x1).toBeCloseTo(right.x1);
    expect(left.x2).toBeLessThan(left.x1);
    expect(right.x2).toBeGreaterThan(right.x1);
  });
});

describe("verification QR", () => {
  test("draws square modules", () => {
    const { path, count } = qrPath(verifyUrl("https://a.vn", "AMG-1"));
    expect(count).toBeGreaterThanOrEqual(21);
    expect(path.startsWith("M0 0h1v1h-1z")).toBe(true);
  });

  test("the address drops trailing slashes", () => {
    expect(verifyUrl("https://a.vn//", "AMG-AAAA-BBBB-CCCC")).toBe(
      "https://a.vn/certificates/verify/AMG-AAAA-BBBB-CCCC",
    );
  });
});

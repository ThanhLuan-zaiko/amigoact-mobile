import QRCode from "qrcode";
import { type Layout, PAGE_HEIGHT, PAGE_WIDTH } from "./certificates";

// The built-in frame of a certificate whose template has no background
// picture, drawn the same way as the backend PDF (amigoact-be
// src/certificates/frame.py): a double teal border with corner marks, the
// issuing organization and the title at the top, short phrases around the
// name, the issuer bottom left and a QR code of the verification page bottom
// right. Keep the numbers here and there in step. Points from the top left.

export const FRAME = {
  outerInset: 18,
  outerStroke: 2.4,
  innerInset: 26,
  innerStroke: 0.8,
  cornerInset: 34,
  cornerLength: 30,
  cornerStroke: 1.6,
  issuerTopY: 0.14 * PAGE_HEIGHT,
  issuerTopSize: 10,
  issuerTopSpacing: 1.5,
  titleY: 0.225 * PAGE_HEIGHT,
  titleSize: 38,
  titleSpacing: 4,
  subtitleY: 0.295 * PAGE_HEIGHT,
  subtitleSize: 12,
  subtitleSpacing: 3,
  subtitleRuleGap: 110,
  subtitleRuleLength: 50,
  phraseSize: 12,
  connectorSize: 11,
  signLineY: 0.775 * PAGE_HEIGHT,
  signHalf: 70,
  issuerX: 0.2 * PAGE_WIDTH,
  issuerLabelY: 0.805 * PAGE_HEIGHT,
  issuerLabelSize: 9,
  issuerNameY: 0.845 * PAGE_HEIGHT,
  issuerNameSize: 11,
  qrX: 0.8 * PAGE_WIDTH,
  qrY: 0.795 * PAGE_HEIGHT,
  qrSize: 58,
  qrCaptionSize: 8,
  qrCaptionGap: 10,
} as const;

const INTRO_GAP = 16;
const CONNECTOR_ROOM = 8;

export const FRAME_TEXT = {
  title: "CHỨNG NHẬN",
  subtitle: "TÌNH NGUYỆN VIÊN",
  intro: "Trân trọng trao tặng",
  connector: "đã tham gia hoạt động",
  issuerLabel: "Đơn vị cấp",
  qrCaption: "Quét để xác minh",
} as const;

// A template preview has no organization or certificate yet.
export const SAMPLE_ISSUER = "Tên tổ chức";
export const SAMPLE_VERIFY_URL = "https://amigoact.vn/certificates/verify";

export type Segment = { x1: number; y1: number; x2: number; y2: number };

// The middle of the intro phrase, just above the name.
export function introY(layout: Layout): number {
  const nameY = (layout.name.y / 100) * PAGE_HEIGHT;
  return nameY - layout.name.size * 0.5 - INTRO_GAP;
}

// The middle of the gap between the name and the activity, or null when the
// activity is not below the name with room for the phrase.
export function connectorY(layout: Layout): number | null {
  const nameBottom =
    (layout.name.y / 100) * PAGE_HEIGHT + layout.name.size * 0.5;
  const activityTop =
    (layout.activity.y / 100) * PAGE_HEIGHT - layout.activity.size * 0.5;
  if (activityTop - nameBottom < FRAME.connectorSize + CONNECTOR_ROOM) {
    return null;
  }
  return (nameBottom + activityTop) / 2;
}

// The two strokes of each corner mark, inside the inner border.
export function cornerMarks(): Segment[] {
  const { cornerInset: inset, cornerLength: length } = FRAME;
  const left = inset;
  const right = PAGE_WIDTH - inset;
  const top = inset;
  const bottom = PAGE_HEIGHT - inset;
  const corners: [number, number, number, number][] = [
    [left, top, 1, 1],
    [right, top, -1, 1],
    [left, bottom, 1, -1],
    [right, bottom, -1, -1],
  ];
  return corners.flatMap(([x, y, dx, dy]) => [
    { x1: x, y1: y, x2: x + dx * length, y2: y },
    { x1: x, y1: y, x2: x, y2: y + dy * length },
  ]);
}

// The short rules on both sides of the subtitle.
export function subtitleRules(): Segment[] {
  const center = PAGE_WIDTH / 2;
  const y = FRAME.subtitleY;
  return [-1, 1].map((side) => {
    const start = center + side * FRAME.subtitleRuleGap;
    return {
      x1: start,
      y1: y,
      x2: start + side * FRAME.subtitleRuleLength,
      y2: y,
    };
  });
}

// The QR code as one SVG path of unit squares, with its width in modules.
export function qrPath(url: string): { path: string; count: number } {
  const code = QRCode.create(url, { errorCorrectionLevel: "M" });
  const count = code.modules.size;
  let path = "";
  for (let y = 0; y < count; y += 1) {
    for (let x = 0; x < count; x += 1) {
      if (code.modules.get(x, y)) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { path, count };
}

// The public verification page that the printed QR opens.
export function verifyUrl(origin: string, serial: string): string {
  return `${origin.replace(/\/+$/, "")}/certificates/verify/${serial}`;
}

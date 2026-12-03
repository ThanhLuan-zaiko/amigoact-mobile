import { G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import {
  connectorY,
  cornerMarks,
  FRAME,
  FRAME_TEXT,
  introY,
  qrPath,
  type Segment,
  subtitleRules,
} from "@/lib/certificateFrame";
import { type Layout, PAGE_HEIGHT, PAGE_WIDTH } from "@/lib/certificates";
import { paper } from "@/lib/theme";

const REGULAR = "BeVietnamPro_400Regular";
const BOLD = "BeVietnamPro_600SemiBold";

function Stroke({ segment }: { segment: Segment }) {
  return (
    <Line x1={segment.x1} y1={segment.y1} x2={segment.x2} y2={segment.y2} />
  );
}

function Label({
  x,
  y,
  size,
  spacing,
  bold,
  fill = paper.muted,
  children,
}: {
  x: number;
  y: number;
  size: number;
  spacing?: number;
  bold?: boolean;
  fill?: string;
  children: string;
}) {
  return (
    <SvgText
      x={x}
      y={y}
      fontSize={size}
      letterSpacing={spacing}
      textAnchor="middle"
      alignmentBaseline="middle"
      fontFamily={bold ? BOLD : REGULAR}
      fill={fill}
    >
      {children}
    </SvgText>
  );
}

// The built-in frame of a certificate without a background picture, the same
// drawing as the web preview and the PDF (see certificateFrame.ts).
export default function CertificateFrame({
  layout,
  issuer,
  verifyUrl,
}: {
  layout: Layout;
  issuer: string;
  verifyUrl: string;
}) {
  const center = PAGE_WIDTH / 2;
  const nameX = (layout.name.x / 100) * PAGE_WIDTH;
  const middle = connectorY(layout);
  const qr = qrPath(verifyUrl);
  const qrLeft = FRAME.qrX - FRAME.qrSize / 2;
  const qrTop = FRAME.qrY - FRAME.qrSize / 2;
  return (
    <G>
      {[
        [FRAME.outerInset, FRAME.outerStroke],
        [FRAME.innerInset, FRAME.innerStroke],
      ].map(([inset, stroke]) => (
        <Rect
          key={inset}
          x={inset}
          y={inset}
          width={PAGE_WIDTH - 2 * inset}
          height={PAGE_HEIGHT - 2 * inset}
          fill="none"
          stroke={paper.frame}
          strokeWidth={stroke}
        />
      ))}
      <G stroke={paper.frame} strokeWidth={FRAME.cornerStroke}>
        {cornerMarks().map((segment) => (
          <Stroke
            key={`${segment.x1}-${segment.y1}-${segment.x2}-${segment.y2}`}
            segment={segment}
          />
        ))}
      </G>
      <Label
        x={center}
        y={FRAME.issuerTopY}
        size={FRAME.issuerTopSize}
        spacing={FRAME.issuerTopSpacing}
      >
        {issuer.toUpperCase()}
      </Label>
      <Label
        x={center}
        y={FRAME.titleY}
        size={FRAME.titleSize}
        spacing={FRAME.titleSpacing}
        bold
        fill={paper.title}
      >
        {FRAME_TEXT.title}
      </Label>
      <Label
        x={center}
        y={FRAME.subtitleY}
        size={FRAME.subtitleSize}
        spacing={FRAME.subtitleSpacing}
        fill={paper.frame}
      >
        {FRAME_TEXT.subtitle}
      </Label>
      <G stroke={paper.frame} strokeWidth={FRAME.innerStroke}>
        {subtitleRules().map((segment) => (
          <Stroke key={segment.x1} segment={segment} />
        ))}
      </G>
      <Label x={nameX} y={introY(layout)} size={FRAME.phraseSize}>
        {FRAME_TEXT.intro}
      </Label>
      {middle === null ? null : (
        <Label x={nameX} y={middle} size={FRAME.connectorSize}>
          {FRAME_TEXT.connector}
        </Label>
      )}
      <G stroke={paper.rule} strokeWidth={0.6}>
        <Stroke
          segment={{
            x1: FRAME.issuerX - FRAME.signHalf,
            y1: FRAME.signLineY,
            x2: FRAME.issuerX + FRAME.signHalf,
            y2: FRAME.signLineY,
          }}
        />
      </G>
      <Label
        x={FRAME.issuerX}
        y={FRAME.issuerLabelY}
        size={FRAME.issuerLabelSize}
      >
        {FRAME_TEXT.issuerLabel}
      </Label>
      <Label
        x={FRAME.issuerX}
        y={FRAME.issuerNameY}
        size={FRAME.issuerNameSize}
        bold
        fill={paper.name}
      >
        {issuer}
      </Label>
      <G x={qrLeft} y={qrTop} scale={FRAME.qrSize / qr.count}>
        <Path d={qr.path} fill={paper.name} />
      </G>
      <Label
        x={FRAME.qrX}
        y={FRAME.qrY + FRAME.qrSize / 2 + FRAME.qrCaptionGap}
        size={FRAME.qrCaptionSize}
      >
        {FRAME_TEXT.qrCaption}
      </Label>
    </G>
  );
}

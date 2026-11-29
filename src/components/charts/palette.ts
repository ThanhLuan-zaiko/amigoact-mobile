import { useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useUniwind } from "uniwind";
import type { ChartTone } from "@/lib/chartText";

// The web chart swatches (CHART_SWATCHES) as hex values for react-native-svg.
const PALETTE = {
  light: {
    primary: "#0f766e",
    secondary: "#94a3b8",
    teal: "#0f766e",
    indigo: "#4f46e5",
    green: "#16a34a",
    amber: "#f59e0b",
    sky: "#0284c7",
    violet: "#7c3aed",
    rose: "#e11d48",
    slate: "#94a3b8",
    grid: "#e2e8f0",
    zero: "#cbd5e1",
    ink: "#0f172a",
    muted: "#64748b",
    track: "#e2e8f0",
    highlight: "#f1f5f9",
  },
  dark: {
    primary: "#2dd4bf",
    secondary: "#64748b",
    teal: "#2dd4bf",
    indigo: "#818cf8",
    green: "#4ade80",
    amber: "#fbbf24",
    sky: "#38bdf8",
    violet: "#a78bfa",
    rose: "#fb7185",
    slate: "#64748b",
    grid: "#1e293b",
    zero: "#334155",
    ink: "#f1f5f9",
    muted: "#94a3b8",
    track: "#1e293b",
    highlight: "#1e293b",
  },
} as const;

export const TONE_DOT: Record<ChartTone, string> = {
  teal: "bg-teal-700 dark:bg-teal-400",
  indigo: "bg-indigo-600 dark:bg-indigo-400",
  green: "bg-green-600 dark:bg-green-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  sky: "bg-sky-600 dark:bg-sky-400",
  violet: "bg-violet-600 dark:bg-violet-400",
  rose: "bg-rose-600 dark:bg-rose-400",
  slate: "bg-slate-400 dark:bg-slate-500",
};

export function usePalette() {
  return useUniwind().theme === "dark" ? PALETTE.dark : PALETTE.light;
}

export function useWidth() {
  const [width, setWidth] = useState(0);
  return {
    width,
    onLayout: (event: LayoutChangeEvent) =>
      setWidth(event.nativeEvent.layout.width),
  };
}

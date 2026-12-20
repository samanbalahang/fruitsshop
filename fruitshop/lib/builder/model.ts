import type { WidgetId } from "./catalog";

export type LayoutMode = "flex" | "grid";

export type FlexPreset = { id: string; mode: "flex"; ratios: number[] };
export type GridPreset = { id: string; mode: "grid"; cols: number; rows: number };
export type LayoutPreset = FlexPreset | GridPreset;

// چیدمان‌های آماده؛ برای افزودن چیدمان جدید فقط یک خط اضافه کنید
export const layoutPresets: LayoutPreset[] = [
  { id: "flex-1", mode: "flex", ratios: [1] },
  { id: "flex-2", mode: "flex", ratios: [1, 1] },
  { id: "flex-3", mode: "flex", ratios: [1, 1, 1] },
  { id: "flex-4", mode: "flex", ratios: [1, 1, 1, 1] },
  { id: "flex-1-2", mode: "flex", ratios: [1, 2] },
  { id: "flex-2-1", mode: "flex", ratios: [2, 1] },
  { id: "flex-1-2-1", mode: "flex", ratios: [1, 2, 1] },
  { id: "grid-2x1", mode: "grid", cols: 2, rows: 1 },
  { id: "grid-2x2", mode: "grid", cols: 2, rows: 2 },
  { id: "grid-3x1", mode: "grid", cols: 3, rows: 1 },
  { id: "grid-3x2", mode: "grid", cols: 3, rows: 2 },
  { id: "grid-3x3", mode: "grid", cols: 3, rows: 3 },
  { id: "grid-4x2", mode: "grid", cols: 4, rows: 2 },
];

// درخت طراحی: چیدمان ← سلول ← المان
export type WidgetNode = {
  id: string;
  widget: WidgetId;
  props: Record<string, unknown>;
};
export type CellNode = { id: string; children: WidgetNode[] };
export type ContainerNode = {
  id: string;
  mode: LayoutMode;
  preset: string;
  cells: CellNode[];
};
export type DesignDoc = { version: 1; containers: ContainerNode[] };

export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const cellCount = (p: LayoutPreset) =>
  p.mode === "flex" ? p.ratios.length : p.cols * p.rows;

// برچسب مستقل از زبان: «1 : 2» یا «3 × 2»
export const presetLabel = (p: LayoutPreset) =>
  p.mode === "flex" ? p.ratios.join(" : ") : `${p.cols} × ${p.rows}`;

export function createContainer(p: LayoutPreset): ContainerNode {
  return {
    id: uid(),
    mode: p.mode,
    preset: p.id,
    cells: Array.from({ length: cellCount(p) }, () => ({
      id: uid(),
      children: [],
    })),
  };
}


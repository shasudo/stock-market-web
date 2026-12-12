/** Visible window on the time axis, in bar units. */
export interface LogicalRange {
  readonly from: number;
  readonly to: number;
}

/**
 * Zoom anchored at the visible right edge, mirroring the terminal chart:
 * zooming in never shows fewer than 8 bars.
 */
export function zoomLogicalRange(
  range: LogicalRange,
  direction: "in" | "out",
): LogicalRange {
  const span = range.to - range.from;
  const factor = direction === "in" ? 0.7 : 1.4;
  return { from: range.to - Math.max(8, span * factor), to: range.to };
}

/** Shift the visible window left or right by a quarter of its span. */
export function shiftLogicalRange(
  range: LogicalRange,
  direction: "left" | "right",
): LogicalRange {
  const span = range.to - range.from;
  const shift = Math.max(1, span * 0.25) * (direction === "left" ? -1 : 1);
  return { from: range.from + shift, to: range.to + shift };
}

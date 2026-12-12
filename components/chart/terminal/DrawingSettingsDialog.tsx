"use client";

import { useState } from "react";
import { Pencil, X } from "lucide-react";
import {
  DRAWING_COLORS,
  VISIBILITY_UNITS,
  getDrawingTemplate,
  getToolDefinition,
  saveDrawingTemplate,
  type DashStyle,
  type Drawing,
  type DrawingPoint,
  type DrawingTextAlign,
  type DrawingTextVerticalAlign,
  type StatsPosition,
  type VisibilityRange,
  type VisibilityRanges,
  type VisibilityUnit,
} from "@/lib/chart/drawings";
import type { ChartTimeframe } from "@/lib/market/chart-candles";
import { Menu } from "./ui";
import { TIMEFRAME_OPTIONS } from "./TopToolbar";

interface DrawingSettingsDialogProps {
  readonly drawing: Drawing;
  readonly timeframe: ChartTimeframe;
  readonly onApply: (drawing: Drawing) => void;
  readonly onClose: () => void;
  /** Bar-index bridge so Coordinates edits in bars like TradingView. */
  readonly toBar?: (time: number) => number | null;
  readonly toTime?: (bar: number) => number | null;
}

type Section = "style" | "text" | "coordinates" | "visibility";

const SECTIONS: readonly { id: Section; label: string }[] = [
  { id: "style", label: "Style" },
  { id: "text", label: "Text" },
  { id: "coordinates", label: "Coordinates" },
  { id: "visibility", label: "Visibility" },
];

/** Tools with TradingView's line Style tab (extend, middle point, stats). */
const LINE_FAMILY: readonly Drawing["type"][] = [
  "trend",
  "ray",
  "extended",
  "info",
  "angle",
];

function defaultRanges(): Record<VisibilityUnit, VisibilityRange> {
  return Object.fromEntries(
    VISIBILITY_UNITS.map((unit) => [
      unit.id,
      { enabled: true, from: unit.min, to: unit.max },
    ]),
  ) as Record<VisibilityUnit, VisibilityRange>;
}

function rangesDraft(
  ranges: VisibilityRanges | undefined,
): Record<VisibilityUnit, VisibilityRange> {
  const fallback = defaultRanges();
  if (!ranges) return fallback;
  return Object.fromEntries(
    VISIBILITY_UNITS.map((unit) => [
      unit.id,
      ranges[unit.id] ?? fallback[unit.id],
    ]),
  ) as Record<VisibilityUnit, VisibilityRange>;
}

interface PointDraft {
  time: string;
  price: string;
}

function toInputValue(epochSec: number): string {
  return new Date(epochSec * 1000).toISOString().slice(0, 16);
}

function fromInputValue(value: string): number | null {
  const ms = Date.parse(`${value}:00Z`);
  return Number.isNaN(ms) ? null : Math.round(ms / 1000);
}

function timeframeLabel(timeframe: ChartTimeframe): string {
  return (
    TIMEFRAME_OPTIONS.find((option) => option.id === timeframe)?.label ??
    timeframe
  );
}

function ColorGrid({
  value,
  onPick,
  label,
}: {
  value: string;
  onPick: (color: string) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {DRAWING_COLORS.map((option) => (
        <button
          key={option}
          type="button"
          aria-label={`${label} ${option}`}
          aria-pressed={value === option}
          onClick={() => onPick(option)}
          className={`h-6 w-6 rounded-full border border-border ${
            value === option
              ? "ring-2 ring-ring ring-offset-1 ring-offset-background"
              : ""
          }`}
          style={{ backgroundColor: option }}
        />
      ))}
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-[#2962FF]"
      />
      {label}
    </label>
  );
}

/** Two-thumb range slider mirroring TradingView's Visibility rows. */
function DualRange({
  min,
  max,
  from,
  to,
  onChange,
  label,
}: {
  min: number;
  max: number;
  from: number;
  to: number;
  onChange: (next: { from: number; to: number }) => void;
  label: string;
}) {
  const span = Math.max(1, max - min);
  const leftPct = ((Math.min(from, to) - min) / span) * 100;
  const rightPct = ((Math.max(from, to) - min) / span) * 100;
  return (
    <span className="relative flex h-5 flex-1 items-center">
      <span className="absolute h-1 w-full rounded-full bg-muted" aria-hidden />
      <span
        className="absolute h-1 rounded-full bg-foreground/70"
        aria-hidden
        style={{ left: `${leftPct}%`, width: `${rightPct - leftPct}%` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        value={from}
        aria-label={`${label} from`}
        onChange={(event) =>
          onChange({
            from: Math.min(Number(event.target.value), to),
            to,
          })
        }
        className="pointer-events-none absolute w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:ring-1 [&::-webkit-slider-thumb]:ring-border"
      />
      <input
        type="range"
        min={min}
        max={max}
        value={to}
        aria-label={`${label} to`}
        onChange={(event) =>
          onChange({
            from,
            to: Math.max(Number(event.target.value), from),
          })
        }
        className="pointer-events-none absolute w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-card [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:ring-1 [&::-webkit-slider-thumb]:ring-border"
      />
    </span>
  );
}

export default function DrawingSettingsDialog({
  drawing,
  timeframe,
  onApply,
  onClose,
  toBar,
  toTime,
}: DrawingSettingsDialogProps) {
  const isLineTool = LINE_FAMILY.includes(drawing.type);
  const [section, setSection] = useState<Section>("style");
  const [color, setColor] = useState(drawing.color);
  const [textColor, setTextColor] = useState(
    drawing.textColor ?? drawing.color,
  );
  const [width, setWidth] = useState(drawing.width);
  const [dash, setDash] = useState<DashStyle>(drawing.dash);
  const [opacity, setOpacity] = useState(drawing.opacity ?? 100);
  const [showText, setShowText] = useState(drawing.showText ?? true);
  const [text, setText] = useState(drawing.text ?? "");
  const [fontSize, setFontSize] = useState(drawing.fontSize ?? 12);
  const [bold, setBold] = useState(drawing.bold ?? false);
  const [italic, setItalic] = useState(drawing.italic ?? false);
  const [textAlign, setTextAlign] = useState<DrawingTextAlign>(
    drawing.textAlign ?? "center",
  );
  const [textVerticalAlign, setTextVerticalAlign] =
    useState<DrawingTextVerticalAlign>(drawing.textVerticalAlign ?? "top");
  const [extendLeft, setExtendLeft] = useState(drawing.extendLeft ?? false);
  const [extendRight, setExtendRight] = useState(
    drawing.extendRight ?? false,
  );
  const [middlePoint, setMiddlePoint] = useState(
    drawing.middlePoint ?? false,
  );
  const [priceLabels, setPriceLabels] = useState(
    drawing.priceLabels ?? false,
  );
  const [showPriceRange, setShowPriceRange] = useState(
    drawing.showPriceRange ?? false,
  );
  const [showPercentChange, setShowPercentChange] = useState(
    drawing.showPercentChange ?? false,
  );
  const [showPipsChange, setShowPipsChange] = useState(
    drawing.showPipsChange ?? false,
  );
  const [showBarsRange, setShowBarsRange] = useState(
    drawing.showBarsRange ?? false,
  );
  const [showDateTimeRange, setShowDateTimeRange] = useState(
    drawing.showDateTimeRange ?? false,
  );
  const [showDistance, setShowDistance] = useState(
    drawing.showDistance ?? false,
  );
  const [showAngle, setShowAngle] = useState(drawing.showAngle ?? false);
  const [alwaysShowStats, setAlwaysShowStats] = useState(
    drawing.alwaysShowStats ?? false,
  );
  const [statsPosition, setStatsPosition] = useState<StatsPosition>(
    drawing.statsPosition ?? "right",
  );
  const [points, setPoints] = useState<PointDraft[]>(() =>
    drawing.points.map((point) => ({
      time: toInputValue(point.t),
      price: String(Math.round(point.p * 100) / 100),
    })),
  );
  const [ranges, setRanges] = useState(() =>
    rangesDraft(drawing.visibleRanges),
  );
  const [hidden, setHidden] = useState(drawing.hidden);

  const supportsText =
    getToolDefinition(drawing.type).text === "prompt" ||
    drawing.text !== undefined ||
    isLineTool;

  const barOf = (time: string): number | null => {
    if (!toBar) return null;
    const t = fromInputValue(time);
    return t === null ? null : toBar(t);
  };

  const parsedPoints: DrawingPoint[] | null = (() => {
    const next: DrawingPoint[] = [];
    for (const point of points) {
      const t = fromInputValue(point.time);
      const p = Number(point.price);
      if (t === null || t <= 0 || !Number.isFinite(p)) return null;
      next.push({ t, p });
    }
    return next.length === points.length && next.length > 0 ? next : null;
  })();

  const currentTemplate = (): Parameters<typeof saveDrawingTemplate>[1] => ({
    color,
    width,
    dash,
    opacity,
    textColor,
    showText,
    fontSize,
    bold,
    italic,
    textAlign,
    textVerticalAlign,
    extendLeft,
    extendRight,
    middlePoint,
    priceLabels,
    showPriceRange,
    showPercentChange,
    showPipsChange,
    showBarsRange,
    showDateTimeRange,
    showDistance,
    showAngle,
    alwaysShowStats,
    statsPosition,
  });

  const applyTemplate = (): void => {
    const template = getDrawingTemplate(drawing.type);
    if (template.color !== undefined) setColor(template.color);
    if (template.width !== undefined) setWidth(template.width);
    if (template.dash !== undefined) setDash(template.dash);
    if (template.opacity !== undefined) setOpacity(template.opacity);
    if (template.textColor !== undefined) setTextColor(template.textColor);
    if (template.showText !== undefined) setShowText(template.showText);
    if (template.fontSize !== undefined) setFontSize(template.fontSize);
    if (template.bold !== undefined) setBold(template.bold);
    if (template.italic !== undefined) setItalic(template.italic);
    if (template.textAlign !== undefined) setTextAlign(template.textAlign);
    if (template.textVerticalAlign !== undefined) {
      setTextVerticalAlign(template.textVerticalAlign);
    }
    if (template.extendLeft !== undefined) setExtendLeft(template.extendLeft);
    if (template.extendRight !== undefined) {
      setExtendRight(template.extendRight);
    }
    if (template.middlePoint !== undefined) setMiddlePoint(template.middlePoint);
    if (template.priceLabels !== undefined) {
      setPriceLabels(template.priceLabels);
    }
    if (template.showPriceRange !== undefined) {
      setShowPriceRange(template.showPriceRange);
    }
    if (template.showPercentChange !== undefined) {
      setShowPercentChange(template.showPercentChange);
    }
    if (template.showPipsChange !== undefined) {
      setShowPipsChange(template.showPipsChange);
    }
    if (template.showBarsRange !== undefined) {
      setShowBarsRange(template.showBarsRange);
    }
    if (template.showDateTimeRange !== undefined) {
      setShowDateTimeRange(template.showDateTimeRange);
    }
    if (template.showDistance !== undefined) {
      setShowDistance(template.showDistance);
    }
    if (template.showAngle !== undefined) setShowAngle(template.showAngle);
    if (template.alwaysShowStats !== undefined) {
      setAlwaysShowStats(template.alwaysShowStats);
    }
    if (template.statsPosition !== undefined) {
      setStatsPosition(template.statsPosition);
    }
  };

  const apply = (): void => {
    if (!parsedPoints) return;
    onApply({
      ...drawing,
      color,
      textColor,
      width,
      dash,
      opacity,
      showText,
      ...(supportsText && text.trim()
        ? { text: text.trim() }
        : drawing.text !== undefined
          ? { text: drawing.text }
          : {}),
      fontSize,
      bold,
      italic,
      textAlign,
      textVerticalAlign,
      ...(isLineTool
        ? {
            extendLeft,
            extendRight,
            middlePoint,
            priceLabels,
            showPriceRange,
            showPercentChange,
            showPipsChange,
            showBarsRange,
            showDateTimeRange,
            showDistance,
            showAngle,
            alwaysShowStats,
            statsPosition,
          }
        : {}),
      points: parsedPoints,
      visibleRanges: { ...ranges },
      hidden,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/30 px-4 pt-[8vh]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${getToolDefinition(drawing.type).label} settings`}
        className="flex max-h-[84vh] w-full max-w-[640px] flex-col overflow-hidden rounded-xl bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="flex items-center gap-2 text-[16px] font-bold text-foreground">
            <Pencil className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {getToolDefinition(drawing.type).label}
          </h2>
          <button
            type="button"
            aria-label="Close drawing settings"
            onClick={onClose}
            className="rounded p-1 text-muted-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <nav
            aria-label="Drawing settings sections"
            className="flex shrink-0 gap-5 border-b border-border px-5"
          >
            {SECTIONS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSection(entry.id)}
                aria-current={section === entry.id}
                className={`relative py-3 text-[13px] ${
                  section === entry.id
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {entry.label}
                {section === entry.id && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground"
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="min-w-0 flex-1 overflow-y-auto px-5 py-4">
            {section === "style" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-muted-foreground">
                    Line
                  </span>
                  <Menu
                    trigger={({ toggle }) => (
                      <button
                        type="button"
                        title="Line colour"
                        aria-label="Line colour"
                        onClick={toggle}
                        className="h-7 w-9 rounded border border-border"
                        style={{ backgroundColor: color }}
                      />
                    )}
                  >
                    {(close) => (
                      <div className="w-max p-2">
                        <ColorGrid
                          value={color}
                          onPick={(next) => {
                            setColor(next);
                            close();
                          }}
                          label="Line colour"
                        />
                        <div className="flex items-center gap-2 px-1 pt-2">
                          <span className="text-[11px] text-muted-foreground">
                            Opacity
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={opacity}
                            aria-label="Line opacity"
                            onChange={(event) =>
                              setOpacity(Number(event.target.value))
                            }
                            className="w-28 accent-[#2962FF]"
                          />
                          <span className="w-9 shrink-0 text-right text-[11px] text-foreground">
                            {opacity}%
                          </span>
                        </div>
                      </div>
                    )}
                  </Menu>
                  <select
                    aria-label="Line style"
                    value={dash}
                    onChange={(event) =>
                      setDash(event.target.value as DashStyle)
                    }
                    className="rounded border border-border bg-card px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                  >
                    <option value="solid">Line</option>
                    <option value="dashed">Dashed line</option>
                    <option value="dotted">Dotted line</option>
                  </select>
                </div>
                {isLineTool && (
                  <>
                    <CheckRow
                      checked={extendLeft}
                      onChange={setExtendLeft}
                      label="Extend left line"
                    />
                    <CheckRow
                      checked={extendRight}
                      onChange={setExtendRight}
                      label="Extend right line"
                    />
                    <CheckRow
                      checked={middlePoint}
                      onChange={setMiddlePoint}
                      label="Middle point"
                    />
                    <CheckRow
                      checked={priceLabels}
                      onChange={setPriceLabels}
                      label="Price labels"
                    />
                    <p className="pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Stats
                    </p>
                    <CheckRow
                      checked={showPriceRange}
                      onChange={setShowPriceRange}
                      label="Price range"
                    />
                    <CheckRow
                      checked={showPercentChange}
                      onChange={setShowPercentChange}
                      label="Percent change"
                    />
                    <CheckRow
                      checked={showPipsChange}
                      onChange={setShowPipsChange}
                      label="Change in pips"
                    />
                    <CheckRow
                      checked={showBarsRange}
                      onChange={setShowBarsRange}
                      label="Bars range"
                    />
                    <CheckRow
                      checked={showDateTimeRange}
                      onChange={setShowDateTimeRange}
                      label="Date/time range"
                    />
                    <CheckRow
                      checked={showDistance}
                      onChange={setShowDistance}
                      label="Distance"
                    />
                    <CheckRow
                      checked={showAngle}
                      onChange={setShowAngle}
                      label="Angle"
                    />
                    <CheckRow
                      checked={alwaysShowStats}
                      onChange={setAlwaysShowStats}
                      label="Always show stats"
                    />
                    <div className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-[13px] text-muted-foreground">
                        Stats position
                      </span>
                      <select
                        aria-label="Stats position"
                        value={statsPosition}
                        onChange={(event) =>
                          setStatsPosition(
                            event.target.value as StatsPosition,
                          )
                        }
                        className="rounded border border-border bg-card px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}
            {section === "text" && (
              <div className="flex flex-col gap-4">
                {supportsText ? (
                  <>
                    <CheckRow
                      checked={showText}
                      onChange={setShowText}
                      label="Text"
                    />
                    <div className="flex items-center gap-2">
                      <Menu
                        trigger={({ toggle }) => (
                          <button
                            type="button"
                            title="Text colour"
                            aria-label="Text colour"
                            onClick={toggle}
                            className="h-8 w-8 rounded border border-border"
                            style={{ backgroundColor: textColor }}
                          />
                        )}
                      >
                        {(close) => (
                          <div className="w-max p-2">
                            <ColorGrid
                              value={textColor}
                              onPick={(next) => {
                                setTextColor(next);
                                close();
                              }}
                              label="Text colour"
                            />
                          </div>
                        )}
                      </Menu>
                      <select
                        aria-label="Font size"
                        value={fontSize}
                        onChange={(event) =>
                          setFontSize(Number(event.target.value))
                        }
                        className="rounded border border-border bg-card px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      >
                        {[8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32].map(
                          (size) => (
                            <option key={size} value={size}>
                              {size}
                            </option>
                          ),
                        )}
                      </select>
                      <button
                        type="button"
                        aria-label="Bold"
                        aria-pressed={bold}
                        onClick={() => setBold(!bold)}
                        className={`flex h-8 w-8 items-center justify-center rounded border border-border text-[15px] font-bold outline-none hover:bg-muted ${
                          bold ? "bg-muted text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        aria-label="Italic"
                        aria-pressed={italic}
                        onClick={() => setItalic(!italic)}
                        className={`flex h-8 w-8 items-center justify-center rounded border border-border text-[15px] italic outline-none hover:bg-muted ${
                          italic
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        I
                      </button>
                    </div>
                    <textarea
                      aria-label="Drawing text"
                      value={text}
                      rows={4}
                      maxLength={500}
                      onChange={(event) => setText(event.target.value)}
                      placeholder="Text shown on the drawing"
                      className="rounded border border-border px-2 py-1.5 text-[13px] text-foreground outline-none focus:border-primary"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] text-muted-foreground">
                        Text alignment
                      </span>
                      <select
                        aria-label="Vertical text alignment"
                        value={textVerticalAlign}
                        onChange={(event) =>
                          setTextVerticalAlign(
                            event.target.value as DrawingTextVerticalAlign,
                          )
                        }
                        className="rounded border border-border bg-card px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      >
                        <option value="top">Top</option>
                        <option value="middle">Middle</option>
                        <option value="bottom">Bottom</option>
                      </select>
                      <select
                        aria-label="Horizontal text alignment"
                        value={textAlign}
                        onChange={(event) =>
                          setTextAlign(
                            event.target.value as DrawingTextAlign,
                          )
                        }
                        className="rounded border border-border bg-card px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <p className="text-[13px] text-muted-foreground">
                    This tool has no text label.
                  </p>
                )}
              </div>
            )}
            {section === "coordinates" && (
              <div className="flex flex-col gap-2">
                {points.map((point, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="w-28 shrink-0 text-[13px] text-muted-foreground">
                      #{index + 1} (price, bar)
                    </span>
                    <input
                      aria-label={`Point ${index + 1} price`}
                      inputMode="decimal"
                      value={point.price}
                      onChange={(event) =>
                        setPoints((current) =>
                          current.map((entry, position) =>
                            position === index
                              ? { ...entry, price: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      placeholder="Price"
                      className="min-w-0 flex-1 rounded border border-border px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                    />
                    {toBar && toTime ? (
                      <input
                        aria-label={`Point ${index + 1} bar`}
                        inputMode="numeric"
                        value={(() => {
                          const bar = barOf(point.time);
                          return bar === null ? "" : String(bar);
                        })()}
                        onChange={(event) => {
                          const bar = Number(event.target.value);
                          if (!Number.isInteger(bar) || bar < 0 || !toTime) {
                            return;
                          }
                          const t = toTime(bar);
                          if (t === null) return;
                          setPoints((current) =>
                            current.map((entry, position) =>
                              position === index
                                ? { ...entry, time: toInputValue(t) }
                                : entry,
                            ),
                          );
                        }}
                        placeholder="Bar"
                        className="w-24 shrink-0 rounded border border-border px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      />
                    ) : (
                      <input
                        type="datetime-local"
                        aria-label={`Point ${index + 1} time`}
                        value={point.time}
                        onChange={(event) =>
                          setPoints((current) =>
                            current.map((entry, position) =>
                              position === index
                                ? { ...entry, time: event.target.value }
                                : entry,
                            ),
                          )
                        }
                        className="min-w-0 flex-1 rounded border border-border px-2 py-1.5 text-[13px] outline-none focus:border-primary"
                      />
                    )}
                  </div>
                ))}
                {parsedPoints === null && (
                  <p className="text-[12px] text-error">
                    Every point needs a valid price and bar.
                  </p>
                )}
              </div>
            )}
            {section === "visibility" && (
              <div className="flex flex-col gap-1">
                {VISIBILITY_UNITS.map((unit) => {
                  const range = ranges[unit.id];
                  return (
                    <div
                      key={unit.id}
                      className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-muted"
                    >
                      <input
                        type="checkbox"
                        aria-label={`${unit.label} visible`}
                        checked={range.enabled}
                        onChange={(event) =>
                          setRanges((current) => ({
                            ...current,
                            [unit.id]: {
                              ...current[unit.id],
                              enabled: event.target.checked,
                            },
                          }))
                        }
                        className="shrink-0 accent-[#2962FF]"
                      />
                      <span className="w-16 shrink-0 text-[13px] text-foreground">
                        {unit.label}
                      </span>
                      <input
                        aria-label={`${unit.label} from`}
                        inputMode="numeric"
                        value={range.from}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (!Number.isFinite(value)) return;
                          setRanges((current) => ({
                            ...current,
                            [unit.id]: {
                              ...current[unit.id],
                              from: Math.min(
                                Math.max(Math.round(value), unit.min),
                                current[unit.id].to,
                              ),
                            },
                          }));
                        }}
                        className="w-14 shrink-0 rounded border border-border px-1.5 py-1 text-center text-[13px] outline-none focus:border-primary"
                      />
                      <DualRange
                        min={unit.min}
                        max={unit.max}
                        from={range.from}
                        to={range.to}
                        label={unit.label}
                        onChange={(next) =>
                          setRanges((current) => ({
                            ...current,
                            [unit.id]: { ...current[unit.id], ...next },
                          }))
                        }
                      />
                      <input
                        aria-label={`${unit.label} to`}
                        inputMode="numeric"
                        value={range.to}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (!Number.isFinite(value)) return;
                          setRanges((current) => ({
                            ...current,
                            [unit.id]: {
                              ...current[unit.id],
                              to: Math.max(
                                Math.min(Math.round(value), unit.max),
                                current[unit.id].from,
                              ),
                            },
                          }));
                        }}
                        className="w-14 shrink-0 rounded border border-border px-1.5 py-1 text-center text-[13px] outline-none focus:border-primary"
                      />
                    </div>
                  );
                })}
                <p className="px-2 pt-1 text-[12px] text-muted-foreground">
                  Untick a row to hide this drawing on those intervals.
                  Currently on {timeframeLabel(timeframe)}.
                </p>
                <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[13px] text-foreground hover:bg-muted">
                  <input
                    type="checkbox"
                    checked={hidden}
                    onChange={(event) => setHidden(event.target.checked)}
                    className="accent-[#2962FF]"
                  />
                  Hidden
                </label>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-3">
          <select
            aria-label="Drawing template"
            defaultValue=""
            onChange={(event) => {
              const action = event.target.value;
              event.target.value = "";
              if (action === "save") {
                saveDrawingTemplate(drawing.type, currentTemplate());
              } else if (action === "apply") {
                applyTemplate();
              }
            }}
            className="rounded border border-border bg-card px-2 py-1.5 text-[13px] text-muted-foreground outline-none focus:border-primary"
          >
            <option value="" disabled>
              Template
            </option>
            <option value="save">Save Drawing Template As...</option>
            <option value="apply">Apply Default Drawing Template</option>
          </select>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-border px-4 py-1.5 text-[13px] text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={parsedPoints === null}
              className="rounded bg-foreground px-4 py-1.5 text-[13px] font-semibold text-primary-foreground hover:bg-foreground/90 disabled:opacity-40"
            >
              Ok
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

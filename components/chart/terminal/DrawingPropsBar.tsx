"use client";

import { useState, type ReactNode } from "react";
import {
  GripVertical,
  LayoutGrid,
  Lock,
  LockOpen,
  Brush,
  Hexagon,
  Plus,
  Trash2,
  Type,
} from "lucide-react";
import {
  DRAWING_COLORS,
  getToolDefinition,
  loadCustomColors,
  saveCustomColor,
  type DashStyle,
  type Drawing,
} from "@/lib/chart/drawings";
import { Menu, ToolbarButton } from "./ui";

export interface DrawingStyleValue {
  readonly color: string;
  readonly width: number;
  readonly dash: DashStyle;
}

export interface DrawingStylePatch extends Partial<DrawingStyleValue> {
  readonly textColor?: string;
  readonly opacity?: number;
}

interface DrawingPropsBarProps {
  /** The selected drawing, or null when only the default style is shown. */
  readonly drawing: Drawing | null;
  readonly style: DrawingStyleValue;
  /** Global drawings lock from the toolbar. */
  readonly locked: boolean;
  /** "Always remove locked drawings" preference. */
  readonly canDeleteLocked: boolean;
  readonly onStyleChange: (style: DrawingStylePatch) => void;
  readonly onDelete: () => void;
  readonly onToggleLock: () => void;
  readonly onOpenSettings: () => void;
  readonly onOpenObjectTree: () => void;
  /** Shared "more" menu content (visual order, visibility, clone, hide). */
  readonly moreMenu: (close: () => void) => ReactNode;
}

const DASHES: readonly { id: DashStyle; label: string; pattern: string }[] = [
  { id: "solid", label: "Solid", pattern: "" },
  { id: "dashed", label: "Dashed", pattern: "6 4" },
  { id: "dotted", label: "Dotted", pattern: "1.5 3.5" },
];

function Swatches({
  value,
  onPick,
  label,
  opacity,
  onOpacity,
}: {
  value: string;
  onPick: (color: string) => void;
  label: string;
  opacity?: number;
  onOpacity?: (next: number) => void;
}) {
  const [customs, setCustoms] = useState<string[]>(() => loadCustomColors());
  const pickCustom = (next: string): void => {
    saveCustomColor(next);
    setCustoms(loadCustomColors());
    onPick(next);
  };
  return (
    <div className="w-max p-2">
      <div className="grid grid-cols-10 gap-1.5">
        {DRAWING_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${label} ${color}`}
            aria-pressed={value === color}
            onClick={() => onPick(color)}
            className={`h-6 w-6 rounded-full border border-black/15 ${
              value === color
                ? "ring-2 ring-neutral-500 ring-offset-2 ring-offset-background"
                : ""
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <div className="flex items-center gap-1.5 pt-2">
        {customs.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${label} ${color}`}
            aria-pressed={value === color}
            onClick={() => onPick(color)}
            className={`h-6 w-6 rounded-[6px] border border-black/15 ${
              value === color
                ? "ring-2 ring-neutral-500 ring-offset-2 ring-offset-background"
                : ""
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
        <label
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] border border-dashed border-muted-foreground text-muted-foreground hover:bg-muted"
          title="Custom colour"
        >
          <Plus aria-hidden className="h-3.5 w-3.5" />
          <input
            type="color"
            aria-label="Custom colour"
            value={value}
            onChange={(event) => pickCustom(event.target.value)}
            className="absolute h-0 w-0 opacity-0"
          />
        </label>
      </div>
      {opacity !== undefined && onOpacity && (
        <div className="flex items-center gap-2 px-1 pt-2">
          <span className="text-[11px] text-muted-foreground">Opacity</span>
          <input
            type="range"
            min={0}
            max={100}
            value={opacity}
            aria-label={`${label} opacity`}
            onChange={(event) => onOpacity(Number(event.target.value))}
            style={{
              background: `linear-gradient(to right, ${value} ${opacity}%, #f5f5f5 ${opacity}%)`,
            }}
            className="h-1.5 w-32 appearance-none rounded-full ring-1 ring-inset ring-neutral-300 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-neutral-400 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-neutral-400 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow"
          />
          <span className="w-9 shrink-0 text-right text-[11px] text-foreground">
            {opacity}%
          </span>
        </div>
      )}
    </div>
  );
}

export default function DrawingPropsBar({
  drawing,
  style,
  locked,
  canDeleteLocked,
  onStyleChange,
  onDelete,
  onToggleLock,
  onOpenSettings,
  onOpenObjectTree,
  moreMenu,
}: DrawingPropsBarProps) {
  const current = drawing ?? null;
  const color = current?.color ?? style.color;
  const textColor = current?.textColor ?? current?.color ?? style.color;
  const width = current?.width ?? style.width;
  const dash = current?.dash ?? style.dash;
  const frozen = locked;
  const drawingLocked = current?.locked === true;
  const cannotEdit = frozen;
  const cannotDelete = (frozen || drawingLocked) && !canDeleteLocked;

  const dashPattern = DASHES.find((entry) => entry.id === dash)?.pattern ?? "";

  return (
    <div
      role="toolbar"
      aria-label={
        current
          ? `${getToolDefinition(current.type).label} settings`
          : "Drawing style"
      }
      className="pointer-events-auto flex items-center gap-0.5 rounded-lg border border-border bg-card px-1.5 py-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
    >
      <span aria-hidden className="cursor-grab px-1 text-muted-foreground/70">
        <GripVertical className="h-4 w-4" />
      </span>
      <ToolbarButton label="Object tree" onClick={onOpenObjectTree}>
        <LayoutGrid className="h-4 w-4" />
      </ToolbarButton>
      <Menu
        trigger={({ toggle }) => (
          <button
            type="button"
            title="Line colour"
            aria-label="Line colour"
            onClick={toggle}
            disabled={cannotEdit && current !== null}
            className="flex h-8 min-w-8 flex-col items-center justify-center gap-0.5 rounded-md px-2 text-foreground hover:bg-muted disabled:opacity-35"
          >
            <Brush className="h-4 w-4" />
            <span
              aria-hidden
              className="h-1 w-6 rounded-full"
              style={{ backgroundColor: color }}
            />
          </button>
        )}
      >
        {(close) => (
          <Swatches
            value={color}
            label="Line colour"
            onPick={(next) => {
              onStyleChange({ color: next });
              close();
            }}
            opacity={current ? (current.opacity ?? 100) : undefined}
            onOpacity={(next) => onStyleChange({ opacity: next })}
          />
        )}
      </Menu>
      {current?.text?.trim() ? (
        <Menu
          trigger={({ toggle }) => (
            <button
              type="button"
              title="Text colour"
              aria-label="Text colour"
              onClick={toggle}
              disabled={cannotEdit && current !== null}
              className="flex h-8 min-w-8 flex-col items-center justify-center gap-0.5 rounded-md px-2 text-foreground hover:bg-muted disabled:opacity-35"
            >
              <Type className="h-4 w-4" />
              <span
                aria-hidden
                className="h-1 w-6 rounded-full"
                style={{ backgroundColor: textColor }}
              />
            </button>
          )}
        >
          {(close) => (
            <Swatches
              value={textColor}
              label="Text colour"
              onPick={(next) => {
                onStyleChange({ textColor: next });
                close();
              }}
            />
          )}
        </Menu>
      ) : null}
      <Menu
        trigger={({ toggle }) => (
          <button
            type="button"
            title="Line width"
            aria-label={`Line width ${width}px`}
            onClick={toggle}
            disabled={cannotEdit && current !== null}
            className="flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] text-foreground hover:bg-muted disabled:opacity-35"
          >
            <span
              aria-hidden
              className="block w-5 rounded bg-foreground"
              style={{ height: Math.min(4, width) }}
            />
            {width}px
          </button>
        )}
      >
        {(close) => (
          <div className="w-max min-w-[140px] py-1">
            {[1, 2, 3, 4].map((option) => (
              <button
                key={option}
                type="button"
                role="menuitem"
                aria-label={`Line width ${option}px`}
                onClick={() => {
                  onStyleChange({ width: option });
                  close();
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-foreground hover:bg-muted"
              >
                <span
                  aria-hidden
                  className="block w-6 rounded bg-foreground"
                  style={{ height: option }}
                />
                {option}px
              </button>
            ))}
          </div>
        )}
      </Menu>
      <Menu
        trigger={({ toggle }) => (
          <button
            type="button"
            title="Line style"
            aria-label="Line style"
            onClick={toggle}
            disabled={cannotEdit && current !== null}
            className="flex h-8 items-center rounded-md px-2 text-foreground hover:bg-muted disabled:opacity-35"
          >
            <svg width="26" height="6" aria-hidden>
              <line
                x1="1"
                y1="3"
                x2="25"
                y2="3"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray={dashPattern}
              />
            </svg>
          </button>
        )}
      >
        {(close) => (
          <div className="w-max min-w-[140px] py-1">
            {DASHES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="menuitem"
                aria-label={`${entry.label} line`}
                onClick={() => {
                  onStyleChange({ dash: entry.id });
                  close();
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-foreground hover:bg-muted"
              >
                <svg width="26" height="6" aria-hidden>
                  <line
                    x1="1"
                    y1="3"
                    x2="25"
                    y2="3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={entry.pattern}
                  />
                </svg>
                {entry.label}
              </button>
            ))}
          </div>
        )}
      </Menu>
      {current && (
        <>
          <ToolbarButton label="Drawing settings" onClick={onOpenSettings}>
            <Hexagon className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label={drawingLocked ? "Unlock drawing" : "Lock drawing"}
            aria-pressed={drawingLocked}
            active={drawingLocked}
            disabled={frozen}
            onClick={onToggleLock}
          >
            {drawingLocked ? (
              <Lock className="h-4 w-4" />
            ) : (
              <LockOpen className="h-4 w-4" />
            )}
          </ToolbarButton>
          <ToolbarButton
            label="Delete (Del)"
            onClick={onDelete}
            disabled={cannotDelete}
          >
            <Trash2 className="h-4 w-4" />
          </ToolbarButton>
          <Menu
            trigger={({ toggle }) => (
              <ToolbarButton label="More drawing actions" onClick={toggle}>
                <span
                  aria-hidden
                  className="text-[16px] font-bold leading-none"
                >
                  ···
                </span>
              </ToolbarButton>
            )}
          >
            {(close) => moreMenu(close)}
          </Menu>
        </>
      )}
    </div>
  );
}

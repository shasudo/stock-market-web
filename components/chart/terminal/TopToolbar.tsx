"use client";

import { useState, type ReactNode } from "react";
import {
  Bell,
  BarChart3,
  Camera,
  Check,
  ChevronDown,
  Copy,
  FolderOpen,
  Fullscreen,
  LayoutTemplate,
  PanelRight,
  Pencil,
  Plus,
  Redo2,
  Rewind,
  Save,
  Search,
  Settings,
  Shrink,
  Star,
  Trash2,
  Undo2,
  Activity,
} from "lucide-react";
import { CHART_STYLES, type ChartStyle } from "@/lib/chart/chart-styles";
import {
  isChartTimeframe,
  timeframeLabel,
  timeframeShort,
  type ChartTimeframe,
} from "@/lib/market/chart-candles";
import type { SavedLayout, ScaleMode } from "./terminal-settings";
import { Divider, Menu, MenuItem, MenuLabel, ToolbarButton } from "./ui";

export const TIMEFRAME_OPTIONS: readonly {
  id: ChartTimeframe;
  short: string;
  label: string;
  group: "Minutes" | "Hours" | "Days";
}[] = [
  { id: "1", short: "1m", label: "1 minute", group: "Minutes" },
  { id: "2", short: "2m", label: "2 minutes", group: "Minutes" },
  { id: "3", short: "3m", label: "3 minutes", group: "Minutes" },
  { id: "5", short: "5m", label: "5 minutes", group: "Minutes" },
  { id: "10", short: "10m", label: "10 minutes", group: "Minutes" },
  { id: "15", short: "15m", label: "15 minutes", group: "Minutes" },
  { id: "20", short: "20m", label: "20 minutes", group: "Minutes" },
  { id: "30", short: "30m", label: "30 minutes", group: "Minutes" },
  { id: "45", short: "45m", label: "45 minutes", group: "Minutes" },
  { id: "75", short: "75m", label: "75 minutes", group: "Minutes" },
  { id: "60", short: "1h", label: "1 hour", group: "Hours" },
  { id: "120", short: "2h", label: "2 hours", group: "Hours" },
  { id: "180", short: "3h", label: "3 hours", group: "Hours" },
  { id: "240", short: "4h", label: "4 hours", group: "Hours" },
  { id: "D", short: "D", label: "1 day", group: "Days" },
  { id: "W", short: "W", label: "1 week", group: "Days" },
  { id: "M", short: "M", label: "1 month", group: "Days" },
  { id: "3M", short: "3M", label: "3 months", group: "Days" },
  { id: "6M", short: "6M", label: "6 months", group: "Days" },
  { id: "12M", short: "12M", label: "12 months", group: "Days" },
];

interface TopToolbarProps {
  readonly symbol: string;
  readonly timeframe: ChartTimeframe;
  readonly onTimeframe: (timeframe: ChartTimeframe) => void;
  readonly favoriteTimeframes: readonly ChartTimeframe[];
  readonly onToggleFavorite: (timeframe: ChartTimeframe) => void;
  readonly style: ChartStyle;
  readonly onStyle: (style: ChartStyle) => void;
  readonly onSearch: () => void;
  readonly onCompare: () => void;
  readonly onIndicators: () => void;
  readonly indicatorCount: number;
  readonly templateNames: readonly string[];
  readonly onSaveTemplate: (name: string) => void;
  readonly onApplyTemplate: (name: string) => void;
  readonly onDeleteTemplate: (name: string) => void;
  readonly alertCount: number;
  readonly onAlert: () => void;
  readonly replayActive: boolean;
  readonly onReplay: () => void;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly panelOpen: boolean;
  readonly onPanel: () => void;
  readonly layouts: readonly SavedLayout[];
  readonly activeLayoutName: string | null;
  readonly onSaveLayout: (name: string) => void;
  readonly onRenameLayout: (name: string) => void;
  readonly onCopyLayout: (name: string) => void;
  readonly onLoadLayout: (name: string) => void;
  readonly onDeleteLayout: (name: string) => void;
  readonly showGrid: boolean;
  readonly showVolume: boolean;
  readonly scaleMode: ScaleMode;
  readonly onToggle: (key: "showGrid" | "showVolume") => void;
  readonly onScaleMode: (mode: ScaleMode) => void;
  readonly onSettings: () => void;
  readonly fullscreen: boolean;
  readonly onFullscreen: () => void;
  readonly onScreenshot: () => void;
  readonly onTrade: () => void;
  readonly actions: ReactNode;
}

function NamePrompt({
  placeholder,
  onSubmit,
  defaultValue = "",
}: {
  readonly placeholder: string;
  readonly onSubmit: (name: string) => void;
  readonly defaultValue?: string;
}) {
  const [name, setName] = useState(defaultValue);
  return (
    <form
      className="flex items-center gap-1.5 px-3 py-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) {
          onSubmit(name.trim());
          setName("");
        }
      }}
    >
      <input
        value={name}
        maxLength={40}
        onChange={(event) => setName(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 rounded border border-border px-2 py-1 text-[13px] outline-none focus:border-primary"
      />
      <button
        type="submit"
        disabled={!name.trim()}
        className="rounded bg-primary px-2.5 py-1 text-[12px] font-semibold text-primary-foreground disabled:opacity-40"
      >
        Save
      </button>
    </form>
  );
}

const SCALE_OPTIONS: readonly { id: ScaleMode; label: string }[] = [
  { id: "auto", label: "Regular" },
  { id: "log", label: "Logarithmic" },
  { id: "percent", label: "Percentage" },
];

export default function TopToolbar(props: TopToolbarProps) {
  const [customMinutes, setCustomMinutes] = useState("");
  const [layoutPrompt, setLayoutPrompt] = useState<
    null | { mode: "save" | "rename" | "copy" }
  >(null);
  const [layoutListOpen, setLayoutListOpen] = useState(true);
  const preset = TIMEFRAME_OPTIONS.find(
    (option) => option.id === props.timeframe,
  );
  const timeframe = {
    label: preset?.label ?? timeframeLabel(props.timeframe),
    short: preset?.short ?? timeframeShort(props.timeframe),
  };
  const style = CHART_STYLES.find((option) => option.id === props.style)!;

  return (
    <header
      role="toolbar"
      aria-label="Chart toolbar"
      className="flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-card px-2"
    >
      <ToolbarButton
        id="chart-symbol-search"
        label="Search symbol (press /)"
        onClick={props.onSearch}
        className="gap-2 px-2.5 font-bold"
      >
        <Search className="h-4 w-4" />
        <span>{props.symbol}</span>
      </ToolbarButton>
      <ToolbarButton label="Compare or add a symbol" onClick={props.onCompare}>
        <Plus className="h-4 w-4" />
      </ToolbarButton>
      <Divider />

      {props.favoriteTimeframes.map((id) => {
        const option = TIMEFRAME_OPTIONS.find((entry) => entry.id === id);
        if (!option) return null;
        return (
          <ToolbarButton
            key={id}
            label={`Timeframe: ${option.label}`}
            onClick={() => props.onTimeframe(id)}
            className={`font-bold ${id === props.timeframe ? "text-primary" : ""}`}
          >
            {option.short}
          </ToolbarButton>
        );
      })}
      <Menu
        trigger={({ toggle }) => (
          <ToolbarButton
            label={`Timeframe: ${timeframe.label}`}
            onClick={toggle}
            className="font-bold"
          >
            {timeframe.short}
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </ToolbarButton>
        )}
      >
        {(close) => (
          <div className="w-56">
            {(["Minutes", "Hours", "Days"] as const).map((group) => (
              <div key={group}>
                <MenuLabel>{group}</MenuLabel>
                {TIMEFRAME_OPTIONS.filter(
                  (option) => option.group === group,
                ).map((option) => {
                  const favorite = props.favoriteTimeframes.includes(
                    option.id,
                  );
                  return (
                    <div key={option.id} className="flex items-center">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          props.onTimeframe(option.id);
                          close();
                        }}
                        className={`flex flex-1 items-center gap-2 px-3 py-1.5 text-left text-[13px] text-foreground hover:bg-muted ${
                          option.id === props.timeframe
                            ? "bg-primary/10 font-semibold text-primary"
                            : ""
                        }`}
                      >
                        {option.label}
                      </button>
                      <button
                        type="button"
                        title={
                          favorite
                            ? `Remove ${option.label} from favorites`
                            : `Pin ${option.label} to the toolbar`
                        }
                        aria-label={
                          favorite
                            ? `Remove ${option.label} from favorites`
                            : `Pin ${option.label} to the toolbar`
                        }
                        aria-pressed={favorite}
                        onClick={(event) => {
                          event.stopPropagation();
                          props.onToggleFavorite(option.id);
                        }}
                        className="mr-1 rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${favorite ? "fill-amber-400 text-amber-400" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
            <div>
              <MenuLabel>Custom</MenuLabel>
              <form
                className="flex items-center gap-1 px-3 py-1.5"
                onSubmit={(event) => {
                  event.preventDefault();
                  const raw = customMinutes.trim();
                  if (!isChartTimeframe(raw)) return;
                  props.onTimeframe(raw);
                  setCustomMinutes("");
                  close();
                }}
              >
                <input
                  value={customMinutes}
                  onChange={(event) => setCustomMinutes(event.target.value)}
                  inputMode="numeric"
                  placeholder="Minutes"
                  aria-label="Custom interval in minutes"
                  className="w-full min-w-0 rounded-md border border-border bg-card px-2 py-1 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-md bg-primary px-2 py-1 text-[13px] font-semibold text-primary-foreground hover:opacity-90"
                >
                  Add
                </button>
              </form>
            </div>
          </div>
        )}
      </Menu>
      <Divider />

      <Menu
        trigger={({ toggle }) => (
          <ToolbarButton
            id="chart-type-switch"
            label={`Chart type: ${style.label}`}
            onClick={toggle}
          >
            <BarChart3 className="h-4 w-4" />
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </ToolbarButton>
        )}
      >
        {(close) => (
          <div className="w-48">
            <MenuLabel>Chart type</MenuLabel>
            {CHART_STYLES.map((option) => (
              <MenuItem
                key={option.id}
                active={option.id === props.style}
                onClick={() => {
                  props.onStyle(option.id);
                  close();
                }}
              >
                {option.label}
              </MenuItem>
            ))}
          </div>
        )}
      </Menu>
      <Divider />

      <ToolbarButton
        id="chart-indicators-button"
        label="Indicators"
        onClick={props.onIndicators}
        className="gap-1.5"
      >
        <Activity className="h-4 w-4" />
        <span className="hidden md:inline">Indicators</span>
        {props.indicatorCount > 0 && (
          <span className="rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
            {props.indicatorCount}
          </span>
        )}
      </ToolbarButton>

      <Menu
        trigger={({ toggle }) => (
          <ToolbarButton label="Indicator templates" onClick={toggle}>
            <LayoutTemplate className="h-4 w-4" />
          </ToolbarButton>
        )}
      >
        {(close) => (
          <div className="w-60">
            <MenuLabel>Indicator templates</MenuLabel>
            {props.templateNames.length === 0 && (
              <p className="px-3 py-1.5 text-[12px] text-muted-foreground">
                Save your current indicators as a template.
              </p>
            )}
            {props.templateNames.map((name) => (
              <div key={name} className="flex items-center hover:bg-muted">
                <MenuItem
                  className="flex-1"
                  onClick={() => {
                    props.onApplyTemplate(name);
                    close();
                  }}
                >
                  <span className="truncate">{name}</span>
                </MenuItem>
                <button
                  type="button"
                  aria-label={`Delete template ${name}`}
                  onClick={() => props.onDeleteTemplate(name)}
                  className="mr-2 rounded p-1 text-muted-foreground hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <div className="mt-1 border-t border-border">
              <NamePrompt
                placeholder="Template name"
                onSubmit={(name) => {
                  props.onSaveTemplate(name);
                  close();
                }}
              />
            </div>
          </div>
        )}
      </Menu>
      <Divider />

      <ToolbarButton
        id="chart-alerts-button"
        label="Create alert"
        onClick={props.onAlert}
        className="gap-1.5"
      >
        <Bell className="h-4 w-4" />
        <span className="hidden md:inline">Alert</span>
        {props.alertCount > 0 && (
          <span className="rounded-full bg-warning px-1.5 text-[10px] font-bold text-primary-foreground">
            {props.alertCount}
          </span>
        )}
      </ToolbarButton>
      <ToolbarButton
        label="Bar replay"
        active={props.replayActive}
        onClick={props.onReplay}
        className="gap-1.5"
      >
        <Rewind className="h-4 w-4" />
        <span className="hidden md:inline">Replay</span>
      </ToolbarButton>
      <Divider />
      <ToolbarButton
        label="Undo (Ctrl+Z)"
        onClick={props.onUndo}
        disabled={!props.canUndo}
      >
        <Undo2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Redo (Ctrl+Shift+Z)"
        onClick={props.onRedo}
        disabled={!props.canRedo}
      >
        <Redo2 className="h-4 w-4" />
      </ToolbarButton>

      <span className="flex-1" />

      <ToolbarButton
        label={
          props.panelOpen ? "Hide watchlist panel" : "Show watchlist panel"
        }
        active={props.panelOpen}
        onClick={props.onPanel}
      >
        <PanelRight className="h-4 w-4" />
      </ToolbarButton>
      <Divider />

      <Menu
        align="right"
        trigger={({ toggle }) => (
          <ToolbarButton
            label="Layouts"
            onClick={toggle}
            className="gap-1.5 font-semibold"
          >
            <Save className="h-4 w-4" />
            <span className="hidden md:inline">Save</span>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </ToolbarButton>
        )}
      >
        {(close) => (
          <div className="w-64">
            <MenuItem
              onClick={() => {
                if (props.activeLayoutName) {
                  props.onSaveLayout(props.activeLayoutName);
                  setLayoutPrompt(null);
                  close();
                } else {
                  setLayoutPrompt({ mode: "save" });
                }
              }}
            >
              <Save className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              {props.activeLayoutName
                ? `Save layout "${props.activeLayoutName}"`
                : "Save layout"}
              <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-semibold text-muted-foreground">
                Ctrl+S
              </kbd>
            </MenuItem>
            <MenuItem
              disabled={!props.activeLayoutName}
              onClick={() => setLayoutPrompt({ mode: "rename" })}
            >
              <Pencil className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              Rename…
            </MenuItem>
            <MenuItem
              disabled={!props.activeLayoutName}
              onClick={() => setLayoutPrompt({ mode: "copy" })}
            >
              <Copy className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              Make a copy…
            </MenuItem>
            <MenuItem
              onClick={() => {
                setLayoutPrompt(null);
                setLayoutListOpen((open) => !open);
              }}
            >
              <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              Open layout…
            </MenuItem>
            {layoutPrompt && (
              <div className="border-t border-border">
                <NamePrompt
                  key={`${layoutPrompt.mode}-${props.activeLayoutName ?? "new"}`}
                  placeholder={
                    layoutPrompt.mode === "rename"
                      ? "New layout name"
                      : "Layout name"
                  }
                  defaultValue={
                    layoutPrompt.mode === "rename"
                      ? (props.activeLayoutName ?? "")
                      : layoutPrompt.mode === "copy"
                        ? `${props.activeLayoutName ?? "Layout"} copy`
                        : ""
                  }
                  onSubmit={(name) => {
                    if (layoutPrompt.mode === "rename") {
                      props.onRenameLayout(name);
                    } else if (layoutPrompt.mode === "copy") {
                      props.onCopyLayout(name);
                    } else {
                      props.onSaveLayout(name);
                    }
                    setLayoutPrompt(null);
                    close();
                  }}
                />
              </div>
            )}
            {layoutListOpen && (
              <>
                <MenuLabel>Saved layouts</MenuLabel>
                {props.layouts.length === 0 && (
                  <p className="px-3 py-1.5 text-[12px] text-muted-foreground">
                    Save the chart type, timeframe and view options.
                  </p>
                )}
                {props.layouts.map((layout) => (
                  <div
                    key={layout.name}
                    className="flex items-center hover:bg-muted"
                  >
                    <MenuItem
                      className="flex-1"
                      onClick={() => {
                        props.onLoadLayout(layout.name);
                        setLayoutPrompt(null);
                        close();
                      }}
                    >
                      <span className="truncate">
                        {layout.name === props.activeLayoutName ? (
                          <strong>{layout.name}</strong>
                        ) : (
                          layout.name
                        )}
                      </span>
                    </MenuItem>
                    <button
                      type="button"
                      aria-label={`Delete layout ${layout.name}`}
                      onClick={() => props.onDeleteLayout(layout.name)}
                      className="mr-2 rounded p-1 text-muted-foreground hover:text-error"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </Menu>

      <Menu
        align="right"
        trigger={({ toggle }) => (
          <ToolbarButton label="Chart settings" onClick={toggle}>
            <Settings className="h-4 w-4" />
          </ToolbarButton>
        )}
      >
        {(close) => (
          <div className="w-56">
            <MenuLabel>Appearance</MenuLabel>
            {(
              [
                ["showGrid", "Grid lines", props.showGrid],
                ["showVolume", "Volume", props.showVolume],
              ] as const
            ).map(([key, label, value]) => (
              <MenuItem
                key={key}
                onClick={() => props.onToggle(key)}
                role="menuitemcheckbox"
                aria-checked={value}
              >
                <span className="flex h-4 w-4 items-center justify-center">
                  {value && <Check className="h-4 w-4 text-primary" />}
                </span>
                {label}
              </MenuItem>
            ))}
            <MenuLabel>Price scale</MenuLabel>
            {SCALE_OPTIONS.map((option) => (
              <MenuItem
                key={option.id}
                active={props.scaleMode === option.id}
                onClick={() => props.onScaleMode(option.id)}
              >
                {option.label}
              </MenuItem>
            ))}
            <div className="mt-1 border-t border-border">
              <MenuItem
                onClick={() => {
                  props.onSettings();
                  close();
                }}
              >
                All settings…
              </MenuItem>
            </div>
          </div>
        )}
      </Menu>

      <ToolbarButton
        label={props.fullscreen ? "Exit full screen" : "Full screen"}
        onClick={props.onFullscreen}
      >
        {props.fullscreen ? (
          <Shrink className="h-4 w-4" />
        ) : (
          <Fullscreen className="h-4 w-4" />
        )}
      </ToolbarButton>
      <ToolbarButton label="Download chart image" onClick={props.onScreenshot}>
        <Camera className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Trade"
        onClick={props.onTrade}
        className="mx-1 rounded-md border border-border px-3 font-semibold hover:bg-muted"
      >
        Trade
      </ToolbarButton>
      <Divider />
      <div
        className="flex items-center"
        title="Trade, watchlist, notes and more"
      >
        {props.actions}
      </div>
    </header>
  );
}

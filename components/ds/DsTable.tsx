import * as React from "react";
import { cn } from "@/lib/utils";

export function DsTableContainer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="ds-table-container"
      className={cn(
        "w-full overflow-hidden rounded-[8px] border border-border bg-card shadow-[var(--card-shadow)]",
        className,
      )}
      {...props}
    />
  );
}

export function DsTableScroll({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="ds-table-scroll"
      className={cn("w-full overflow-x-auto", className)}
      {...props}
    />
  );
}

export function DsTable({
  className,
  compact = false,
  ...props
}: React.ComponentProps<"table"> & { compact?: boolean }) {
  return (
    <table
      data-slot="ds-table"
      className={cn(
        "w-full border-collapse text-left",
        compact ? "text-xs" : "text-[13px]",
        className,
      )}
      {...props}
    />
  );
}

export function DsTableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="ds-table-header"
      className={cn(
        "sticky top-0 z-10 border-b border-border bg-muted/70",
        className,
      )}
      {...props}
    />
  );
}

export function DsTableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody data-slot="ds-table-body" className={cn("divide-y divide-border", className)} {...props} />
  );
}

export function DsRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="ds-row"
      className={cn(
        "border-b border-border transition-colors last:border-b-0 even:bg-card odd:bg-muted/40 hover:bg-primary/[0.05]",
        className,
      )}
      {...props}
    />
  );
}

type Align = "left" | "right" | "center";

const alignClass: Record<Align, string> = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
};

export function DsHead({
  className,
  align = "left",
  compact = false,
  ...props
}: React.ComponentProps<"th"> & { align?: Align; compact?: boolean }) {
  return (
    <th
      scope="col"
      data-slot="ds-head"
      className={cn(
        "whitespace-nowrap align-middle font-semibold uppercase tracking-wider text-muted-foreground select-none",
        compact ? "px-2 py-1.5 text-[10px]" : "px-3.5 py-2.5 text-[11px]",
        alignClass[align],
        className,
      )}
      {...props}
    />
  );
}

export function DsCell({
  className,
  align = "left",
  compact = false,
  ...props
}: React.ComponentProps<"td"> & { align?: Align; compact?: boolean }) {
  return (
    <td
      data-slot="ds-cell"
      className={cn(
        "whitespace-nowrap align-middle font-normal text-foreground",
        compact ? "px-2 py-1 text-xs" : "px-3.5 py-2.5 text-[13px]",
        alignClass[align],
        className,
      )}
      {...props}
    />
  );
}

export function DsNumCell({
  className,
  align = "right",
  compact = false,
  ...props
}: React.ComponentProps<"td"> & { align?: Align; compact?: boolean }) {
  return (
    <td
      data-slot="ds-num-cell"
      className={cn(
        "whitespace-nowrap align-middle font-medium tabular-nums",
        compact ? "px-2 py-1 text-xs" : "px-3.5 py-2.5 text-[13px]",
        alignClass[align],
        className,
      )}
      {...props}
    />
  );
}

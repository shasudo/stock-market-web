import { relativeStrengthIndex } from "@/lib/technical/indicators";

export interface RsiCandle {
  readonly date: string;
  readonly high: number;
  readonly low: number;
  readonly close: number;
}

export type DivergenceDirection = "bullish" | "bearish";
export type DivergenceKind = "hidden" | "regular";

export interface SwingPivot {
  readonly index: number;
  readonly date: string;
  readonly price: number;
  readonly rsi: number;
}

export interface Divergence {
  readonly direction: DivergenceDirection;
  readonly kind: DivergenceKind;
  /** Earlier pivot of the pair. */
  readonly first: SwingPivot;
  /** Later (more recent) pivot of the pair. */
  readonly second: SwingPivot;
}

export interface DivergenceResult {
  /** Hidden divergences, newest first (at most 3). */
  readonly hidden: readonly Divergence[];
  /** Regular divergences, newest first (at most 3). */
  readonly regular: readonly Divergence[];
  /** The two newest hidden divergences share a direction. */
  readonly hasDoubleHidden: boolean;
}

export const EMPTY_DIVERGENCE_RESULT: DivergenceResult = {
  hidden: [],
  regular: [],
  hasDoubleHidden: false,
};

const RSI_PERIOD = 14;
const SWING_WINDOW = 3;
const MIN_PIVOT_GAP = 3;
const MAX_DIVERGENCES = 3;

/** Fractal swing pivots: index i is a pivot when it is the extreme of [i-w, i+w]. */
export function findSwingLows(
  values: readonly number[],
  window = SWING_WINDOW,
): number[] {
  const out: number[] = [];
  for (let i = window; i < values.length - window; i += 1) {
    const v = values[i];
    if (!Number.isFinite(v)) continue;
    let isMin = true;
    for (let j = i - window; j <= i + window; j += 1) {
      if (j !== i && values[j] <= v) {
        isMin = false;
        break;
      }
    }
    if (isMin) out.push(i);
  }
  return out;
}

export function findSwingHighs(
  values: readonly number[],
  window = SWING_WINDOW,
): number[] {
  const out: number[] = [];
  for (let i = window; i < values.length - window; i += 1) {
    const v = values[i];
    if (!Number.isFinite(v)) continue;
    let isMax = true;
    for (let j = i - window; j <= i + window; j += 1) {
      if (j !== i && values[j] >= v) {
        isMax = false;
        break;
      }
    }
    if (isMax) out.push(i);
  }
  return out;
}

function pairHiddenBullish(lows: readonly SwingPivot[]): Divergence[] {
  const out: Divergence[] = [];
  for (let k = 1; k < lows.length; k += 1) {
    const first = lows[k - 1];
    const second = lows[k];
    if (second.index - first.index < MIN_PIVOT_GAP) continue;
    // Hidden bullish: price makes a HIGHER low while RSI makes a LOWER low.
    if (second.price > first.price && second.rsi < first.rsi) {
      out.push({ direction: "bullish", kind: "hidden", first, second });
    }
  }
  return out;
}

function pairHiddenBearish(highs: readonly SwingPivot[]): Divergence[] {
  const out: Divergence[] = [];
  for (let k = 1; k < highs.length; k += 1) {
    const first = highs[k - 1];
    const second = highs[k];
    if (second.index - first.index < MIN_PIVOT_GAP) continue;
    // Hidden bearish: price makes a LOWER high while RSI makes a HIGHER high.
    if (second.price < first.price && second.rsi > first.rsi) {
      out.push({ direction: "bearish", kind: "hidden", first, second });
    }
  }
  return out;
}

function pairRegularBullish(lows: readonly SwingPivot[]): Divergence[] {
  const out: Divergence[] = [];
  for (let k = 1; k < lows.length; k += 1) {
    const first = lows[k - 1];
    const second = lows[k];
    if (second.index - first.index < MIN_PIVOT_GAP) continue;
    // Regular bullish: price makes a LOWER low while RSI makes a HIGHER low.
    if (second.price < first.price && second.rsi > first.rsi) {
      out.push({ direction: "bullish", kind: "regular", first, second });
    }
  }
  return out;
}

function pairRegularBearish(highs: readonly SwingPivot[]): Divergence[] {
  const out: Divergence[] = [];
  for (let k = 1; k < highs.length; k += 1) {
    const first = highs[k - 1];
    const second = highs[k];
    if (second.index - first.index < MIN_PIVOT_GAP) continue;
    // Regular bearish: price makes a HIGHER high while RSI makes a LOWER high.
    if (second.price > first.price && second.rsi < first.rsi) {
      out.push({ direction: "bearish", kind: "regular", first, second });
    }
  }
  return out;
}

function newestFirst(divergences: Divergence[]): Divergence[] {
  return [...divergences]
    .sort((a, b) => b.second.index - a.second.index)
    .slice(0, MAX_DIVERGENCES);
}

/**
 * Detect RSI divergences from daily candles (oldest first). Needs at least
 * ~30 candles for a warmed-up RSI(14) plus room for two swing pivots.
 */
export function detectDivergences(candles: readonly RsiCandle[]): DivergenceResult {
  if (candles.length < 30) return EMPTY_DIVERGENCE_RESULT;
  const closes = candles.map((c) => c.close);
  const rsi = relativeStrengthIndex(closes, RSI_PERIOD);
  const lows = candles.map((c) => c.low);
  const highs = candles.map((c) => c.high);

  const lowIdx = findSwingLows(lows);
  const highIdx = findSwingHighs(highs);

  const lowPivots: SwingPivot[] = [];
  for (const i of lowIdx) {
    const r = rsi[i];
    if (r === null || r === undefined || !Number.isFinite(r)) continue;
    lowPivots.push({ index: i, date: candles[i].date, price: lows[i], rsi: r });
  }
  const highPivots: SwingPivot[] = [];
  for (const i of highIdx) {
    const r = rsi[i];
    if (r === null || r === undefined || !Number.isFinite(r)) continue;
    highPivots.push({ index: i, date: candles[i].date, price: highs[i], rsi: r });
  }

  const hidden = newestFirst([...pairHiddenBullish(lowPivots), ...pairHiddenBearish(highPivots)]);
  const regular = newestFirst([...pairRegularBullish(lowPivots), ...pairRegularBearish(highPivots)]);
  const hasDoubleHidden =
    hidden.length >= 2 && hidden[0].direction === hidden[1].direction;

  return { hidden, regular, hasDoubleHidden };
}

/** Newest divergence direction (hidden first, else regular), if any. */
export function newestDirection(result: DivergenceResult): DivergenceDirection | null {
  const hiddenNewest = result.hidden[0];
  if (hiddenNewest) return hiddenNewest.direction;
  const regularNewest = result.regular[0];
  if (regularNewest) return regularNewest.direction;
  return null;
}

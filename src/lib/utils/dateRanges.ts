/**
 * Shared date-range presets used by Dashboard, Sales, Calls, Activity, Reports.
 * All times in IST-agnostic local time; pages convert to ms when querying Firestore.
 */

import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subDays,
  subMonths,
  addMonths,
  addDays,
  differenceInCalendarDays,
  isSameDay,
  format,
} from 'date-fns';

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_7_days'
  | 'this_month'
  | 'last_30_days'
  | 'last_month'
  | 'this_fy'
  | 'custom';

export interface DateRange {
  start: Date;
  end: Date;
  label: string;
}

export const PRESET_LABELS: Record<Exclude<DateRangePreset, 'custom'>, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  last_7_days: 'Last 7 Days',
  this_month: 'This Month',
  last_30_days: 'Last 30 Days',
  last_month: 'Last Month',
  this_fy: 'This Financial Year',
};

export function rangeFromPreset(
  preset: Exclude<DateRangePreset, 'custom'>,
  now: Date = new Date(),
): DateRange {
  switch (preset) {
    case 'today':
      return { start: startOfDay(now), end: endOfDay(now), label: 'Today' };
    case 'yesterday': {
      const y = subDays(now, 1);
      return { start: startOfDay(y), end: endOfDay(y), label: 'Yesterday' };
    }
    case 'this_week':
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
        label: 'This week',
      };
    case 'last_7_days':
      return { start: startOfDay(subDays(now, 6)), end: endOfDay(now), label: 'Last 7 days' };
    case 'this_month':
      return { start: startOfMonth(now), end: endOfMonth(now), label: 'This month' };
    case 'last_30_days':
      return {
        start: startOfDay(subDays(now, 29)),
        end: endOfDay(now),
        label: 'Last 30 days',
      };
    case 'last_month': {
      const lm = subMonths(now, 1);
      return { start: startOfMonth(lm), end: endOfMonth(lm), label: 'Last month' };
    }
    case 'this_fy': {
      // Indian financial year: 1 April – 31 March.
      const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      const start = new Date(fyStartYear, 3, 1);
      return {
        start,
        end: endOfDay(new Date(fyStartYear + 1, 2, 31)),
        label: `FY ${fyStartYear}–${String(fyStartYear + 1).slice(2)}`,
      };
    }
  }
}

/** Whole calendar month. `month` is 0-based (0 = January). */
export function rangeFromMonth(year: number, month: number): DateRange {
  const start = new Date(year, month, 1);
  return { start, end: endOfMonth(start), label: format(start, 'MMMM yyyy') };
}

/** Inclusive custom range from two calendar days. */
export function rangeFromDays(from: Date, to: Date): DateRange {
  const [a, b] = from <= to ? [from, to] : [to, from];
  const start = startOfDay(a);
  const end = endOfDay(b);
  return { start, end, label: isSameDay(a, b) ? format(a, 'd MMM yyyy') : formatRangeLabel({ start, end, label: '' }) };
}

/** True when the range covers exactly one calendar month. */
export function isWholeMonth(r: DateRange): boolean {
  return (
    r.start.getTime() === startOfMonth(r.start).getTime() &&
    isSameDay(r.end, endOfMonth(r.start))
  );
}

/**
 * The period to compare against: the previous calendar month for a whole
 * month, otherwise the same number of days immediately before.
 */
export function previousPeriod(r: DateRange): DateRange {
  if (isWholeMonth(r)) {
    const prev = subMonths(r.start, 1);
    return rangeFromMonth(prev.getFullYear(), prev.getMonth());
  }
  const days = differenceInCalendarDays(r.end, r.start) + 1;
  const start = startOfDay(subDays(r.start, days));
  const end = endOfDay(subDays(r.start, 1));
  return { start, end, label: formatRangeLabel({ start, end, label: '' }) };
}

/** Shift a range one step back (-1) or forward (+1): by month for whole months, else by its length. */
export function shiftRange(r: DateRange, direction: -1 | 1): DateRange {
  if (isWholeMonth(r)) {
    const m = addMonths(r.start, direction);
    return rangeFromMonth(m.getFullYear(), m.getMonth());
  }
  const days = differenceInCalendarDays(r.end, r.start) + 1;
  return rangeFromDays(addDays(r.start, days * direction), addDays(r.end, days * direction));
}

/** Compact key for file names, e.g. 2026-12 or 2026-12-01_2026-12-15. */
export function rangeFileKey(r: DateRange): string {
  if (isWholeMonth(r)) return format(r.start, 'yyyy-MM');
  const a = format(r.start, 'yyyy-MM-dd');
  const b = format(r.end, 'yyyy-MM-dd');
  return a === b ? a : `${a}_${b}`;
}

/** Signed % change from `previous` to `current`; null when there is no baseline. */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/** Parse a value that might be a Firestore Timestamp, ISO string, Date, or ms number. */
export function toDateSafe(value: unknown): Date | null {
  if (value == null) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'object' && value !== null) {
    const v = value as { toDate?: () => Date; seconds?: number; _seconds?: number };
    if (typeof v.toDate === 'function') {
      try {
        return v.toDate();
      } catch {
        return null;
      }
    }
    const s = v.seconds ?? v._seconds;
    if (typeof s === 'number') return new Date(s * 1000);
  }
  return null;
}

export function inRange(value: unknown, range: DateRange | null): boolean {
  if (!range) return true;
  const d = toDateSafe(value);
  if (!d) return false;
  return d >= range.start && d <= range.end;
}

export function formatRangeLabel(r: DateRange): string {
  return `${format(r.start, 'd MMM yyyy')} – ${format(r.end, 'd MMM yyyy')}`;
}

export function formatINR(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '0';
  return new Intl.NumberFormat('en-IN').format(value);
}

/** Short Indian-style amount for tight spaces: ₹950, ₹12.4k, ₹3.2L, ₹1.1Cr. */
export function formatCompactINR(value: number | null | undefined): string {
  const v = Number(value) || 0;
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  const trim = (n: number) => (n >= 100 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ''));
  if (abs >= 1e7) return `${sign}₹${trim(abs / 1e7)}Cr`;
  if (abs >= 1e5) return `${sign}₹${trim(abs / 1e5)}L`;
  if (abs >= 1e3) return `${sign}₹${trim(abs / 1e3)}k`;
  return `${sign}₹${Math.round(abs)}`;
}

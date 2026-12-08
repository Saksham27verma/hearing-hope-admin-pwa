'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  PRESET_LABELS,
  formatRangeLabel,
  isWholeMonth,
  rangeFromDays,
  rangeFromMonth,
  rangeFromPreset,
  shiftRange,
  type DateRange,
  type DateRangePreset,
} from '@/lib/utils/dateRanges';

export type PresetKey = Exclude<DateRangePreset, 'custom'>;

/** What the person picked — kept separate from the resolved dates so "This Month" stays current. */
export type DateRangeSelection =
  | { kind: 'preset'; preset: PresetKey }
  | { kind: 'month'; year: number; month: number }
  | { kind: 'custom'; from: string; to: string };

export interface ResolvedDateRange extends DateRange {
  /** Short title for buttons, e.g. "December 2026" or "This Week". */
  title: string;
  /** Exact dates, e.g. "1 Dec 2026 – 31 Dec 2026". */
  detail: string;
}

/** Shared between Sales & Financials and Reports so a chosen month carries across. */
export const DATE_RANGE_STORAGE_KEY = 'hope-admin-date-range';

const DEFAULT_SELECTION: DateRangeSelection = { kind: 'preset', preset: 'this_month' };

const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export function resolveSelection(sel: DateRangeSelection, now: Date = new Date()): ResolvedDateRange {
  let range: DateRange;
  let title: string;
  if (sel.kind === 'preset') {
    range = rangeFromPreset(sel.preset, now);
    title = sel.preset === 'this_fy' ? range.label : PRESET_LABELS[sel.preset];
  } else if (sel.kind === 'month') {
    range = rangeFromMonth(sel.year, sel.month);
    title = range.label;
  } else {
    range = rangeFromDays(parseDay(sel.from), parseDay(sel.to));
    title = range.label;
  }
  return { ...range, title, detail: formatRangeLabel(range) };
}

/** Turn any concrete range back into a selection (month when it is a whole month). */
export function selectionFromRange(r: DateRange): DateRangeSelection {
  if (isWholeMonth(r)) return { kind: 'month', year: r.start.getFullYear(), month: r.start.getMonth() };
  return { kind: 'custom', from: format(r.start, 'yyyy-MM-dd'), to: format(r.end, 'yyyy-MM-dd') };
}

export function shiftSelection(sel: DateRangeSelection, direction: -1 | 1): DateRangeSelection {
  return selectionFromRange(shiftRange(resolveSelection(sel), direction));
}

function isValidSelection(v: unknown): v is DateRangeSelection {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  if (s.kind === 'preset') return typeof s.preset === 'string' && s.preset in PRESET_LABELS;
  if (s.kind === 'month') return Number.isInteger(s.year) && Number.isInteger(s.month);
  if (s.kind === 'custom') return typeof s.from === 'string' && typeof s.to === 'string';
  return false;
}

/** Selected date range, remembered in localStorage across pages and visits. */
export function useDateRangeSelection(initial: DateRangeSelection = DEFAULT_SELECTION) {
  const [selection, setSelectionState] = useState<DateRangeSelection>(initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DATE_RANGE_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (isValidSelection(parsed)) setSelectionState(parsed);
    } catch {
      /* ignore bad stored value */
    }
  }, []);

  const setSelection = useCallback((next: DateRangeSelection) => {
    setSelectionState(next);
    try {
      localStorage.setItem(DATE_RANGE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const range = useMemo(() => resolveSelection(selection), [selection]);
  return { selection, setSelection, range };
}

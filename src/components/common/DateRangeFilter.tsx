'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Button, ButtonBase, Divider, IconButton, Popover, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { format } from 'date-fns';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  resolveSelection,
  shiftSelection,
  type DateRangeSelection,
  type PresetKey,
} from '@/lib/hooks/useDateRangeSelection';
import { PRESET_LABELS, formatCompactINR } from '@/lib/utils/dateRanges';

const QUICK_PRESETS: PresetKey[] = [
  'today',
  'yesterday',
  'this_week',
  'last_7_days',
  'this_month',
  'last_month',
  'last_30_days',
  'this_fy',
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface DateRangeFilterProps {
  value: DateRangeSelection;
  onChange: (next: DateRangeSelection) => void;
  /** Optional totals keyed `yyyy-MM`, shown under each month so busy months stand out. */
  monthTotals?: Record<string, number>;
  /** Hide the exact-dates line under the button (when the page shows it elsewhere). */
  hideDetail?: boolean;
  /** `month` shows only the month grid — for compact widgets that always show a whole month. */
  mode?: 'full' | 'month';
  /** Smaller button for use inside a card header. */
  size?: 'medium' | 'small';
}

/**
 * Date range control: step back/forward, quick presets, a month grid and a
 * custom From/To range — all in one popover anchored to a pop-up button.
 */
export default function DateRangeFilter({
  value,
  onChange,
  monthTotals,
  hideDetail = false,
  mode = 'full',
  size = 'medium',
}: DateRangeFilterProps) {
  const monthOnly = mode === 'month';
  const theme = useTheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const resolved = useMemo(() => resolveSelection(value), [value]);
  const now = new Date();
  const [year, setYear] = useState(resolved.start.getFullYear());
  const [from, setFrom] = useState(format(resolved.start, 'yyyy-MM-dd'));
  const [to, setTo] = useState(format(resolved.end > now ? now : resolved.end, 'yyyy-MM-dd'));

  // Re-sync the popover's inputs to the current selection each time it opens.
  useEffect(() => {
    if (!anchor) return;
    setYear(resolved.start.getFullYear());
    setFrom(format(resolved.start, 'yyyy-MM-dd'));
    setTo(format(resolved.end > new Date() ? new Date() : resolved.end, 'yyyy-MM-dd'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);

  const nextDisabled = useMemo(() => resolveSelection(shiftSelection(value, 1)).start > now, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (next: DateRangeSelection) => {
    onChange(next);
    setAnchor(null);
  };

  const selectedMonthKey =
    value.kind === 'month'
      ? `${value.year}-${value.month}`
      : value.kind === 'preset' && (value.preset === 'this_month' || value.preset === 'last_month')
        ? `${resolved.start.getFullYear()}-${resolved.start.getMonth()}`
        : null;

  const customInvalid = !from || !to || from > to;
  const thisYear = now.getFullYear();
  const isLight = theme.palette.mode === 'light';

  const sectionLabel = (text: string) => (
    <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary', mb: 1 }}>{text}</Typography>
  );

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <Tooltip title="Previous period">
          <IconButton size="small" aria-label="Previous period" onClick={() => onChange(shiftSelection(value, -1))}>
            <ChevronLeft size={18} />
          </IconButton>
        </Tooltip>
        <Button
          onClick={(e) => setAnchor(e.currentTarget)}
          aria-haspopup="dialog"
          aria-expanded={!!anchor}
          size={size}
          startIcon={<CalendarDays size={size === 'small' ? 14 : 16} />}
          endIcon={<ChevronDown size={size === 'small' ? 14 : 16} />}
          aria-label={monthOnly ? `Month: ${resolved.title}. Choose month` : `Date range: ${resolved.title}. Choose range`}
          sx={{
            color: 'text.primary',
            bgcolor: isLight ? 'rgba(118,118,128,0.12)' : 'rgba(118,118,128,0.24)',
            '&:hover': { bgcolor: isLight ? 'rgba(118,118,128,0.18)' : 'rgba(118,118,128,0.32)' },
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          {resolved.title}
        </Button>
        <Tooltip title="Next period">
          <span>
            <IconButton
              size="small"
              aria-label="Next period"
              disabled={nextDisabled}
              onClick={() => onChange(shiftSelection(value, 1))}
            >
              <ChevronRight size={18} />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
      {!hideDetail && !monthOnly && (
        <Typography variant="caption" color="text.secondary" className="hh-tabular" sx={{ display: 'block', mt: 0.5, pl: 5 }}>
          {resolved.detail}
        </Typography>
      )}

      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': monthOnly ? 'Choose month' : 'Choose date range',
            sx: { width: 'min(360px, calc(100vw - 24px))', mt: 0.75, borderRadius: '14px', p: 2 },
          } as object,
        }}
      >
        {!monthOnly && (
          <>
        {sectionLabel('Quick Ranges')}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}>
          {QUICK_PRESETS.map((p) => {
            const active = value.kind === 'preset' && value.preset === p;
            return (
              <Button
                key={p}
                size="small"
                onClick={() => pick({ kind: 'preset', preset: p })}
                aria-pressed={active}
                sx={{
                  justifyContent: 'flex-start',
                  fontWeight: active ? 600 : 500,
                  color: active ? 'primary.contrastText' : 'text.primary',
                  bgcolor: active ? 'primary.main' : 'action.hover',
                  '&:hover': { bgcolor: active ? 'primary.dark' : isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)' },
                }}
              >
                {PRESET_LABELS[p]}
              </Button>
            );
          })}
        </Box>

        <Divider sx={{ my: 2 }} />
          </>
        )}

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>Months</Typography>
          <Stack direction="row" alignItems="center" spacing={0.25}>
            <IconButton size="small" aria-label="Previous year" onClick={() => setYear((y) => y - 1)}>
              <ChevronLeft size={16} />
            </IconButton>
            <Typography className="hh-tabular" sx={{ fontWeight: 600, fontSize: 15, minWidth: 40, textAlign: 'center' }}>
              {year}
            </Typography>
            <IconButton size="small" aria-label="Next year" disabled={year >= thisYear} onClick={() => setYear((y) => y + 1)}>
              <ChevronRight size={16} />
            </IconButton>
          </Stack>
        </Stack>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0.75 }}>
          {MONTHS.map((m, idx) => {
            const future = year > thisYear || (year === thisYear && idx > now.getMonth());
            const selected = selectedMonthKey === `${year}-${idx}`;
            const total = monthTotals?.[`${year}-${String(idx + 1).padStart(2, '0')}`];
            return (
              <ButtonBase
                key={m}
                disabled={future}
                onClick={() => pick({ kind: 'month', year, month: idx })}
                aria-pressed={selected}
                aria-label={`${format(new Date(year, idx, 1), 'MMMM yyyy')}${total ? `, sales ${formatCompactINR(total)}` : ''}`}
                sx={{
                  flexDirection: 'column',
                  py: 0.75,
                  minHeight: 48,
                  borderRadius: '10px',
                  opacity: future ? 0.35 : 1,
                  bgcolor: selected ? 'primary.main' : 'transparent',
                  color: selected ? 'primary.contrastText' : 'text.primary',
                  border: `0.5px solid ${selected ? 'transparent' : theme.palette.divider}`,
                  '&:hover': { bgcolor: selected ? 'primary.dark' : 'action.hover' },
                }}
              >
                <Typography component="span" sx={{ fontSize: 14, fontWeight: selected ? 600 : 500, lineHeight: 1.2 }}>
                  {m}
                </Typography>
                {monthTotals && !future && (
                  <Typography
                    component="span"
                    className="hh-tabular"
                    sx={{
                      fontSize: 11,
                      lineHeight: 1.3,
                      color: selected ? alpha(theme.palette.primary.contrastText, 0.85) : 'text.secondary',
                    }}
                  >
                    {total ? formatCompactINR(total) : '—'}
                  </Typography>
                )}
              </ButtonBase>
            );
          })}
        </Box>

        {!monthOnly && (
          <>
        <Divider sx={{ my: 2 }} />

        {sectionLabel('Custom Range')}
        <Stack direction="row" spacing={1}>
          <TextField
            label="From"
            type="date"
            size="small"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: to || undefined }}
            fullWidth
          />
          <TextField
            label="To"
            type="date"
            size="small"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ min: from || undefined }}
            fullWidth
          />
        </Stack>
        {from && to && from > to && (
          <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.75 }}>
            The start date must be on or before the end date.
          </Typography>
        )}
        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 1.5 }}
          disabled={customInvalid}
          onClick={() => pick({ kind: 'custom', from, to })}
        >
          Show This Range
        </Button>
          </>
        )}
      </Popover>
    </Box>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { Box, Card, CardContent, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { addDays, differenceInCalendarDays, format, startOfMonth, subMonths } from 'date-fns';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { NormalizedSaleRow } from '@/lib/reports/sales';
import { getSaleDate, getSaleTotal } from '@/lib/utils/analytics';
import { formatCompactINR, formatINR, type DateRange } from '@/lib/utils/dateRanges';

type TrendMode = 'month' | 'day';

interface Bucket {
  key: string;
  label: string;
  fullLabel: string;
  sales: number;
  invoices: number;
  inRange: boolean;
  year: number;
  month: number;
}

/** yyyy-MM → total, for every month that has sales. */
export function monthlyTotals(rows: NormalizedSaleRow[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const d = getSaleDate(r);
    if (!d) continue;
    const key = format(d, 'yyyy-MM');
    out[key] = (out[key] || 0) + getSaleTotal(r);
  }
  return out;
}

const MAX_DAY_BUCKETS = 92;

interface SalesTrendCardProps {
  /** Invoice rows with every filter applied except the date range. */
  rows: NormalizedSaleRow[];
  range: DateRange;
  onSelectMonth: (year: number, month: number) => void;
}

/**
 * Twelve-month bar chart (tap a bar to open that month) or a day-by-day view
 * of the selected range. Bars inside the selected range use the accent; the
 * rest stay gray so the chosen period reads at a glance.
 */
export default function SalesTrendCard({ rows, range, onSelectMonth }: SalesTrendCardProps) {
  const theme = useTheme();
  const days = differenceInCalendarDays(range.end, range.start) + 1;
  const dayAvailable = days > 1 && days <= MAX_DAY_BUCKETS;
  const [mode, setMode] = useState<TrendMode>('month');
  const effectiveMode: TrendMode = mode === 'day' && dayAvailable ? 'day' : 'month';

  const buckets = useMemo<Bucket[]>(() => {
    if (effectiveMode === 'day') {
      const seed: Bucket[] = Array.from({ length: days }, (_, i) => {
        const d = addDays(range.start, i);
        return {
          key: format(d, 'yyyy-MM-dd'),
          label: format(d, days > 31 ? 'd/M' : 'd'),
          fullLabel: format(d, 'EEE, d MMM yyyy'),
          sales: 0,
          invoices: 0,
          inRange: true,
          year: d.getFullYear(),
          month: d.getMonth(),
        };
      });
      const byKey = new Map(seed.map((b) => [b.key, b]));
      for (const r of rows) {
        const d = getSaleDate(r);
        if (!d) continue;
        const b = byKey.get(format(d, 'yyyy-MM-dd'));
        if (b) {
          b.sales += getSaleTotal(r);
          b.invoices += 1;
        }
      }
      return seed;
    }

    // Twelve months ending with the selected range's last month (or this month).
    const endMonth = startOfMonth(range.end > new Date() ? new Date() : range.end);
    const seed: Bucket[] = Array.from({ length: 12 }, (_, i) => {
      const m = subMonths(endMonth, 11 - i);
      const monthEnd = new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59, 59);
      return {
        key: format(m, 'yyyy-MM'),
        label: format(m, 'MMM'),
        fullLabel: format(m, 'MMMM yyyy'),
        sales: 0,
        invoices: 0,
        inRange: m <= range.end && monthEnd >= range.start,
        year: m.getFullYear(),
        month: m.getMonth(),
      };
    });
    const byKey = new Map(seed.map((b) => [b.key, b]));
    for (const r of rows) {
      const d = getSaleDate(r);
      if (!d) continue;
      const b = byKey.get(format(d, 'yyyy-MM'));
      if (b) {
        b.sales += getSaleTotal(r);
        b.invoices += 1;
      }
    }
    return seed;
  }, [rows, range, effectiveMode, days]);

  const best = buckets.reduce<Bucket | null>((top, b) => (b.sales > (top?.sales ?? 0) ? b : top), null);
  const average = buckets.length ? buckets.reduce((s, b) => s + b.sales, 0) / buckets.length : 0;
  const gray = theme.palette.mode === 'light' ? '#D1D1D6' : '#48484A';

  return (
    <Card>
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={1.5} sx={{ mb: 1.5 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <TrendingUp size={18} color={theme.palette.text.secondary} aria-hidden />
            <Box>
              <Typography component="h2" sx={{ fontWeight: 600, fontSize: 17 }}>
                {effectiveMode === 'month' ? 'Monthly Sales' : 'Daily Sales'}
              </Typography>
              <Typography variant="caption" color="text.secondary" className="hh-tabular" component="p">
                {best && best.sales > 0
                  ? `Best ${effectiveMode === 'month' ? 'month' : 'day'}: ${best.fullLabel} · ${formatINR(best.sales)} · Average ${formatINR(average)}`
                  : 'No sales in this period'}
              </Typography>
            </Box>
          </Stack>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={effectiveMode}
            onChange={(_e, v: TrendMode | null) => v && setMode(v)}
            aria-label="Chart period"
            sx={{
              p: '2px',
              borderRadius: '9px',
              bgcolor: 'action.hover',
              alignSelf: { xs: 'stretch', sm: 'auto' },
              '& .MuiToggleButtonGroup-grouped': {
                border: 0,
                borderRadius: '7px !important',
                px: 1.75,
                py: 0.4,
                flex: { xs: 1, sm: 'none' },
                fontSize: 13,
                color: 'text.primary',
                '&.Mui-selected, &.Mui-selected:hover': {
                  bgcolor: theme.palette.mode === 'light' ? 'background.paper' : '#636366',
                  color: 'text.primary',
                  fontWeight: 600,
                  boxShadow: theme.palette.mode === 'light' ? '0 1px 3px rgba(0,0,0,0.12)' : 'none',
                },
              },
            }}
          >
            <ToggleButton value="month">Last 12 Months</ToggleButton>
            <ToggleButton value="day" disabled={!dayAvailable}>
              Day by Day
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Box sx={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={theme.palette.divider} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval={effectiveMode === 'day' && days > 16 ? 'preserveStartEnd' : 0}
                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
              />
              <YAxis
                width={52}
                allowDecimals={false}
                domain={[0, (dataMax: number) => (dataMax > 0 ? dataMax : 100000)]}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => formatCompactINR(Number(v))}
                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
              />
              <Tooltip
                cursor={{ fill: theme.palette.action.hover }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const b = payload[0].payload as Bucket;
                  return (
                    <Box sx={{ bgcolor: 'background.paper', borderRadius: '10px', px: 1.5, py: 1, boxShadow: 3 }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{b.fullLabel}</Typography>
                      <Typography className="hh-tabular" sx={{ fontSize: 13 }}>
                        {formatINR(b.sales)} · {b.invoices} invoice{b.invoices === 1 ? '' : 's'}
                      </Typography>
                      {effectiveMode === 'month' && (
                        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Click to open this month</Typography>
                      )}
                    </Box>
                  );
                }}
              />
              <Bar
                dataKey="sales"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
                cursor={effectiveMode === 'month' ? 'pointer' : undefined}
                onClick={(data: unknown) => {
                  if (effectiveMode !== 'month') return;
                  const b = (data as { payload?: Bucket })?.payload;
                  if (b) onSelectMonth(b.year, b.month);
                }}
              >
                {buckets.map((b) => (
                  <Cell key={b.key} fill={b.inRange ? theme.palette.primary.main : gray} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}

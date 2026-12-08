'use client';

import { Card, CardContent, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  /** Signal colour for the delta only; the tile itself stays neutral. */
  tone?: 'primary' | 'success' | 'warning' | 'info';
  delta?: string;
}

/**
 * Metric tile: label, value, context line. Neutral by default so colour keeps
 * a single meaning (status), per HIG › Color "Avoid using the same color to
 * mean different things."
 */
export default function KpiCard({ title, value, subtitle, icon: Icon, tone = 'primary', delta }: KpiCardProps) {
  const theme = useTheme();
  const signal =
    tone === 'success'
      ? theme.palette.success.main
      : tone === 'warning'
        ? theme.palette.warning.main
        : tone === 'info'
          ? theme.palette.info.main
          : theme.palette.primary.main;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Icon size={15} color={theme.palette.text.secondary} aria-hidden />
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }} noWrap>
            {title}
          </Typography>
        </Stack>
        <Typography className="hh-tabular" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 700, lineHeight: 1.15, mt: 0.75 }} noWrap>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
            {subtitle}
          </Typography>
        )}
        {delta && (
          <Typography className="hh-tabular" sx={{ mt: 1, fontSize: 13, fontWeight: 600, color: signal }}>
            {delta}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

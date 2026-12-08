'use client';

import { Box, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { format } from 'date-fns';
import { PRIMARY_ORANGE } from '@/theme/theme';

interface DashboardHeroProps {
  greeting: string;
  firstName: string;
  now: Date;
  monthLabel: string;
}

/**
 * Large-title page header. Sits directly on the canvas (no card), with the
 * date as a quiet eyebrow and one "Live" status — the dashboard's signature:
 * this screen updates as staff work in the CRM.
 */
export default function DashboardHero({ greeting, firstName, now, monthLabel }: DashboardHeroProps) {
  const theme = useTheme();
  // Over the phone colour wash, light-mode secondary text uses a deeper gray to keep ≥4.5:1.
  const secondary = {
    color: 'text.secondary',
    ...(theme.palette.mode === 'light' ? { [theme.breakpoints.down('md')]: { color: '#55555A' } } : {}),
  };
  return (
    <Box component="header" sx={{ pt: { xs: 0.5, md: 1 }, pb: 0.5 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 600, ...secondary }}>
          {format(now, 'EEEE, d MMMM')}
        </Typography>
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.6}
          role="status"
          aria-label="Live: this dashboard updates in real time"
          sx={{
            px: 1,
            height: 22,
            borderRadius: 999,
            bgcolor: 'action.hover',
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: PRIMARY_ORANGE,
              animation: 'hh-pulse 2s ease-in-out infinite',
            }}
          />
          <Typography component="span" sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>
            Live
          </Typography>
        </Stack>
      </Stack>
      <Typography component="h2" variant="h1" sx={{ fontSize: { xs: 30, md: 34 } }}>
        {greeting}, {firstName}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: 15, ...secondary }}>
        Month to date covers {monthLabel}.
      </Typography>
    </Box>
  );
}

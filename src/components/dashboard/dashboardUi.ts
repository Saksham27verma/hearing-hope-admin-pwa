import type { Theme } from '@mui/material/styles';

/** Card corner radius in theme units (× shape.borderRadius 12 = 14 px-ish). */
export const DASHBOARD_CARD_RADIUS = 1.2;

/**
 * Page canvas. The grouped background comes from the theme, so the dashboard
 * no longer paints its own gradient behind the content.
 */
export function dashboardPageBackground(_theme: Theme) {
  return {
    minHeight: '100%',
    position: 'relative',
    zIndex: 1,
  } as const;
}

/** Inset-grouped card: plain surface on the grouped canvas, no border or shadow. */
export function dashboardCardSx(theme: Theme, _accent?: string) {
  return {
    borderRadius: DASHBOARD_CARD_RADIUS,
    bgcolor: theme.palette.background.paper,
    border: 'none',
    boxShadow: 'none',
  };
}

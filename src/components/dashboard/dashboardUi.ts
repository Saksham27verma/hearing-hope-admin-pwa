import { alpha, type Theme } from '@mui/material/styles';
import { PRIMARY_GREEN, PRIMARY_ORANGE } from '@/theme/theme';
import { thickMaterialSx } from '@/theme/glass';

/** Card corner radius in theme units (× shape.borderRadius 12 = 14 px-ish). */
export const DASHBOARD_CARD_RADIUS = 1.2;

/**
 * Page canvas. The grouped background comes from the theme, so the dashboard
 * no longer paints its own gradient behind the content.
 */
export function dashboardPageBackground(theme: Theme) {
  const isLight = theme.palette.mode === 'light';
  return {
    minHeight: '100%',
    position: 'relative',
    zIndex: 1,
    // Phones: brand colour lives in the content layer as a soft wash that
    // scrolls beneath the glass nav bar and tab bar, giving the material
    // something to pick up (liquid-glass.md › Color on glass).
    [theme.breakpoints.down('md')]: {
      '&::before': {
        content: '""',
        position: 'absolute',
        zIndex: -1,
        pointerEvents: 'none',
        top: 'calc(-1 * (var(--hh-header-total) + 16px))',
        left: -16,
        right: -16,
        height: 560,
        background: `
          radial-gradient(120% 70% at 100% 0%, ${alpha(PRIMARY_ORANGE, isLight ? 0.24 : 0.32)} 0%, transparent 62%),
          radial-gradient(90% 55% at 0% 18%, ${alpha(PRIMARY_GREEN, isLight ? 0.16 : 0.22)} 0%, transparent 60%)
        `,
        maskImage: 'linear-gradient(to bottom, #000 45%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 45%, transparent 100%)',
      },
      '@media (prefers-contrast: more)': { '&::before': { display: 'none' } },
    },
  } as const;
}

/** Inset-grouped card: plain surface on the grouped canvas, no border or shadow. */
export function dashboardCardSx(theme: Theme, _accent?: string) {
  return {
    borderRadius: DASHBOARD_CARD_RADIUS,
    bgcolor: theme.palette.background.paper,
    border: 'none',
    boxShadow: 'none',
    // Phones: a thick standard material over the wash (content layer — not Liquid Glass).
    [theme.breakpoints.down('md')]: thickMaterialSx(theme),
  };
}

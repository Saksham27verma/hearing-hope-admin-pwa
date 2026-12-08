import { alpha, type Theme } from '@mui/material/styles';

/** Kept for call sites that still pass a tone; the bar now has one material. */
export type HeaderChromeTone = 'light' | 'soft' | 'dark';

export const HEADER_ACTION_SIZE = 40;

/**
 * Floating functional layer: a translucent bar material with a hairline
 * separator (HIG › Materials). Falls back to an opaque surface when the person
 * has turned on Reduce Transparency.
 */
export function headerBarSx(theme: Theme) {
  const isLight = theme.palette.mode === 'light';
  return {
    bgcolor: alpha(isLight ? '#F9F9F9' : '#1C1C1E', isLight ? 0.78 : 0.72),
    color: theme.palette.text.primary,
    backdropFilter: 'saturate(180%) blur(20px)',
    WebkitBackdropFilter: 'saturate(180%) blur(20px)',
    borderBottom: `0.5px solid ${theme.palette.divider}`,
    boxShadow: 'none',
    '@media (prefers-reduced-transparency: reduce)': {
      bgcolor: theme.palette.background.paper,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
    // Compact widths: no bar background at all. Content scrolls up under a
    // scroll-edge effect (progressive blur + fade) and the bar's buttons float
    // in a glass capsule — the iOS 26 navigation bar.
    [theme.breakpoints.down('md')]: {
      bgcolor: 'transparent',
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
      borderBottom: 'none',
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        bottom: -20,
        zIndex: -1,
        pointerEvents: 'none',
        background: `linear-gradient(to bottom, ${alpha(theme.palette.background.default, 0.9)} 0%, ${alpha(theme.palette.background.default, 0.6)} 55%, ${alpha(theme.palette.background.default, 0)} 100%)`,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        maskImage: 'linear-gradient(to bottom, #000 55%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 55%, transparent 100%)',
      },
      '@media (prefers-reduced-transparency: reduce)': {
        bgcolor: theme.palette.background.default,
        '&::before': { display: 'none' },
      },
    },
  };
}

/** Plain, monochrome bar button — no border or fill until hovered. */
export function headerActionSx(theme: Theme) {
  return {
    width: HEADER_ACTION_SIZE,
    height: HEADER_ACTION_SIZE,
    borderRadius: '50%',
    color: theme.palette.text.primary,
    '&:hover': { bgcolor: theme.palette.action.hover },
    '@media (pointer: coarse)': { width: 44, height: 44 },
  };
}

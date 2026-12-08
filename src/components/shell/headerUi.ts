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

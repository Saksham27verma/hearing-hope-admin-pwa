import { alpha, type Theme } from '@mui/material/styles';

/**
 * Liquid Glass approximation for the web (apple-design › liquid-glass.md,
 * "Tauri and Electron"): backdrop blur + saturation boost, translucent fill,
 * hairline highlight border. Used ONLY on the floating functional layer —
 * nav bar, tab bar, sheets, popovers — never on content.
 *
 * Accessibility states:
 *  - Reduce Transparency → opaque surface, no blur.
 *  - Increase Contrast → thicker fill and a visible border.
 */
export type GlassVariant = 'regular' | 'clear';

export function glassSx(theme: Theme, variant: GlassVariant = 'regular') {
  const isLight = theme.palette.mode === 'light';
  const base = isLight ? '#FFFFFF' : '#1C1C1E';
  const fill = variant === 'regular' ? (isLight ? 0.62 : 0.58) : isLight ? 0.32 : 0.28;
  const blur = variant === 'regular' ? 28 : 12;
  const filter = `blur(${blur}px) saturate(1.5)`;

  return {
    backgroundColor: alpha(base, fill),
    backdropFilter: filter,
    WebkitBackdropFilter: filter,
    border: `0.5px solid ${isLight ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.14)'}`,
    boxShadow: isLight
      ? 'inset 0 1px 0 rgba(255,255,255,0.85), 0 0 0 0.5px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.12)'
      : 'inset 0 1px 0 rgba(255,255,255,0.12), 0 0 0 0.5px rgba(0,0,0,0.6), 0 8px 28px rgba(0,0,0,0.5)',
    '@media (prefers-contrast: more)': {
      backgroundColor: alpha(base, 0.92),
      border: `1px solid ${theme.palette.divider}`,
    },
    '@media (prefers-reduced-transparency: reduce)': {
      backgroundColor: theme.palette.background.paper,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
  } as const;
}

/**
 * "Thick" standard material for content cards that sit over the home page's
 * colour wash. Not Liquid Glass: mostly opaque, so text keeps full contrast.
 */
export function thickMaterialSx(theme: Theme) {
  const isLight = theme.palette.mode === 'light';
  return {
    backgroundColor: alpha(isLight ? '#FFFFFF' : '#1C1C1E', isLight ? 0.84 : 0.82),
    backdropFilter: 'blur(30px) saturate(1.3)',
    WebkitBackdropFilter: 'blur(30px) saturate(1.3)',
    '@media (prefers-contrast: more), (prefers-reduced-transparency: reduce)': {
      backgroundColor: theme.palette.background.paper,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
  } as const;
}

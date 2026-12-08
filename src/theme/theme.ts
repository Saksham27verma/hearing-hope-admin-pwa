/**
 * MUI theme for the Hope Admin PWA — Apple HIG pass.
 *
 * Token system (contrast figures are WCAG ratios against the surface named):
 *
 *   Role              Light       Dark        Notes
 *   ───────────────── ─────────── ─────────── ─────────────────────────────────────────
 *   canvas            #F2F2F7     #000000     grouped background (page)
 *   surface           #FFFFFF     #1C1C1E     cards, sidebar, sheets
 *   surface-raised    #FFFFFF     #2C2C2E     menus, popovers
 *   label             #1D1D1F     #F5F5F7     16.8:1 / 17.4:1
 *   secondary-label   #6E6E73     #98989D     5.07:1 on white / 5.93:1 on #1C1C1E
 *   accent (Hope)     #C9500F     #FF8A4C     4.53:1 on white / 7.29:1 on #1C1C1E
 *   brand fill        #EE6417     #EE6417     app icon, live dot — never small text
 *   success           #248A3D     #30D158     signal only
 *   warning           #B25000     #FFD60A     5.20:1 on white
 *   error             #D70015     #FF453A     5.38:1 on white
 *
 * Brand orange #EE6417 is only 3.25:1 on white, so text and filled-button
 * labels use the deeper accent; the bright orange stays for large marks.
 *
 * Type follows the Apple text-style ramp on the system font, so Apple devices
 * render SF Pro and everything else falls back to its own UI face.
 */

import { alpha, createTheme } from '@mui/material/styles';

export type AppColorMode = 'light' | 'dark';

/** Brand mark colour (icon, theme-color, live indicator). */
export const PRIMARY_ORANGE = '#EE6417';
export const PRIMARY_GREEN = '#3aa986';

export const SYSTEM_FONT_STACK = [
  '-apple-system',
  'BlinkMacSystemFont',
  '"SF Pro Text"',
  '"SF Pro Display"',
  'system-ui',
  '"Segoe UI"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
].join(',');

interface Tokens {
  canvas: string;
  surface: string;
  raised: string;
  label: string;
  secondaryLabel: string;
  separator: string;
  fill: string;
  accent: string;
  accentHover: string;
  accentContrast: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  secondary: string;
}

function tokens(mode: AppColorMode, highContrast: boolean): Tokens {
  if (mode === 'light') {
    return {
      canvas: '#F2F2F7',
      surface: '#FFFFFF',
      raised: '#FFFFFF',
      label: '#1D1D1F',
      secondaryLabel: highContrast ? '#3A3A3C' : '#6E6E73',
      separator: highContrast ? 'rgba(60, 60, 67, 0.45)' : 'rgba(60, 60, 67, 0.18)',
      fill: 'rgba(118, 118, 128, 0.12)',
      accent: highContrast ? '#A8420C' : '#C9500F',
      accentHover: '#A8420C',
      accentContrast: '#FFFFFF',
      success: '#248A3D',
      warning: '#B25000',
      error: '#D70015',
      info: '#0066CC',
      secondary: '#1F7A63',
    };
  }
  return {
    canvas: '#000000',
    surface: '#1C1C1E',
    raised: '#2C2C2E',
    label: '#F5F5F7',
    secondaryLabel: highContrast ? '#C7C7CC' : '#98989D',
    separator: highContrast ? 'rgba(235, 235, 245, 0.45)' : 'rgba(84, 84, 88, 0.65)',
    fill: 'rgba(118, 118, 128, 0.24)',
    accent: highContrast ? '#FFA273' : '#FF8A4C',
    accentHover: '#FFA273',
    accentContrast: '#1C1C1E',
    success: '#30D158',
    warning: '#FFD60A',
    error: '#FF453A',
    info: '#409CFF',
    secondary: '#5BC4A3',
  };
}

/** Pointer-coarse devices (phones, tablets) get the 44 pt touch target. */
const TOUCH = '@media (pointer: coarse)';

export function createAppTheme(mode: AppColorMode, highContrast = false) {
  const t = tokens(mode, highContrast);
  const isLight = mode === 'light';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.accent,
        dark: t.accentHover,
        light: PRIMARY_ORANGE,
        contrastText: t.accentContrast,
      },
      secondary: {
        main: t.secondary,
        contrastText: isLight ? '#FFFFFF' : '#1C1C1E',
      },
      success: { main: t.success, contrastText: isLight ? '#FFFFFF' : '#1C1C1E' },
      warning: { main: t.warning, contrastText: isLight ? '#FFFFFF' : '#1C1C1E' },
      error: { main: t.error, contrastText: '#FFFFFF' },
      info: { main: t.info, contrastText: isLight ? '#FFFFFF' : '#1C1C1E' },
      background: { default: t.canvas, paper: t.surface },
      text: { primary: t.label, secondary: t.secondaryLabel },
      divider: t.separator,
      action: {
        hover: isLight ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)',
        selected: alpha(t.accent, isLight ? 0.12 : 0.2),
      },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: SYSTEM_FONT_STACK,
      // Apple text styles: Large Title, Title 1–3, Headline, Subheadline, Body, Footnote, Caption.
      h1: { fontSize: 34, lineHeight: 41 / 34, fontWeight: 700, letterSpacing: '-0.01em' },
      h2: { fontSize: 28, lineHeight: 34 / 28, fontWeight: 700, letterSpacing: '-0.01em' },
      h3: { fontSize: 22, lineHeight: 28 / 22, fontWeight: 700 },
      h4: { fontSize: 20, lineHeight: 25 / 20, fontWeight: 600 },
      h5: { fontSize: 17, lineHeight: 22 / 17, fontWeight: 600 },
      h6: { fontSize: 15, lineHeight: 20 / 15, fontWeight: 600 },
      subtitle1: { fontSize: 16, lineHeight: 21 / 16, fontWeight: 500 },
      subtitle2: { fontSize: 15, lineHeight: 20 / 15, fontWeight: 600 },
      body1: { fontSize: 16, lineHeight: 22 / 16 },
      body2: { fontSize: 14, lineHeight: 19 / 14 },
      caption: { fontSize: 12, lineHeight: 16 / 12 },
      overline: { fontSize: 12, lineHeight: 16 / 12, fontWeight: 600, letterSpacing: 0, textTransform: 'none' },
      button: { fontSize: 15, fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
    },
    transitions: {
      duration: { shortest: 120, shorter: 160, short: 200, standard: 240 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { WebkitTextSizeAdjust: '100%' },
          body: { backgroundColor: t.canvas },
          ':focus-visible': {
            outline: `3px solid ${alpha(t.accent, 0.55)}`,
            outlineOffset: 2,
          },
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              animationIterationCount: '1 !important',
              transitionDuration: '0.01ms !important',
              scrollBehavior: 'auto !important',
            },
          },
        },
      },
      MuiButtonBase: {
        defaultProps: { disableRipple: true },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 999,
            minHeight: 36,
            padding: '7px 16px',
            [TOUCH]: { minHeight: 44 },
          },
          sizeSmall: { minHeight: 30, padding: '4px 12px', fontSize: 14, [TOUCH]: { minHeight: 36 } },
          sizeLarge: { minHeight: 48, fontSize: 17 },
          contained: {
            '&:hover': { backgroundColor: t.accentHover },
          },
          outlined: {
            borderColor: t.separator,
            '&:hover': { borderColor: t.separator, backgroundColor: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)' },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            [TOUCH]: { minWidth: 44, minHeight: 44 },
          },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 14,
            backgroundImage: 'none',
            boxShadow: 'none',
            border: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: { padding: 16, '&:last-child': { paddingBottom: 16 } },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: 14 },
          outlined: { borderColor: t.separator },
          elevation: {
            boxShadow: isLight
              ? '0 0 0 0.5px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.12)'
              : '0 0 0 0.5px rgba(255,255,255,0.1), 0 8px 28px rgba(0,0,0,0.6)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: t.raised,
            borderRadius: 12,
            marginTop: 6,
            boxShadow: isLight
              ? '0 0 0 0.5px rgba(0,0,0,0.08), 0 10px 32px rgba(0,0,0,0.14)'
              : '0 0 0 0.5px rgba(255,255,255,0.12), 0 10px 32px rgba(0,0,0,0.6)',
          },
          list: { padding: 6 },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            minHeight: 36,
            fontSize: 15,
            [TOUCH]: { minHeight: 44 },
          },
        },
      },
      MuiPopover: {
        styleOverrides: { paper: { backgroundColor: t.raised } },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 16, backgroundColor: t.surface },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: 17, fontWeight: 600 } },
      },
      MuiDrawer: {
        styleOverrides: { paper: { backgroundImage: 'none' } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: `0.5px solid ${t.separator}`, fontSize: 14 },
          head: {
            fontSize: 13,
            fontWeight: 600,
            color: t.secondaryLabel,
            backgroundColor: t.surface,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 999, fontWeight: 600, fontSize: 13 },
          sizeSmall: { height: 24, fontSize: 12 },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: { minHeight: 40 },
          indicator: { height: 2, borderRadius: 2 },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            fontSize: 15,
            minHeight: 40,
            [TOUCH]: { minHeight: 44 },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: t.surface,
          },
          notchedOutline: { borderColor: t.separator },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600 },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { fontSize: 12, borderRadius: 6 },
        },
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 12 } },
      },
      MuiListItemButton: {
        styleOverrides: { root: { borderRadius: 8 } },
      },
    },
  });
}

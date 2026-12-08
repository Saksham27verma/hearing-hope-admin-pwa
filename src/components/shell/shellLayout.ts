/** Toolbar row height (title + bar buttons), excluding the iOS safe-area inset. Mirrors --hh-header-toolbar. */
export const HEADER_TOOLBAR_HEIGHT = { xs: 52, md: 56 } as const;

/** Fixed mobile tab bar height (see MobileBottomNav). Mirrors --hh-mobile-nav-height. */
export const MOBILE_BOTTOM_NAV_HEIGHT = 62;

export const shellAppBarSx = {
  pt: 'var(--hh-safe-top)',
} as const;

export const shellMainOffsetSx = {
  mt: 'var(--hh-header-total)',
  minHeight: {
    xs: 'calc(100dvh - var(--hh-header-total) - var(--hh-mobile-nav-total))',
    md: 'calc(100dvh - var(--hh-header-total))',
  },
  pt: { xs: 2, md: 3 },
  px: { xs: 2, md: 4 },
  pb: {
    xs: 'calc(var(--hh-mobile-nav-total) + 1.5rem)',
    md: 4,
  },
  boxSizing: 'border-box',
} as const;

/** Extra clearance when a sticky footer sits above the mobile bottom nav. */
export const mobileStickyFooterSx = {
  position: 'sticky',
  bottom: { xs: 'var(--hh-mobile-nav-total)', md: 0 },
  zIndex: 2,
} as const;

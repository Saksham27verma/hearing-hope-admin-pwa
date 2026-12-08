'use client';

import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  ButtonBase,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronRight, CircleEllipsis } from 'lucide-react';
import { ADMIN_NAV_ITEMS, APPROVALS_PATH, TAB_BAR_PATHS, isNavItemActive } from './navConfig';
import CenterScopePicker from './CenterScopePicker';
import { usePendingWhatsAppApprovalCount } from '@/hooks/usePendingWhatsAppApprovalCount';
import { glassSx } from '@/theme/glass';

/**
 * Compact-width tab bar. Four destinations plus "More", which opens a sheet
 * holding the remaining sections and the center filter, so every function
 * available on desktop stays reachable on a phone.
 */
export default function MobileBottomNav() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { count: pendingWaCount } = usePendingWhatsAppApprovalCount();
  const isLight = theme.palette.mode === 'light';

  const tabItems = TAB_BAR_PATHS.map((p) => ADMIN_NAV_ITEMS.find((i) => i.path === p)!).filter(Boolean);
  const moreItems = ADMIN_NAV_ITEMS.filter((i) => !TAB_BAR_PATHS.includes(i.path));
  const moreActive = moreItems.some((i) => isNavItemActive(pathname, i.path));

  const go = (path: string) => {
    setMoreOpen(false);
    router.push(path);
  };

  const tab = (key: string, label: string, icon: React.ReactNode, active: boolean, onClick: () => void, ariaLabel?: string) => (
    <ButtonBase
      key={key}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={ariaLabel}
      sx={{
        flex: 1,
        minWidth: 0,
        height: '100%',
        flexDirection: 'column',
        gap: 0.4,
        borderRadius: 999,
        color: active ? 'primary.main' : 'text.secondary',
        // Selected tab sits on a brighter "lens" of glass; only its symbol and label take the accent.
        bgcolor: active ? (isLight ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.14)') : 'transparent',
        boxShadow: active && isLight ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
        transition: 'background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease',
        '&:active': { transform: 'scale(0.96)' },
      }}
    >
      {icon}
      <Typography component="span" noWrap sx={{ fontSize: 11, fontWeight: 600, lineHeight: 1, maxWidth: '100%', px: 0.25 }}>
        {label}
      </Typography>
    </ButtonBase>
  );

  return (
    <>
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 'calc(var(--hh-mobile-nav-gap) + var(--hh-safe-bottom))',
          height: 'var(--hh-mobile-nav-height)',
          // Above the app bar (1100), below modal sheets and dialogs (1300).
          zIndex: 1150,
          p: 0.5,
          gap: 0.25,
          borderRadius: 999,
          ...glassSx(theme),
        }}
      >
        {tabItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.path);
          const count = item.path === APPROVALS_PATH ? pendingWaCount : 0;
          const icon = (
            <Badge badgeContent={count} color="error" invisible={count === 0} max={99}>
              <Icon size={22} strokeWidth={active ? 2.25 : 1.9} />
            </Badge>
          );
          return tab(
            item.path,
            item.shortText,
            icon,
            active,
            () => router.push(item.path),
            count > 0 ? `${item.shortText}, ${count} pending` : undefined,
          );
        })}
        {tab('more', 'More', <CircleEllipsis size={22} strokeWidth={moreActive ? 2.25 : 1.9} />, moreActive, () =>
          setMoreOpen(true),
        )}
      </Box>

      <Drawer
        anchor="bottom"
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        PaperProps={{
          sx: {
            ...glassSx(theme),
            borderBottom: 'none',
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            pb: 'calc(16px + var(--hh-safe-bottom))',
            maxHeight: '85dvh',
          },
        }}
      >
        <Box sx={{ display: 'grid', placeItems: 'center', pt: 1 }}>
          <Box aria-hidden sx={{ width: 36, height: 5, borderRadius: 999, bgcolor: 'divider' }} />
        </Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, pt: 1, pb: 1.5 }}>
          <Typography component="h2" sx={{ fontSize: 17, fontWeight: 600 }}>
            More
          </Typography>
          <Button onClick={() => setMoreOpen(false)} sx={{ fontWeight: 600 }}>
            Done
          </Button>
        </Stack>

        <Box sx={{ px: 2 }}>
          <Typography sx={{ fontSize: 13, color: 'text.secondary', px: 2, pb: 0.75 }}>Sections</Typography>
          <List disablePadding sx={{ bgcolor: 'background.paper', borderRadius: '12px', overflow: 'hidden' }}>
            {moreItems.map((item, idx) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.path);
              return (
                <ListItemButton
                  key={item.path}
                  onClick={() => go(item.path)}
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    minHeight: 48,
                    borderRadius: 0,
                    borderTop: idx === 0 ? 'none' : `0.5px solid ${theme.palette.divider}`,
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: active ? 'primary.main' : 'text.secondary' }}>
                    <Icon size={20} />
                  </ListItemIcon>
                  <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: 17, fontWeight: active ? 600 : 400 }} />
                  <ChevronRight size={18} color={theme.palette.text.secondary} />
                </ListItemButton>
              );
            })}
          </List>

          <Typography sx={{ fontSize: 13, color: 'text.secondary', px: 2, pt: 2.5, pb: 0.75 }}>Center</Typography>
          <Box sx={{ bgcolor: 'background.paper', borderRadius: '12px', p: 1 }}>
            <CenterScopePicker fullWidth />
          </Box>
        </Box>
      </Drawer>
    </>
  );
}

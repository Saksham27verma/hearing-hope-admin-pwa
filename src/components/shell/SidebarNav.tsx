'use client';

import { Box, List, ListItemButton, ListItemIcon, ListItemText, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { usePathname, useRouter } from 'next/navigation';
import { Ear } from 'lucide-react';
import { ADMIN_NAV_ITEMS, ADMIN_NAV_SECTIONS, APPROVALS_PATH, isNavItemActive } from './navConfig';
import { usePendingWhatsAppApprovalCount } from '@/hooks/usePendingWhatsAppApprovalCount';
import { PRIMARY_ORANGE } from '@/theme/theme';

export const SIDEBAR_WIDTH = 248;
export const SIDEBAR_WIDTH_COLLAPSED = 68;

interface SidebarNavProps {
  /** Expanded (labels) vs. collapsed (icon rail). */
  open: boolean;
}

/**
 * Desktop sidebar: two levels at most (section → destination), hideable to an
 * icon rail, with the pending-approvals count as the only badge.
 */
export default function SidebarNav({ open }: SidebarNavProps) {
  const theme = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const { count: pendingWaCount } = usePendingWhatsAppApprovalCount();
  const width = open ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_COLLAPSED;

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 1200,
        width,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRight: `0.5px solid ${theme.palette.divider}`,
        transition: 'width 0.24s cubic-bezier(0.2, 0, 0, 1)',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: open ? 2.25 : 0,
          justifyContent: open ? 'flex-start' : 'center',
          height: 'var(--hh-header-toolbar)',
          flexShrink: 0,
        }}
      >
        <Box
          aria-hidden
          sx={{
            width: 30,
            height: 30,
            borderRadius: '8px',
            display: 'grid',
            placeItems: 'center',
            color: '#fff',
            bgcolor: PRIMARY_ORANGE,
            flexShrink: 0,
          }}
        >
          <Ear size={18} strokeWidth={2.25} />
        </Box>
        {open && (
          <Typography sx={{ fontWeight: 700, fontSize: 17, whiteSpace: 'nowrap' }}>Hope Admin</Typography>
        )}
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', pb: 2 }}>
        {ADMIN_NAV_SECTIONS.map((section) => {
          const items = ADMIN_NAV_ITEMS.filter((i) => i.section === section);
          return (
            <Box key={section} sx={{ mt: 1.5 }}>
              {open ? (
                <Typography
                  component="h2"
                  sx={{ px: 2.75, pb: 0.5, fontSize: 12, fontWeight: 600, color: 'text.secondary' }}
                >
                  {section}
                </Typography>
              ) : (
                <Box sx={{ mx: 2, mb: 1, borderTop: `0.5px solid ${theme.palette.divider}` }} />
              )}
              <List disablePadding sx={{ px: 1.25 }}>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(pathname, item.path);
                  const count = item.path === APPROVALS_PATH ? pendingWaCount : 0;
                  const button = (
                    <ListItemButton
                      key={item.path}
                      selected={active}
                      aria-current={active ? 'page' : undefined}
                      aria-label={open ? undefined : count > 0 ? `${item.text}, ${count} pending` : item.text}
                      onClick={() => router.push(item.path)}
                      sx={{
                        mb: 0.25,
                        px: open ? 1.25 : 0,
                        minHeight: 36,
                        justifyContent: open ? 'flex-start' : 'center',
                        color: 'text.primary',
                        '&:hover': { bgcolor: 'action.hover' },
                        '&.Mui-selected, &.Mui-selected:hover': {
                          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'light' ? 0.12 : 0.22),
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: open ? 1.25 : 0,
                          color: active ? 'primary.main' : 'text.secondary',
                          position: 'relative',
                        }}
                      >
                        <Icon size={19} strokeWidth={active ? 2.25 : 1.9} />
                        {!open && count > 0 && (
                          <Box
                            aria-hidden
                            sx={{
                              position: 'absolute',
                              top: -3,
                              right: -5,
                              width: 9,
                              height: 9,
                              borderRadius: '50%',
                              bgcolor: 'error.main',
                              border: `2px solid ${theme.palette.background.paper}`,
                            }}
                          />
                        )}
                      </ListItemIcon>
                      {open && (
                        <>
                          <ListItemText
                            primary={item.text}
                            primaryTypographyProps={{ fontSize: 15, fontWeight: active ? 600 : 400, noWrap: true }}
                          />
                          {count > 0 && (
                            <Box
                              component="span"
                              aria-label={`${count} pending`}
                              className="hh-tabular"
                              sx={{
                                minWidth: 22,
                                height: 20,
                                px: 0.75,
                                borderRadius: 999,
                                display: 'grid',
                                placeItems: 'center',
                                fontSize: 12,
                                fontWeight: 600,
                                color: '#fff',
                                bgcolor: 'error.main',
                              }}
                            >
                              {count > 99 ? '99+' : count}
                            </Box>
                          )}
                        </>
                      )}
                    </ListItemButton>
                  );
                  return open ? (
                    button
                  ) : (
                    <Tooltip key={item.path} title={item.text} placement="right">
                      {button}
                    </Tooltip>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

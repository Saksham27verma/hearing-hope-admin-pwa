'use client';

import { useEffect, useState } from 'react';
import { AppBar, Avatar, Box, Divider, ListItemIcon, Menu, MenuItem, Stack, Toolbar, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LogOut, PanelLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import SidebarNav, { SIDEBAR_WIDTH, SIDEBAR_WIDTH_COLLAPSED } from './SidebarNav';
import InstallPwaButton from './InstallPwaButton';
import NotificationsBell from './NotificationsBell';
import CenterScopePicker from './CenterScopePicker';
import MobileBottomNav from './MobileBottomNav';
import HeaderActionButton from './HeaderActionButton';
import WhatsAppApprovalLiveAlertsHost from '@/components/whatsapp/WhatsAppApprovalLiveAlertsHost';
import { headerBarSx } from './headerUi';
import { glassSx } from '@/theme/glass';
import { useAuth } from '@/context/AuthContext';
import { ADMIN_NAV_ITEMS, isNavItemActive } from './navConfig';
import { shellAppBarSx, shellMainOffsetSx } from './shellLayout';

const SIDEBAR_PREF_KEY = 'hope-admin-sidebar-open';
const EASE = 'cubic-bezier(0.2, 0, 0, 1)';

export default function AdminAppShell({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const pathname = usePathname();
  const { userProfile, signOut } = useAuth();
  const [isDesktop, setIsDesktop] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    setSidebarOpen(localStorage.getItem(SIDEBAR_PREF_KEY) !== '0');
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((v) => {
      localStorage.setItem(SIDEBAR_PREF_KEY, v ? '0' : '1');
      return !v;
    });
  };

  const offsetLeft = isDesktop ? (sidebarOpen ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_COLLAPSED) : 0;
  const activeItem = ADMIN_NAV_ITEMS.find((i) => isNavItemActive(pathname, i.path));
  const name = userProfile?.displayName || userProfile?.email || 'Admin';
  const initial = name[0]?.toUpperCase() || 'A';

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {isDesktop && <SidebarNav open={sidebarOpen} />}

      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          left: offsetLeft,
          width: `calc(100% - ${offsetLeft}px)`,
          transition: `left 0.24s ${EASE}, width 0.24s ${EASE}`,
          ...shellAppBarSx,
          ...headerBarSx(theme),
        }}
      >
        <Toolbar
          sx={{
            minHeight: 'var(--hh-header-toolbar) !important',
            px: { xs: 1, md: 2 },
            gap: 0.5,
          }}
        >
          {isDesktop && (
            <HeaderActionButton title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'} onClick={toggleSidebar}>
              <PanelLeft size={19} strokeWidth={1.9} />
            </HeaderActionButton>
          )}

          <Typography
            component="h1"
            noWrap
            sx={{ fontSize: 17, fontWeight: 600, minWidth: 0, px: { xs: 1, md: 0.5 } }}
          >
            {activeItem?.text || 'Hope Admin'}
          </Typography>

          <Box sx={{ flex: 1 }} />

          <Box sx={{ display: { xs: 'none', sm: 'block' }, mr: 0.5 }}>
            <CenterScopePicker />
          </Box>

          <InstallPwaButton />

          {/* On phones the bar buttons share one floating glass capsule. */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.25,
              [theme.breakpoints.down('md')]: { ...glassSx(theme), borderRadius: 999, p: '2px' },
            }}
          >
          <NotificationsBell />

          <HeaderActionButton title="Account" onClick={(e) => setProfileAnchor(e.currentTarget)}>
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: 13,
                fontWeight: 600,
                bgcolor: 'text.secondary',
                color: 'background.paper',
              }}
            >
              {initial}
            </Avatar>
          </HeaderActionButton>
          </Box>

          <Menu
            anchorEl={profileAnchor}
            open={!!profileAnchor}
            onClose={() => setProfileAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ paper: { sx: { minWidth: 240 } } }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 1.25, py: 1 }}>
              <Avatar sx={{ width: 36, height: 36, fontSize: 15, fontWeight: 600, bgcolor: 'text.secondary', color: 'background.paper' }}>
                {initial}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 15 }} noWrap>
                  {name}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap component="p">
                  {userProfile?.isSuperAdmin ? 'Super Admin' : 'Admin'}
                </Typography>
              </Box>
            </Stack>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem
              onClick={async () => {
                setProfileAnchor(null);
                await signOut();
              }}
            >
              <ListItemIcon sx={{ color: 'inherit' }}>
                <LogOut size={17} />
              </ListItemIcon>
              Sign Out
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
        sx={{
          flex: 1,
          ml: `${offsetLeft}px`,
          ...shellMainOffsetSx,
          transition: `margin-left 0.24s ${EASE}`,
          maxWidth: '100%',
          // clip (not hidden) so the home page wash can extend up beneath the nav bar.
          overflowX: 'clip',
        }}
      >
        <Box sx={{ maxWidth: 1440, mx: 'auto' }}>{children}</Box>
      </Box>
      <WhatsAppApprovalLiveAlertsHost />
      <MobileBottomNav />
    </Box>
  );
}

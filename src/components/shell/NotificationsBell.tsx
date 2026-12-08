'use client';

import { useMemo, useState } from 'react';
import { Badge, Box, Divider, List, ListItem, ListItemText, Popover, Typography, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Bell } from 'lucide-react';
import { orderBy, limit } from 'firebase/firestore';
import { useCollection } from '@/lib/hooks/useCollection';
import { COLLECTIONS, type ActivityLogDoc } from '@/lib/firestore/queries';
import { formatDistanceToNow } from 'date-fns';
import { toDateSafe } from '@/lib/utils/dateRanges';
import HeaderActionButton from './HeaderActionButton';
import type { HeaderChromeTone } from './headerUi';

const RECENT_LIMIT = 8;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function NotificationsBell(_props: { tone?: HeaderChromeTone } = {}) {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const { data: logs } = useCollection<ActivityLogDoc>(COLLECTIONS.activityLogs, [
    orderBy('timestamp', 'desc'),
    limit(RECENT_LIMIT),
  ]);

  const unread = useMemo(() => {
    const cutoff = Date.now() - 24 * 3600 * 1000;
    return logs.filter((l) => {
      const t = toDateSafe(l.timestamp);
      return t && t.getTime() > cutoff;
    }).length;
  }, [logs]);

  return (
    <>
      <HeaderActionButton
        title={unread > 0 ? `Recent Activity, ${unread} in the last 24 hours` : 'Recent Activity'}
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <Badge variant="dot" color="primary" invisible={unread === 0} overlap="circular">
          <Bell size={19} strokeWidth={1.9} />
        </Badge>
      </HeaderActionButton>
      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 'min(380px, calc(100vw - 24px))', mt: 0.75, borderRadius: '12px' } } }}
      >
        <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ px: 2, pt: 1.75, pb: 1.25 }}>
          <Typography component="h2" sx={{ fontWeight: 600, fontSize: 17 }}>
            Recent Activity
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {unread > 0 ? `${unread} in the last 24 hours` : 'Nothing new today'}
          </Typography>
        </Stack>
        <Divider />
        <List sx={{ py: 0, maxHeight: 420, overflowY: 'auto' }}>
          {logs.length === 0 && (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Actions people take in the CRM and staff apps will appear here.
              </Typography>
            </Box>
          )}
          {logs.map((l) => {
            const when = toDateSafe(l.timestamp);
            return (
              <ListItem
                key={l.id}
                alignItems="flex-start"
                sx={{
                  py: 1.25,
                  px: 2,
                  borderBottom: `0.5px solid ${theme.palette.divider}`,
                  '&:last-child': { borderBottom: 0 },
                }}
              >
                <ListItemText
                  disableTypography
                  primary={
                    <Stack direction="row" spacing={1} alignItems="baseline">
                      <Typography sx={{ fontWeight: 600, fontSize: 15 }} noWrap>
                        {l.userName || 'System'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {l.action || ''}
                      </Typography>
                      <Typography variant="caption" sx={{ ml: 'auto !important', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                        {when ? formatDistanceToNow(when, { addSuffix: true }) : ''}
                      </Typography>
                    </Stack>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {l.description || `${l.module ?? ''} ${l.entityName ?? ''}`}
                    </Typography>
                  }
                />
              </ListItem>
            );
          })}
        </List>
      </Popover>
    </>
  );
}

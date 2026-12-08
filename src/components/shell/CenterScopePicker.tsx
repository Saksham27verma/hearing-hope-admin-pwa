'use client';

import { useMemo } from 'react';
import { MenuItem, Select, Stack, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Building2, Lock } from 'lucide-react';
import { useCenterScope } from '@/lib/hooks/useCenterScope';
import { useCollection } from '@/lib/hooks/useCollection';
import { COLLECTIONS, type CenterDoc } from '@/lib/firestore/queries';
import type { HeaderChromeTone } from './headerUi';

interface CenterScopePickerProps {
  /** @deprecated The bar has one material now; kept for compatibility. */
  tone?: HeaderChromeTone;
  fullWidth?: boolean;
}

/**
 * Pop-up button that scopes every screen to one center (or all of them).
 * Styled as a gray-filled capsule, the standard look for a pop-up button in a bar.
 */
export default function CenterScopePicker({ fullWidth = false }: CenterScopePickerProps) {
  const theme = useTheme();
  const { effectiveCenterId, setEffectiveCenterId, allowedCenterIds, canSelectGlobal, lockedCenterId } =
    useCenterScope();
  const { data: centers } = useCollection<CenterDoc>(COLLECTIONS.centers);

  const options = useMemo(() => {
    const list = centers.slice().sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    if (allowedCenterIds && allowedCenterIds.length > 0) {
      return list.filter((c) => allowedCenterIds.includes(c.id));
    }
    return list;
  }, [centers, allowedCenterIds]);

  const currentName = useMemo(() => {
    if (!effectiveCenterId) return 'All Centers';
    return centers.find((c) => c.id === effectiveCenterId)?.name || effectiveCenterId;
  }, [effectiveCenterId, centers]);

  const fillSx = {
    height: 36,
    borderRadius: 999,
    bgcolor: theme.palette.mode === 'light' ? 'rgba(118,118,128,0.12)' : 'rgba(118,118,128,0.24)',
    '@media (pointer: coarse)': { height: 44 },
  } as const;

  if (lockedCenterId) {
    return (
      <Tooltip title="Your account is limited to this center">
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{ ...fillSx, px: 1.5, width: fullWidth ? '100%' : 'auto' }}
        >
          <Lock size={14} color={theme.palette.text.secondary} aria-hidden />
          <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
            {currentName}
          </Typography>
        </Stack>
      </Tooltip>
    );
  }

  return (
    <Select
      size="small"
      value={effectiveCenterId ?? ''}
      displayEmpty
      fullWidth={fullWidth}
      inputProps={{ 'aria-label': 'Center' }}
      onChange={(e) => setEffectiveCenterId(e.target.value ? String(e.target.value) : null)}
      renderValue={() => currentName}
      startAdornment={<Building2 size={16} style={{ marginRight: 8, flexShrink: 0, color: theme.palette.text.secondary }} aria-hidden />}
      sx={{
        ...fillSx,
        minWidth: fullWidth ? undefined : 180,
        fontSize: 14,
        fontWeight: 600,
        '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
        '& .MuiSelect-select': { display: 'flex', alignItems: 'center', py: 0 },
      }}
    >
      {canSelectGlobal && <MenuItem value="">All Centers</MenuItem>}
      {options.map((c) => (
        <MenuItem key={c.id} value={c.id}>
          {c.name || c.id}
        </MenuItem>
      ))}
    </Select>
  );
}

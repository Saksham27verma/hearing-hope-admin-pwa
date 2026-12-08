'use client';

import { IconButton, Tooltip, type IconButtonProps } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { headerActionSx, type HeaderChromeTone } from './headerUi';

interface HeaderActionButtonProps extends Omit<IconButtonProps, 'size'> {
  /** Used as both the tooltip and the accessible name. */
  title: string;
  /** @deprecated The bar has a single material now; kept for compatibility. */
  tone?: HeaderChromeTone;
}

export default function HeaderActionButton({ title, tone: _tone, children, sx, ...rest }: HeaderActionButtonProps) {
  const theme = useTheme();
  return (
    <Tooltip title={title}>
      <IconButton aria-label={title} size="small" sx={{ ...headerActionSx(theme), ...sx }} {...rest}>
        {children}
      </IconButton>
    </Tooltip>
  );
}

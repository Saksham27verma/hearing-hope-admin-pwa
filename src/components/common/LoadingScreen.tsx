'use client';

import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingScreen({
  caption = 'Loading…',
  subcaption,
}: {
  caption?: string;
  subcaption?: string;
}) {
  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        bgcolor: 'background.default',
      }}
    >
      <CircularProgress size={24} color="inherit" sx={{ color: 'text.secondary' }} aria-hidden />
      <Typography variant="body1" color="text.secondary" role="status">
        {caption}
      </Typography>
      {subcaption && (
        <Typography variant="body2" color="text.secondary">
          {subcaption}
        </Typography>
      )}
    </Box>
  );
}

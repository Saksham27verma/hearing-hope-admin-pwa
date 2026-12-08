'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Ear, Eye, EyeOff } from 'lucide-react';
import { PRIMARY_ORANGE } from '@/theme/theme';
import { useAuth } from '@/context/AuthContext';

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8.1 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.2 19 12 24 12c3.1 0 5.9 1.2 8.1 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4c-7.7 0-14.4 4.3-17.7 10.7z" />
    <path fill="#4CAF50" d="M24 44c5.1 0 9.8-2 13.4-5.2l-6.2-5.2C29.2 35.5 26.7 36 24 36c-5.2 0-9.6-3.3-11.2-7.9l-6.5 5C9.6 39.7 16.3 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-1.1 3.1-3.4 5.6-6.4 7.1l6.2 5.2C39.8 36.5 44 30.8 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, error: authError, signIn, signInWithGoogle, resetUserPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) router.push('/dashboard');
  }, [user, authLoading, router]);

  const error = localError ?? authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email || !password) {
      setLocalError('Enter both email and password.');
      return;
    }
    try {
      setSubmitting(true);
      await signIn(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setLocalError(null);
    try {
      setSubmitting(true);
      await signInWithGoogle();
    } catch (err: any) {
      setLocalError(err?.message || 'Google sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setLocalError('Enter your email above, then choose Forgot Password again.');
      return;
    }
    setLocalError(null);
    setResetSent(false);
    try {
      setResetLoading(true);
      await resetUserPassword(trimmed);
      setResetSent(true);
    } catch (err: any) {
      setLocalError(err?.message || 'Could not send reset email');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
        py: 'calc(24px + var(--hh-safe-top))',
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        <Stack alignItems="center" spacing={1.5} sx={{ mb: 3, textAlign: 'center' }}>
          <Box
            aria-hidden
            sx={{
              width: 64,
              height: 64,
              borderRadius: '15px',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              bgcolor: PRIMARY_ORANGE,
            }}
          >
            <Ear size={34} strokeWidth={2} />
          </Box>
          <Box>
            <Typography component="h1" variant="h2">
              Hope Admin
            </Typography>
            <Typography sx={{ mt: 0.5, color: 'text.secondary', fontSize: 15 }}>
              Sign in with your Hearing Hope admin account.
            </Typography>
          </Box>
        </Stack>

        {resetSent && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setResetSent(false)}>
            Check your email for a reset link, set a new password, then sign in here.
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
          sx={{ bgcolor: 'background.paper', borderRadius: '14px', p: 2.5 }}
        >
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              autoFocus
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              disabled={submitting || authLoading}
            >
              {submitting ? <CircularProgress size={22} color="inherit" aria-label="Signing in" /> : 'Sign In'}
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 2.5, color: 'text.secondary', fontSize: 13 }}>or</Divider>

        <Button
          fullWidth
          variant="outlined"
          size="large"
          startIcon={<GoogleLogo />}
          onClick={handleGoogle}
          disabled={submitting || authLoading}
          sx={{ bgcolor: 'background.paper', color: 'text.primary', '&:hover': { bgcolor: 'background.paper' } }}
        >
          Continue with Google
        </Button>

        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Button variant="text" disabled={resetLoading || submitting} onClick={handleReset}>
            {resetLoading ? <CircularProgress size={16} aria-label="Sending" /> : 'Forgot Password?'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

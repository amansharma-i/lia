import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Card, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import OtpVerification from '../components/auth/OtpVerification';
import AuthShell from '../components/auth/AuthShell';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const Verify2FAPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { setUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const userId = sessionStorage.getItem('2fa_userId');
  const rememberMe = sessionStorage.getItem('2fa_rememberMe') === 'true';
  const redirectTo = sessionStorage.getItem('2fa_redirect') || '/dashboard';

  useSEO({
    title: 'Two-Factor Verification — LIA Cloud Invoicing',
    description: 'Verify your 6-digit authenticator code to access your LIA workspace.',
    path: '/verify-2fa',
  });

  useEffect(() => {
    if (!userId) {
      navigate('/login');
    }
  }, [userId, navigate]);

  const handleVerify = async (code) => {
    if (code.length !== 6) return;
    setError('');
    setLoading(true);

    try {
      const { data } = await authAPI.verify2FA({
        userId,
        token: code,
        rememberMe,
      });

      sessionStorage.removeItem('2fa_userId');
      sessionStorage.removeItem('2fa_rememberMe');
      sessionStorage.removeItem('2fa_redirect');
      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
      setLoading(false);
    }
  };

  const handleResend = async () => true;

  const handleGoBack = useCallback(() => {
    soundFX.playClick();
    sessionStorage.removeItem('2fa_userId');
    sessionStorage.removeItem('2fa_rememberMe');
    sessionStorage.removeItem('2fa_redirect');
    navigate('/login');
  }, [navigate]);

  return (
    <AuthShell stage="Verification" caption="Two-factor authentication">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT }}
      >
        <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
          Security check
        </Typography>
        <Typography variant="h2" sx={{ mb: 1, fontSize: '1.85rem', fontWeight: 500 }}>
          Verify 2FA code
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>
          Enter the 6-digit code from your authenticator app or a backup code.
        </Typography>

        <Card sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <OtpVerification
            email="your authenticator app"
            onVerify={handleVerify}
            onResend={handleResend}
            onBack={handleGoBack}
            loading={loading}
            error={error}
            expiryMinutes={5}
            title="Authenticator verification"
            subtitle="Enter your 6-digit TOTP code"
          />
        </Card>
      </motion.div>
    </AuthShell>
  );
};

export default Verify2FAPage;

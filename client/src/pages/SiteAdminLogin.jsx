import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, TextField, Button, Typography, Alert, CircularProgress,
  InputAdornment, IconButton, useTheme,
} from '@mui/material';
import { VisibilityOutlined, VisibilityOffOutlined, LockOutlined, PersonOutlined, ArrowForward } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';
import AuthShell from '../components/auth/AuthShell';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const RECAPTCHA_SITE_KEY = process.env.REACT_APP_RECAPTCHA_SITE_KEY || '';

const SiteAdminLogin = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useSEO({
    title: 'Admin Sign In — LIA Cloud Invoicing',
    description: 'Restricted administrative access for LIA Cloud Invoicing.',
    path: '/zeozeap-admin/login',
    noIndex: true,
  });

  const isRecaptchaConfigured = RECAPTCHA_SITE_KEY && RECAPTCHA_SITE_KEY.length > 30;

  useEffect(() => {
    if (isRecaptchaConfigured) {
      const scriptId = 'recaptcha-v3-admin';
      if (document.getElementById(scriptId)) return;
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://www.google.com/recaptcha/api.js?render=' + RECAPTCHA_SITE_KEY;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }, [isRecaptchaConfigured]);

  const getRecaptchaToken = async () => {
    if (!isRecaptchaConfigured) return null;
    try {
      if (window.grecaptcha && window.grecaptcha.execute) {
        return await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'admin_login' });
      }
      return null;
    } catch {
      return null;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('Enter username and password');
      return;
    }

    soundFX.playClick();
    setLoading(true);
    try {
      const recaptchaToken = await getRecaptchaToken();
      const payload = { username, password };
      if (recaptchaToken) payload.recaptchaToken = recaptchaToken;
      await api.post('/site-admin/login', payload);
      soundFX.playSuccess();
      navigate('/zeozeap-admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Access denied');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell stage="Verification" caption="Restricted admin console">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE_OUT }}>
        <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
          Control plane
        </Typography>
        <Typography variant="h2" sx={{ mb: 1, fontSize: '1.85rem', fontWeight: 500 }}>
          Site admin sign in
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>
          Authorized operators only. Sessions are logged and audited.
        </Typography>

        <Card sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <TextField
              fullWidth
              label="Admin username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlined sx={{ fontSize: 18, color: t.textMuted }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined sx={{ fontSize: 18, color: t.textMuted }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <ArrowForward sx={{ fontSize: 18 }} />}
            >
              {loading ? 'Verifying...' : 'Enter console'}
            </Button>
          </form>
        </Card>
      </motion.div>
    </AuthShell>
  );
};

export default SiteAdminLogin;

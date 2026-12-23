import React, { useState, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Box, Card, TextField, Button, Typography, InputAdornment,
  IconButton, Alert, CircularProgress, Checkbox, FormControlLabel,
  Divider, useTheme, useMediaQuery,
} from '@mui/material';
import {
  EmailOutlined, LockOutlined, ArrowForward, BusinessOutlined,
  VisibilityOutlined, VisibilityOffOutlined,
} from '@mui/icons-material';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import ReCAPTCHA from 'react-google-recaptcha';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import OtpVerification from '../components/auth/OtpVerification';
import AuthShell from '../components/auth/AuthShell';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
const RECAPTCHA_SITE_KEY = process.env.REACT_APP_RECAPTCHA_SITE_KEY || '';

const isGoogleConfigured = () =>
  GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID.length > 30 && GOOGLE_CLIENT_ID.includes('.apps.googleusercontent.com');

const isRecaptchaConfigured = () =>
  RECAPTCHA_SITE_KEY && RECAPTCHA_SITE_KEY.length > 30 && RECAPTCHA_SITE_KEY.startsWith('6Le');

const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { setUser } = useAuth();
  const recaptchaRef = useRef(null);

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [recaptchaError, setRecaptchaError] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useSEO({
    title: 'Create Account — LIA Cloud Invoicing',
    description: 'Sign up for a free LIA Cloud Invoicing workspace in seconds.',
    path: '/signup',
  });

  const shouldRenderRecaptcha = isRecaptchaConfigured() && !recaptchaError;

  const validateStep1 = () => {
    if (!formData.companyName || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSendOTP = async (e) => {
    e?.preventDefault();
    setError('');
    if (!validateStep1()) return;
    if (shouldRenderRecaptcha) {
      const token = recaptchaRef.current?.getValue();
      if (!token) {
        setError('Please complete the reCAPTCHA verification');
        return;
      }
      setRecaptchaToken(token);
    }
    try {
      soundFX.playClick();
      setLoading(true);
      await authAPI.sendSignupOTP({ email: formData.email });
      setSuccess('Verification code sent to your email.');
      setActiveStep(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send verification code');
      if (recaptchaRef.current) recaptchaRef.current.reset();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndCreate = async (code) => {
    if (code.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.verifySignupOTP({
        email: formData.email,
        otp: code,
        companyName: formData.companyName,
        password: formData.password,
        rememberMe,
        recaptchaToken,
      });
      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    await authAPI.sendSignupOTP({ email: formData.email });
    return true;
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.googleAuth({
        credential: credentialResponse.credential,
        rememberMe: false,
      });
      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError('Google signup failed. Please use email registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId={isGoogleConfigured() ? GOOGLE_CLIENT_ID : ''}>
      <AuthShell
        stage={activeStep === 0 ? 'Identity' : 'Verification'}
        caption="Create free workspace"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
        >
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
            {activeStep === 0 ? 'Step 01 · Account details' : 'Step 02 · Email verification'}
          </Typography>
          <Typography variant="h2" sx={{ mb: 1, fontSize: { xs: '1.5rem', sm: '1.85rem' }, fontWeight: 500 }}>
            {activeStep === 0 ? 'Create your workspace' : 'Verify your email'}
          </Typography>
          <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>
            {activeStep === 0
              ? 'Free forever — no credit card required.'
              : `Enter the 6-digit code sent to ${formData.email}`}
          </Typography>

          <Card sx={{ p: { xs: 2, sm: 3.5 } }}>
            {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
            {success && !error && <Alert severity="success" sx={{ mb: 2.5 }}>{success}</Alert>}

            {activeStep === 0 ? (
              <Box component="form" onSubmit={handleSendOTP} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Company or studio name"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BusinessOutlined sx={{ fontSize: 18, color: t.textMuted }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Email address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlined sx={{ fontSize: 18, color: t.textMuted }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
                <TextField
                  fullWidth
                  label="Confirm password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlined sx={{ fontSize: 18, color: t.textMuted }} />
                      </InputAdornment>
                    ),
                  }}
                />

                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                  }
                  label={<Typography variant="body2" sx={{ color: t.textSecondary }}>Keep me signed in</Typography>}
                />

                {shouldRenderRecaptcha && (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      width: '100%',
                      overflow: 'hidden',
                      '& > div': {
                        transform: { xs: 'scale(0.85)', sm: 'none' },
                        transformOrigin: 'center',
                      },
                    }}
                  >
                    <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={RECAPTCHA_SITE_KEY}
                      onChange={(token) => { setRecaptchaToken(token); setError(''); }}
                      onExpired={() => setRecaptchaToken(null)}
                      onErrored={() => setRecaptchaError(true)}
                      theme={isDark ? 'dark' : 'light'}
                    />
                  </Box>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <ArrowForward sx={{ fontSize: 18 }} />}
                >
                  {loading ? 'Sending code...' : 'Continue'}
                </Button>

                {isGoogleConfigured() && (
                  <>
                    <Divider sx={{ my: 0.5 }}>
                      <Typography variant="caption" sx={{ color: t.textMuted }}>or</Typography>
                    </Divider>
                    <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', overflow: 'hidden' }}>
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError('Google signup failed')}
                        theme={isDark ? 'filled_black' : 'outline'}
                        shape="rectangular"
                        width={isMobile ? '250' : '340'}
                      />
                    </Box>
                  </>
                )}
              </Box>
            ) : (
              <OtpVerification
                email={formData.email}
                onVerify={handleVerifyAndCreate}
                onResend={handleResendOTP}
                onBack={() => { soundFX.playClick(); setActiveStep(0); setError(''); }}
                loading={loading}
                error={error}
                expiryMinutes={10}
              />
            )}
          </Card>

          <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: t.textSecondary }}>
            Already have an account?{' '}
            <Link
              to="/login"
              onClick={() => soundFX.playClick()}
              style={{ color: t.accent, fontWeight: 500, textDecoration: 'none' }}
            >
              Sign in
            </Link>
          </Typography>
        </motion.div>
      </AuthShell>
    </GoogleOAuthProvider>
  );
};

export default SignupPage;

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Box, Card, TextField, Button, Typography, InputAdornment,
  IconButton, Alert, CircularProgress, Divider, Tabs, Tab,
  Checkbox, FormControlLabel, Dialog, DialogTitle, DialogContent, useTheme, useMediaQuery,
} from '@mui/material';
import {
  EmailOutlined, LockOutlined, VisibilityOutlined, VisibilityOffOutlined,
  ArrowForward, ArrowBack, RefreshOutlined, CloseOutlined,
} from '@mui/icons-material';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import OtpInput from '../components/auth/OtpInput';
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
  RECAPTCHA_SITE_KEY && RECAPTCHA_SITE_KEY.length > 30;

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { isAuthenticated, setUser } = useAuth();

  const [authTab, setAuthTab] = useState(0); // 0: Password, 1: Email OTP
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Email OTP state
  const [otpStep, setOtpStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [canResendOtp, setCanResendOtp] = useState(false);
  const otpTimerRef = useRef(null);

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState(0);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  useSEO({
    title: 'Sign In — LIA Cloud Invoicing',
    description: 'Sign in to your LIA Cloud Invoicing workspace via password, email OTP, or Google.',
    path: '/login',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    if (otpTimer > 0) {
      otpTimerRef.current = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResendOtp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (otpTimerRef.current) clearInterval(otpTimerRef.current);
    };
  }, [otpTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRecaptchaToken = useCallback(async () => {
    if (!isRecaptchaConfigured()) return null;
    try {
      if (window.grecaptcha && window.grecaptcha.execute) {
        return await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'login' });
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    const recaptchaValue = await getRecaptchaToken();

    try {
      soundFX.playClick();
      setLoading(true);
      const payload = { email, password, rememberMe };
      if (recaptchaValue) payload.recaptchaToken = recaptchaValue;

      const { data } = await authAPI.login(payload);

      if (data.require2FA) {
        sessionStorage.setItem('2fa_userId', data.userId);
        sessionStorage.setItem('2fa_rememberMe', String(rememberMe));
        sessionStorage.setItem('2fa_redirect', redirectTo);
        navigate('/verify-2fa');
        return;
      }

      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccess('');
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    try {
      soundFX.playClick();
      setLoading(true);
      await authAPI.sendLoginOTP({ email });
      setSuccess('One-time code sent to your email.');
      setOtpStep(2);
      setOtpTimer(120);
      setCanResendOtp(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send login code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = useCallback(async (code) => {
    if (code.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.verifyLoginOTP({ email, otp: code, rememberMe });
      if (data.require2FA) {
        sessionStorage.setItem('2fa_userId', data.userId);
        sessionStorage.setItem('2fa_rememberMe', String(rememberMe));
        sessionStorage.setItem('2fa_redirect', redirectTo);
        navigate('/verify-2fa');
        return;
      }
      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  }, [email, rememberMe, navigate, setUser, redirectTo]);

  const handleResendOTP = async () => {
    if (!canResendOtp) return;
    setError('');
    try {
      soundFX.playClick();
      setLoading(true);
      await authAPI.sendLoginOTP({ email });
      setOtpTimer(120);
      setCanResendOtp(false);
      setSuccess('A new code has been sent.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.googleAuth({
        credential: credentialResponse.credential,
        rememberMe,
      });
      soundFX.playSuccess();
      setUser(data.user);
      navigate(redirectTo, { replace: true });
    } catch {
      setError('Google sign-in failed. Please try email login.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOTP = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    if (!forgotEmail) {
      setForgotError('Please enter your account email');
      return;
    }
    try {
      soundFX.playClick();
      setForgotLoading(true);
      await authAPI.sendResetOTP({ email: forgotEmail });
      setForgotSuccess('Reset code sent to your email.');
      setForgotStep(1);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Could not send reset code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotVerifyOTP = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotOtp || forgotOtp.length !== 6 || forgotNewPassword.length < 6) {
      setForgotError('Enter the 6-digit code and a new password (min 6 characters).');
      return;
    }
    try {
      soundFX.playClick();
      setForgotLoading(true);
      await authAPI.verifyResetOTP({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword: forgotNewPassword,
      });
      soundFX.playSuccess();
      setForgotSuccess('Password updated. You can now sign in.');
      setTimeout(() => {
        setShowForgotPassword(false);
        setForgotStep(0);
        setForgotOtp('');
        setForgotNewPassword('');
      }, 1200);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Password reset failed.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId={isGoogleConfigured() ? GOOGLE_CLIENT_ID : ''}>
      <AuthShell
        stage={authTab === 1 && otpStep === 2 ? 'Verification' : 'Identity'}
        caption="Sign in to workspace"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
        >
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
            Authentication
          </Typography>
          <Typography variant="h2" sx={{ mb: 1, fontSize: { xs: '1.5rem', sm: '1.85rem' }, fontWeight: 500 }}>
            Sign in to LIA
          </Typography>
          <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>
            Access your invoices, clients, and receivables ledger.
          </Typography>

          <Card sx={{ p: { xs: 2, sm: 3.5 } }}>
            <Tabs
              value={authTab}
              onChange={(_, v) => {
                soundFX.playClick();
                setAuthTab(v);
                setError('');
                setSuccess('');
                setOtpStep(1);
              }}
              variant="fullWidth"
              sx={{
                mb: 3,
                minHeight: 38,
                borderBottom: `1px solid ${t.hairline}`,
                '& .MuiTab-root': {
                  minHeight: 38,
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                },
              }}
            >
              <Tab label="Password" />
              <Tab label="Email OTP" />
            </Tabs>

            {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}
            {success && !error && <Alert severity="success" sx={{ mb: 2.5 }}>{success}</Alert>}

            <AnimatePresence mode="wait">
              {authTab === 0 ? (
                <motion.form
                  key="password-tab"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  onSubmit={handlePasswordLogin}
                  style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  <TextField
                    fullWidth
                    label="Email address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                      }
                      label={<Typography variant="body2" sx={{ color: t.textSecondary }}>Remember me</Typography>}
                    />
                    <Button
                      size="small"
                      onClick={() => {
                        soundFX.playClick();
                        setForgotEmail(email);
                        setShowForgotPassword(true);
                      }}
                      sx={{ color: t.accent, fontSize: '0.8rem' }}
                    >
                      Forgot password
                    </Button>
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <ArrowForward sx={{ fontSize: 18 }} />}
                  >
                    {loading ? 'Signing in...' : 'Sign in'}
                  </Button>
                </motion.form>
              ) : (
                <motion.div
                  key={`otp-tab-${otpStep}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                >
                  {otpStep === 1 ? (
                    <Box component="form" onSubmit={handleSendOTP} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Email address"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlined sx={{ fontSize: 18, color: t.textMuted }} />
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
                        {loading ? 'Sending code...' : 'Send login code'}
                      </Button>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Typography variant="body2" sx={{ color: t.textSecondary }}>
                        Enter the 6-digit code sent to <strong>{email}</strong>
                      </Typography>
                      <OtpInput
                        length={6}
                        value={otp}
                        onChange={setOtp}
                        onComplete={handleVerifyOTP}
                        disabled={loading}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Button
                          size="small"
                          startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
                          onClick={() => { soundFX.playClick(); setOtpStep(1); setOtp(''); }}
                          sx={{ color: t.textSecondary }}
                        >
                          Change email
                        </Button>
                        <Button
                          size="small"
                          startIcon={<RefreshOutlined sx={{ fontSize: 15 }} />}
                          disabled={!canResendOtp || loading}
                          onClick={handleResendOTP}
                          sx={{ fontFamily: MONO, fontSize: '0.75rem' }}
                        >
                          {otpTimer > 0 ? formatTime(otpTimer) : 'Resend'}
                        </Button>
                      </Box>
                    </Box>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {isGoogleConfigured() && (
              <>
                <Divider sx={{ my: 2.5 }}>
                  <Typography variant="caption" sx={{ color: t.textMuted }}>or</Typography>
                </Divider>
                <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', overflow: 'hidden' }}>
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google sign-in failed')}
                    theme={isDark ? 'filled_black' : 'outline'}
                    shape="rectangular"
                    width={isMobile ? '250' : '340'}
                  />
                </Box>
              </>
            )}
          </Card>

          <Typography variant="body2" sx={{ textAlign: 'center', mt: 3, color: t.textSecondary }}>
            New to LIA?{' '}
            <Link
              to="/signup"
              onClick={() => soundFX.playClick()}
              style={{ color: t.accent, fontWeight: 500, textDecoration: 'none' }}
            >
              Create free account
            </Link>
          </Typography>
        </motion.div>

        {/* Forgot Password Dialog */}
        <Dialog
          open={showForgotPassword}
          onClose={() => setShowForgotPassword(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{
            sx: {
              mx: { xs: 1.5, sm: 2 },
              width: '100%',
              bgcolor: t.card,
              backgroundImage: 'none',
              border: `1px solid ${t.hairline}`,
              borderRadius: 2.5,
            },
          }}
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pb: 1 }}>
            <Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: t.accent, mb: 0.25 }}>
                Account recovery
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                Reset password
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => {
                soundFX.playClick();
                setShowForgotPassword(false);
              }}
              aria-label="Close reset password dialog"
              sx={{ color: t.textSecondary }}
            >
              <CloseOutlined fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ pt: 1.5 }}>
            {forgotError && <Alert severity="error" sx={{ mb: 2 }}>{forgotError}</Alert>}
            {forgotSuccess && <Alert severity="success" sx={{ mb: 2 }}>{forgotSuccess}</Alert>}

            {forgotStep === 0 ? (
              <Box component="form" onSubmit={handleForgotSendOTP} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                <Typography variant="body2" sx={{ color: t.textSecondary }}>
                  Enter your account email and we will send a 6-digit reset code.
                </Typography>
                <TextField
                  fullWidth
                  label="Account email"
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                />
                <Button type="submit" variant="contained" size="large" disabled={forgotLoading} fullWidth>
                  {forgotLoading ? 'Sending...' : 'Send reset code'}
                </Button>
              </Box>
            ) : (
              <Box component="form" onSubmit={handleForgotVerifyOTP} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                <TextField
                  fullWidth
                  label="6-digit reset code"
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value)}
                  inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                />
                <TextField
                  fullWidth
                  label="New password"
                  type="password"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                />
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() => {
                      soundFX.playClick();
                      setForgotStep(0);
                      setForgotError('');
                      setForgotSuccess('');
                    }}
                    sx={{ flex: { xs: '1 1 100%', sm: '0 0 auto' }, borderColor: t.hairlineStrong, color: t.textSecondary }}
                  >
                    Back
                  </Button>
                  <Button type="submit" variant="contained" size="large" disabled={forgotLoading} sx={{ flex: 1 }}>
                    {forgotLoading ? 'Updating...' : 'Update password'}
                  </Button>
                </Box>
              </Box>
            )}
          </DialogContent>
        </Dialog>
      </AuthShell>
    </GoogleOAuthProvider>
  );
};

export default LoginPage;

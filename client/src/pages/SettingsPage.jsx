import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Avatar, IconButton, Divider, Tabs, Tab,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, CircularProgress, Chip, List, ListItem,
  ListItemIcon, ListItemText, Skeleton, Switch, FormControlLabel,
  MenuItem,
} from '@mui/material';
import {
  PhotoCamera, Save, Key, Shield, QrCode, ContentCopy,
  Logout, DevicesOther, Computer, Smartphone, Tablet,
  LocationOn, AccessTime, Language as LanguageIcon, AttachMoney,
  NotificationsActive, NotificationsOff,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import AppPageHeader from '../components/common/AppPageHeader';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import useSEO from '../hooks/useSEO';
import { soundFX } from '../utils/soundEffects';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import OtpVerification from '../components/auth/OtpVerification';
import LanguageSwitcher from '../components/common/LanguageSwitcher';
import { CurrencySelector } from '../components/common/CurrencySelector';
import { Email } from '@mui/icons-material';
import { Google } from '@mui/icons-material';

const SettingsPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const tTokens = isDark ? TOKENS.dark : TOKENS.light;
  const { user, setUser } = useAuth();
  const { t } = useTranslation();

  useSEO({
    title: 'Settings',
    description: 'Configure workspace branding, account security, 2FA, and invoice preferences.',
    path: '/settings',
  });
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [changeEmailData, setChangeEmailData] = useState({ newEmail: '', password: '' });
  const [changeEmailLoading, setChangeEmailLoading] = useState(false);

  const [profile, setProfile] = useState({
    companyName: '', email: '', phone: '', taxId: '',
    billingAddress: { street: '', city: '', state: '', zip: '', country: '' }
  });

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const [twoFA, setTwoFA] = useState({ qrCode: null, secret: null, backupCodes: [], setupStep: 0, verifyCode: '' });
  const [open2FADialog, setOpen2FADialog] = useState(false);
  const [disable2FA, setDisable2FA] = useState({ open: false, code: '', password: '' });
  const [template, setTemplate] = useState('modern-minimal');
  const [currency, setCurrency] = useState('USD');

  const [reminderSettings, setReminderSettings] = useState({
    enabled: true,
    beforeDueDays: 3,
    afterDueDays: 1,
  });

  const [loggedDevices, setLoggedDevices] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        companyName: user.companyName || '', email: user.email || '', phone: user.phone || '',
        taxId: user.taxId || '', billingAddress: user.billingAddress || { street: '', city: '', state: '', zip: '', country: '' }
      });
      setTemplate(user.defaultTemplate || 'modern-minimal');
      setCurrency(user.preferredCurrency || 'USD');
      setReminderSettings({
        enabled: user.paymentReminders?.enabled ?? true,
        beforeDueDays: user.paymentReminders?.beforeDueDays ?? 3,
        afterDueDays: user.paymentReminders?.afterDueDays ?? 1,
      });
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 1) fetchDevices();
  }, [activeTab]);

  const fetchDevices = async () => {
    setDevicesLoading(true);
    try {
      const { data } = await authAPI.getDevices();
      setLoggedDevices(data.devices || []);
    } catch (err) {
      console.error('Failed to fetch devices');
    } finally {
      setDevicesLoading(false);
    }
  };

  const getDeviceIcon = (userAgent) => {
    const ua = (userAgent || '').toLowerCase();
    if (ua.includes('iphone') || ua.includes('android')) return <Smartphone />;
    if (ua.includes('ipad') || ua.includes('tablet')) return <Tablet />;
    return <Computer />;
  };

  const getDeviceName = (userAgent) => {
    const ua = (userAgent || '');
    if (ua.includes('iPhone')) return 'iPhone';
    if (ua.includes('Android')) return 'Android Phone';
    if (ua.includes('iPad')) return 'iPad';
    if (ua.includes('Macintosh') || ua.includes('Mac OS')) return 'Mac';
    if (ua.includes('Windows')) return 'Windows PC';
    if (ua.includes('Linux')) return 'Linux';
    if (ua.includes('Chrome')) return 'Chrome Browser';
    if (ua.includes('Firefox')) return 'Firefox Browser';
    if (ua.includes('Safari')) return 'Safari Browser';
    return 'Unknown Device';
  };

  const getBrowserName = (userAgent) => {
    const ua = (userAgent || '');
    if (ua.includes('Edg')) return 'Edge';
    if (ua.includes('Chrome')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari')) return 'Safari';
    if (ua.includes('Opera')) return 'Opera';
    return '';
  };

  const formatLastActive = (date) => {
    if (!date) return 'Unknown';
    const now = new Date();
    const d = new Date(date);
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return diffMins + ' min ago';
    if (diffHours < 24) return diffHours + ' hours ago';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return diffDays + ' days ago';
    return d.toLocaleDateString();
  };

  const handleChangeEmail = async () => {
    if (!changeEmailData.newEmail || !changeEmailData.password) {
        setError('Please fill in both fields');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(changeEmailData.newEmail)) {
        setError('Please enter a valid email address');
        return;
    }

    setChangeEmailLoading(true);
    setError('');
    
    try {
        const { data } = await authAPI.changeEmail({
            newEmail: changeEmailData.newEmail,
            password: changeEmailData.password,
        });
        
        setSuccess(data.message || 'Email changed successfully! Please login again.');
        setChangeEmailData({ newEmail: '', password: '' });
        
        // Logout after 2 seconds
        setTimeout(() => {
            authAPI.logout().then(() => navigate('/login'));
        }, 2000);
    } catch (err) {
        setError(err.response?.data?.message || 'Failed to change email');
    } finally {
        setChangeEmailLoading(false);
    }
};

  const handleUpdateProfile = async () => {
    setError(''); setSuccess(''); setLoading(true);
    try {
      const { data } = await authAPI.updateProfile({
        companyName: profile.companyName, phone: profile.phone,
        taxId: profile.taxId, billingAddress: profile.billingAddress,
        defaultTemplate: template, preferredCurrency: currency,
      });
      setUser(data.user);
      setSuccess(t('settings.profileUpdated'));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally { setLoading(false); }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError(''); setLoading(true);
    const formData = new FormData();
    formData.append('companyLogo', file);
    try {
      const { data } = await authAPI.updateProfile(formData);
      setUser(data.user);
      setSuccess(t('settings.logoUploaded'));
    } catch (err) { setError('Failed to upload logo'); }
    finally { setLoading(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError(''); setLoading(true);
    const formData = new FormData();
    formData.append('userAvatar', file);
    try {
      const { data } = await authAPI.updateProfile(formData);
      setUser(data.user);
      setSuccess(t('settings.avatarUploaded'));
    } catch (err) { setError('Failed to upload avatar'); }
    finally { setLoading(false); }
  };

  const handleChangePassword = async () => {
    setError(''); setSuccess('');
    if (passwords.newPassword !== passwords.confirmPassword) { setError('Passwords do not match'); return; }
    if (passwords.newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setSuccess(t('settings.passwordChanged'));
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => { authAPI.logout().then(() => navigate('/login')); }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally { setLoading(false); }
  };

  const handleStart2FASetup = async () => {
    setError(''); setLoading(true);
    try {
      await authAPI.sendSetup2FAOTP({ email: user.email });
      setTwoFA({ ...twoFA, setupStep: 1 });
      setOpen2FADialog(true);
      setSuccess('Verification code sent to your email');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send code');
    } finally { setLoading(false); }
  };

  const handleVerifyEmailOTPWithCode = async (code) => {
    setError(''); setLoading(true);
    try {
      await authAPI.verifySetup2FAOTP({ email: user.email, otp: code });
      const { data } = await authAPI.generate2FA();
      setTwoFA({ ...data, setupStep: 3 });
      setSuccess('Email verified! Scan QR code below.');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code');
    } finally { setLoading(false); }
  };

  const handleVerifyTOTP = async () => {
    setError(''); setLoading(true);
    try {
      await authAPI.enable2FA({ token: twoFA.verifyCode || twoFA.totpCode });
      setUser({ ...user, is2FAEnabled: true });
      setSuccess(t('settings.twofaEnabledMsg'));
      setOpen2FADialog(false);
      setTwoFA({ qrCode: null, secret: null, backupCodes: [], setupStep: 0, verifyCode: '', totpCode: '' });
    } catch (err) {
      setError('Invalid verification code');
    } finally { setLoading(false); }
  };

  const handleDisable2FA = async () => {
    setError(''); setLoading(true);
    try {
      await authAPI.disable2FA({ token: disable2FA.code, password: disable2FA.password });
      setUser({ ...user, is2FAEnabled: false });
      setSuccess(t('settings.twofaDisabledMsg'));
      setDisable2FA({ open: false, code: '', password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable 2FA');
    } finally { setLoading(false); }
  };

  const handleTemplateChange = async (newTemplate) => {
    setTemplate(newTemplate);
    try { await authAPI.updateProfile({ defaultTemplate: newTemplate }); setUser({ ...user, defaultTemplate: newTemplate }); }
    catch (err) { console.error('Failed to update template'); }
  };

  const handleCurrencyChange = async (newCurrency) => {
    setCurrency(newCurrency);
    try { await authAPI.updateProfile({ preferredCurrency: newCurrency }); setUser({ ...user, preferredCurrency: newCurrency }); }
    catch (err) { console.error('Failed to update currency'); }
  };

  const handleReminderChange = async (field, value) => {
    const updated = { ...reminderSettings, [field]: value };
    setReminderSettings(updated);
    try {
      await authAPI.updateProfile({ paymentReminders: updated });
      setUser({ ...user, paymentReminders: updated });
      setSuccess('Reminder settings updated!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      console.error('Failed to update reminder settings');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setSuccess(t('common.copied'));
    setTimeout(() => setSuccess(''), 2000);
  };

  const handleLogoutFromDevice = async () => {
    try { await authAPI.logout(); navigate('/login'); }
    catch (err) { console.error('Logout failed'); }
  };

  const handleLogoutAllDevices = async () => {
    if (!window.confirm('This will log you out from ALL devices including this one. Continue?')) return;
    setLoading(true);
    try {
      await authAPI.logoutAllDevices();
      setSuccess(t('settings.loggedOutAll'));
      setTimeout(() => { navigate('/login'); }, 1500);
    } catch (err) {
      setError('Failed to logout from all devices');
    } finally { setLoading(false); }
  };

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1050, mx: 'auto' }}>
      <AppPageHeader
        tag="Workspace · Configuration"
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
      />

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Tabs
        value={activeTab}
        onChange={(e, v) => { soundFX.playClick(); setActiveTab(v); }}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 3.5,
          minHeight: 44,
          borderBottom: `1px solid ${tTokens.hairline}`,
          '& .MuiTabs-indicator': {
            height: 2,
            bgcolor: tTokens.accent,
          },
          '& .MuiTab-root': {
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '0.875rem',
            minHeight: 44,
            px: { xs: 1.5, sm: 2.5 },
            color: tTokens.textSecondary,
            '&.Mui-selected': {
              color: tTokens.textPrimary,
              fontWeight: 600,
            },
          },
        }}
      >
        <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box component="span" sx={{ fontFamily: MONO, fontSize: '0.68rem', color: activeTab === 0 ? tTokens.accent : tTokens.textMuted }}>01</Box>{t('settings.profile')}</Box>} />
        <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box component="span" sx={{ fontFamily: MONO, fontSize: '0.68rem', color: activeTab === 1 ? tTokens.accent : tTokens.textMuted }}>02</Box>{t('settings.security')}</Box>} />
        <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box component="span" sx={{ fontFamily: MONO, fontSize: '0.68rem', color: activeTab === 2 ? tTokens.accent : tTokens.textMuted }}>03</Box>{t('settings.preferences')}</Box>} />
      </Tabs>

      <AnimatePresence mode="wait">
      {/* ============ PROFILE TAB ============ */}
      {activeTab === 0 && (
        <motion.div key="profile-tab" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card
                className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
                sx={{
                  height: '100%',
                  bgcolor: tTokens.card,
                  border: `1px solid ${tTokens.hairline}`,
                  boxShadow: 'none',
                }}
              >
                <CardContent sx={{ textAlign: 'center', p: { xs: 3, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Identity · Media
                  </Typography>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>{t('settings.branding')}</Typography>

                  <Box sx={{ position: 'relative', display: 'inline-block', mb: 1.5 }}>
                    <Avatar
                      src={user?.userAvatar || ''}
                      sx={{
                        width: 96,
                        height: 96,
                        bgcolor: tTokens.raised,
                        color: tTokens.textPrimary,
                        border: `1px solid ${tTokens.hairlineStrong}`,
                        fontSize: '2rem',
                        fontWeight: 600,
                        mx: 'auto',
                      }}
                    >
                      {!user?.userAvatar && (user?.companyName?.charAt(0) || 'U')}
                    </Avatar>
                    <IconButton
                      component="label"
                      onClick={() => soundFX.playClick()}
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        bgcolor: tTokens.accent,
                        color: '#fff',
                        width: 30,
                        height: 30,
                        border: `2px solid ${tTokens.card}`,
                        '&:hover': { bgcolor: tTokens.accent, opacity: 0.9 },
                      }}
                    >
                      <PhotoCamera sx={{ fontSize: 15 }} />
                      <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{t('settings.profileAvatar')}</Typography>

                  <Divider sx={{ my: 3, borderColor: tTokens.hairline }} />

                  <Box sx={{ position: 'relative', display: 'inline-block', mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 96,
                        height: 96,
                        borderRadius: 2.5,
                        mx: 'auto',
                        bgcolor: tTokens.raised,
                        border: `1px solid ${tTokens.hairlineStrong}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {user?.companyLogo ? (
                        <Box component="img" src={user.companyLogo} alt="Logo" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Typography sx={{ fontFamily: MONO, color: tTokens.textPrimary, fontWeight: 700, fontSize: '1.75rem' }}>LIA</Typography>
                      )}
                    </Box>
                    <IconButton
                      component="label"
                      onClick={() => soundFX.playClick()}
                      sx={{
                        position: 'absolute',
                        bottom: -6,
                        right: -6,
                        bgcolor: tTokens.accent,
                        color: '#fff',
                        width: 30,
                        height: 30,
                        border: `2px solid ${tTokens.card}`,
                        '&:hover': { bgcolor: tTokens.accent, opacity: 0.9 },
                      }}
                    >
                      <PhotoCamera sx={{ fontSize: 15 }} />
                      <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{t('settings.companyLogo')}</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={8}>
              <Card sx={{ bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
                    <Box>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                        Organization · Billing
                      </Typography>
                      <Typography variant="h6" fontWeight={600}>{t('settings.companyInfo')}</Typography>
                    </Box>
                    <Chip
                      label={user?.authProvider === 'google' ? 'Google Auth' : 'Email Auth'}
                      size="small"
                      sx={{ fontFamily: MONO, fontSize: '0.68rem', bgcolor: tTokens.raised, border: `1px solid ${tTokens.hairline}` }}
                    />
                  </Box>

                  <Grid container spacing={2.5}>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.companyName')} value={profile.companyName} onChange={(e) => setProfile({ ...profile, companyName: e.target.value })} /></Grid>
                    <Grid item xs={12} sm={6}><TextField fullWidth label={t('auth.email')} value={profile.email} disabled /></Grid>
                    <Grid item xs={12} sm={6}><TextField fullWidth label={t('settings.phone')} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Grid>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.taxId')} value={profile.taxId} onChange={(e) => setProfile({ ...profile, taxId: e.target.value })} /></Grid>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 0.5, borderColor: tTokens.hairline }} />
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: tTokens.textMuted, mt: 2 }}>
                        Billing Address
                      </Typography>
                    </Grid>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.streetAddress')} value={profile.billingAddress?.street || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, street: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.city')} value={profile.billingAddress?.city || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, city: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.state')} value={profile.billingAddress?.state || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, state: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.zip')} value={profile.billingAddress?.zip || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, zip: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.country')} value={profile.billingAddress?.country || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, country: e.target.value } })} /></Grid>
                  </Grid>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3.5 }}>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      onClick={() => { soundFX.playClick(); handleUpdateProfile(); }}
                      disabled={loading}
                      sx={{ textTransform: 'none', px: 3 }}
                    >
                      {loading ? <CircularProgress size={20} color="inherit" /> : t('settings.saveChanges')}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      )}

      {/* ============ SECURITY TAB ============ */}
      {activeTab === 1 && (
        <motion.div key="security-tab" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
          <Grid container spacing={3}>
            {/* Change Password */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Credentials · Password
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Key sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.changePassword')}</Typography>
                  </Box>
                  <TextField fullWidth label={t('settings.currentPassword')} type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} sx={{ mb: 2.5 }} />
                  <TextField fullWidth label={t('settings.newPassword')} type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} helperText="Minimum 6 characters" sx={{ mb: 2.5 }} />
                  <TextField fullWidth label={t('settings.confirmPassword')} type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} sx={{ mb: 3 }} />
                  <Button variant="contained" onClick={() => { soundFX.playClick(); handleChangePassword(); }} disabled={loading} sx={{ textTransform: 'none' }}>
                    {loading ? <CircularProgress size={20} color="inherit" /> : t('settings.updatePassword')}
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Change Email */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Identity · Email
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Email sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                    <Typography variant="h6" fontWeight={600}>Change Email</Typography>
                  </Box>

                  {user?.authProvider === 'google' ? (
                    <Box sx={{ p: 3, bgcolor: tTokens.raised, borderRadius: 2, border: `1px solid ${tTokens.hairline}`, textAlign: 'center' }}>
                      <Google sx={{ fontSize: 36, color: tTokens.textPrimary, mb: 1 }} />
                      <Typography variant="body2" fontWeight={600}>
                        Google-Authenticated Account
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, lineHeight: 1.6 }}>
                        Your email is managed by Google and cannot be changed here.
                      </Typography>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: tTokens.textPrimary, mt: 1.5 }}>
                        {user?.email}
                      </Typography>
                    </Box>
                  ) : (
                    <Box>
                      <Box sx={{ p: 1.5, mb: 2.5, borderRadius: 1.5, bgcolor: tTokens.raised, border: `1px solid ${tTokens.hairline}` }}>
                        <Typography variant="caption" color="text.secondary">
                          Changing your email will require you to log in again with the new address.
                        </Typography>
                      </Box>

                      <TextField
                        fullWidth
                        label="Current Email"
                        value={user?.email || ''}
                        disabled
                        sx={{ mb: 2.5 }}
                      />

                      <TextField
                        fullWidth
                        label="New Email Address"
                        type="email"
                        value={changeEmailData.newEmail}
                        onChange={(e) => setChangeEmailData({ ...changeEmailData, newEmail: e.target.value })}
                        placeholder="your-new-email@example.com"
                        sx={{ mb: 2.5 }}
                      />

                      <TextField
                        fullWidth
                        label="Confirm Password"
                        type="password"
                        value={changeEmailData.password}
                        onChange={(e) => setChangeEmailData({ ...changeEmailData, password: e.target.value })}
                        helperText="Enter your current password to confirm"
                        sx={{ mb: 3 }}
                      />

                      <Button
                        variant="contained"
                        onClick={() => { soundFX.playClick(); handleChangeEmail(); }}
                        disabled={changeEmailLoading || !changeEmailData.newEmail || !changeEmailData.password}
                        startIcon={changeEmailLoading ? <CircularProgress size={18} color="inherit" /> : <Save />}
                        sx={{ textTransform: 'none' }}
                      >
                        {changeEmailLoading ? 'Updating...' : 'Change Email'}
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* 2FA */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 2 }}>
                      <Box>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                          2FA · TOTP Verification
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Shield sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                          <Typography variant="h6" fontWeight={600}>{t('settings.twoFactorAuth')}</Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={user?.is2FAEnabled ? 'ENABLED' : 'DISABLED'}
                        size="small"
                        sx={{
                          fontFamily: MONO,
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          bgcolor: user?.is2FAEnabled ? 'rgba(52,211,153,0.12)' : tTokens.raised,
                          color: user?.is2FAEnabled ? tTokens.positive : tTokens.textMuted,
                          border: `1px solid ${user?.is2FAEnabled ? 'rgba(52,211,153,0.3)' : tTokens.hairline}`,
                        }}
                      />
                    </Box>
                    <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>
                      {user?.is2FAEnabled ? t('settings.twofaEnabled') : t('settings.twofaDisabled')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block', lineHeight: 1.6 }}>
                      {user?.is2FAEnabled ? t('settings.twofaProtected') : t('settings.twofaAdd')}
                    </Typography>
                  </Box>
                  <Box>
                    {user?.is2FAEnabled ? (
                      <Button variant="outlined" color="error" onClick={() => { soundFX.playClick(); setDisable2FA({ ...disable2FA, open: true }); }} sx={{ textTransform: 'none' }}>{t('settings.disable2fa')}</Button>
                    ) : (
                      <Button variant="contained" onClick={() => { soundFX.playClick(); handleStart2FASetup(); }} disabled={loading} startIcon={<Shield />} sx={{ textTransform: 'none' }}>{t('settings.setup2fa')}</Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Payment Reminders */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Automation · Reminders
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                    {reminderSettings.enabled ? (
                      <NotificationsActive sx={{ color: tTokens.accent, fontSize: 20 }} />
                    ) : (
                      <NotificationsOff sx={{ color: tTokens.textMuted, fontSize: 20 }} />
                    )}
                    <Typography variant="h6" fontWeight={600}>Payment Reminders</Typography>
                  </Box>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={reminderSettings.enabled}
                        onChange={(e) => { soundFX.playToggle(e.target.checked); handleReminderChange('enabled', e.target.checked); }}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {reminderSettings.enabled ? 'Auto Reminders Enabled' : 'Auto Reminders Disabled'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Automatically send payment reminders to your clients
                        </Typography>
                      </Box>
                    }
                    sx={{ mb: 2.5, mx: 0 }}
                  />

                  {reminderSettings.enabled && (
                    <Box>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            select
                            fullWidth
                            size="small"
                            label="Before Due Date"
                            value={reminderSettings.beforeDueDays}
                            onChange={(e) => handleReminderChange('beforeDueDays', parseInt(e.target.value, 10))}
                            helperText="Send reminder X days before due"
                          >
                            {[1, 2, 3, 5, 7, 14].map(d => (
                              <MenuItem key={d} value={d}>{d} days before</MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            select
                            fullWidth
                            size="small"
                            label="After Due Date"
                            value={reminderSettings.afterDueDays}
                            onChange={(e) => handleReminderChange('afterDueDays', parseInt(e.target.value, 10))}
                            helperText="Mark overdue X days after due"
                          >
                            {[1, 2, 3, 5, 7].map(d => (
                              <MenuItem key={d} value={d}>{d} days after</MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                      </Grid>

                      <Box sx={{ mt: 2.5, p: 2, bgcolor: tTokens.raised, borderRadius: 2, border: `1px solid ${tTokens.hairline}` }}>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: tTokens.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.75 }}>
                          Active Schedule
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Typography variant="caption" sx={{ fontFamily: MONO, color: tTokens.textPrimary }}>
                            • Reminder: {reminderSettings.beforeDueDays}d before due date
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: MONO, color: tTokens.negative }}>
                            • Overdue: {reminderSettings.afterDueDays}d after due date
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Logged-in Devices */}
            <Grid item xs={12}>
              <Card sx={{ bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, mb: 3, gap: 2 }}>
                    <Box>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                        Sessions · Active Devices
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DevicesOther sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                        <Typography variant="h6" fontWeight={600}>{t('settings.loggedDevices')}</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
                      <Button variant="outlined" startIcon={<Logout />} onClick={() => { soundFX.playClick(); handleLogoutFromDevice(); }} sx={{ flex: { xs: '1 1 auto', sm: 'none' }, textTransform: 'none', borderColor: tTokens.hairlineStrong, color: tTokens.textSecondary }}>
                        {t('settings.logoutThisDevice')}
                      </Button>
                      <Button variant="outlined" color="error" startIcon={<DevicesOther />} onClick={() => { soundFX.playClick(); handleLogoutAllDevices(); }} disabled={loading} sx={{ flex: { xs: '1 1 auto', sm: 'none' }, textTransform: 'none' }}>
                        {loading ? <CircularProgress size={18} color="inherit" /> : t('settings.logoutAllDevices')}
                      </Button>
                    </Box>
                  </Box>

                  {devicesLoading ? (
                    <Box>{[1, 2, 3].map((i) => (<Skeleton key={i} variant="rounded" height={70} sx={{ mb: 1 }} />))}</Box>
                  ) : loggedDevices.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <DevicesOther sx={{ fontSize: 44, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary">{t('common.noData')}</Typography>
                    </Box>
                  ) : (
                    <List disablePadding>
                      {loggedDevices.map((device, index) => (
                        <ListItem
                          key={device.id || index}
                          sx={{
                            px: { xs: 1.5, sm: 2 },
                            py: 1.75,
                            borderRadius: 2,
                            mb: 1,
                            bgcolor: device.isCurrent ? tTokens.raised : 'transparent',
                            border: `1px solid ${device.isCurrent ? tTokens.accent : tTokens.hairline}`,
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: { xs: 44, sm: 52 } }}>
                            <Box
                              sx={{
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                bgcolor: device.isCurrent ? 'rgba(232,93,58,0.12)' : tTokens.raised,
                                border: `1px solid ${tTokens.hairline}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: device.isCurrent ? tTokens.accent : tTokens.textSecondary,
                                fontSize: 20,
                              }}
                            >
                              {getDeviceIcon(device.userAgent)}
                            </Box>
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                <Typography variant="body2" fontWeight={600}>
                                  {getDeviceName(device.userAgent)} {getBrowserName(device.userAgent) ? `· ${getBrowserName(device.userAgent)}` : ''}
                                </Typography>
                                {device.isCurrent && (
                                  <Chip
                                    label={t('settings.currentDevice')}
                                    size="small"
                                    sx={{
                                      height: 20,
                                      fontFamily: MONO,
                                      fontSize: '0.62rem',
                                      fontWeight: 600,
                                      bgcolor: 'rgba(232,93,58,0.14)',
                                      color: tTokens.accent,
                                      border: `1px solid rgba(232,93,58,0.3)`,
                                    }}
                                  />
                                )}
                              </Box>
                            }
                            secondary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LocationOn sx={{ fontSize: 13, color: tTokens.textMuted }} />
                                  <Typography variant="caption" sx={{ fontFamily: MONO, color: tTokens.textSecondary }}>{device.ip}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <AccessTime sx={{ fontSize: 13, color: tTokens.textMuted }} />
                                  <Typography variant="caption" sx={{ fontFamily: MONO, color: tTokens.textSecondary }}>{formatLastActive(device.lastActive)}</Typography>
                                </Box>
                              </Box>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      )}

      {/* ============ PREFERENCES TAB ============ */}
      {activeTab === 2 && (
        <motion.div key="preferences-tab" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE_OUT }}>
          {/* Language & Currency */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Locale · Interface
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <LanguageIcon sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.language')}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{t('settings.languageDesc')}</Typography>
                  <LanguageSwitcher />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card sx={{ height: '100%', bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                    Currency · Default
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <AttachMoney sx={{ color: tTokens.textSecondary, fontSize: 20 }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.defaultCurrency')}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{t('settings.currencyDesc')}</Typography>
                  <CurrencySelector value={currency} onChange={handleCurrencyChange} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Invoice Template */}
          <Card sx={{ bgcolor: tTokens.card, border: `1px solid ${tTokens.hairline}`, boxShadow: 'none' }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: tTokens.accent, mb: 0.5 }}>
                PDF Export · Layout
              </Typography>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>{t('settings.invoiceTemplate')}</Typography>
              <Grid container spacing={2.5}>
                {[
                  { value: 'modern-minimal', label: t('settings.modernMinimal'), desc: 'Clean and contemporary design', code: '01' },
                  { value: 'classic-elegant', label: t('settings.classicElegant'), desc: 'Traditional professional layout', code: '02' },
                  { value: 'bold-compact', label: t('settings.boldCompact'), desc: 'Dense and impactful format', code: '03' },
                ].map((tpl) => {
                  const isActive = template === tpl.value;
                  return (
                    <Grid item xs={12} sm={4} key={tpl.value}>
                      <Card
                        className={isActive ? (isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light') : undefined}
                        onClick={() => { soundFX.playClick(); handleTemplateChange(tpl.value); }}
                        sx={{
                          height: '100%',
                          cursor: 'pointer',
                          bgcolor: isActive ? tTokens.raised : tTokens.bg,
                          border: `1px solid ${isActive ? tTokens.accent : tTokens.hairline}`,
                          boxShadow: 'none',
                          transition: 'border-color 160ms ease, background-color 160ms ease',
                          '&:hover': { borderColor: isActive ? tTokens.accent : tTokens.hairlineStrong },
                        }}
                      >
                        <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                          {/* Miniature PDF wireframe preview */}
                          <Box
                            sx={{
                              width: '100%',
                              height: 76,
                              borderRadius: 1.5,
                              p: 1.25,
                              bgcolor: tTokens.card,
                              border: `1px solid ${tTokens.hairline}`,
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                            }}
                          >
                            {tpl.value === 'modern-minimal' && (
                              <>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <Box sx={{ width: 22, height: 5, borderRadius: 0.5, bgcolor: tTokens.accent }} />
                                  <Box sx={{ width: 16, height: 4, borderRadius: 0.5, bgcolor: tTokens.hairlineStrong }} />
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
                                  <Box sx={{ width: '100%', height: 3, borderRadius: 0.5, bgcolor: tTokens.hairlineStrong }} />
                                  <Box sx={{ width: '75%', height: 3, borderRadius: 0.5, bgcolor: tTokens.hairline }} />
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                  <Box sx={{ width: 24, height: 5, borderRadius: 0.5, bgcolor: tTokens.textPrimary }} />
                                </Box>
                              </>
                            )}
                            {tpl.value === 'classic-elegant' && (
                              <>
                                <Box sx={{ borderBottom: `1px solid ${tTokens.hairlineStrong}`, pb: 0.75, display: 'flex', justifyContent: 'space-between' }}>
                                  <Box sx={{ width: 28, height: 5, borderRadius: 0.5, bgcolor: tTokens.textPrimary }} />
                                  <Box sx={{ width: 14, height: 5, borderRadius: 0.5, bgcolor: tTokens.accent }} />
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                  <Box sx={{ width: '100%', height: 3, bgcolor: tTokens.hairline }} />
                                  <Box sx={{ width: '100%', height: 3, bgcolor: tTokens.hairline }} />
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <Box sx={{ width: 18, height: 3, bgcolor: tTokens.hairlineStrong }} />
                                  <Box sx={{ width: 22, height: 4, bgcolor: tTokens.accent }} />
                                </Box>
                              </>
                            )}
                            {tpl.value === 'bold-compact' && (
                              <>
                                <Box sx={{ p: 0.5, borderRadius: 0.5, bgcolor: tTokens.raised, display: 'flex', justifyContent: 'space-between' }}>
                                  <Box sx={{ width: 26, height: 5, borderRadius: 0.5, bgcolor: tTokens.textPrimary }} />
                                  <Box sx={{ width: 14, height: 5, borderRadius: 0.5, bgcolor: tTokens.accent }} />
                                </Box>
                                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.5 }}>
                                  <Box sx={{ height: 6, borderRadius: 0.5, bgcolor: tTokens.hairlineStrong }} />
                                  <Box sx={{ height: 6, borderRadius: 0.5, bgcolor: tTokens.hairline }} />
                                </Box>
                                <Box sx={{ width: '100%', height: 5, borderRadius: 0.5, bgcolor: tTokens.accent }} />
                              </>
                            )}
                          </Box>

                          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                            <Typography fontWeight={600} variant="body2">
                              <Box component="span" sx={{ fontFamily: MONO, fontSize: '0.7rem', color: isActive ? tTokens.accent : tTokens.textMuted, mr: 0.75 }}>{tpl.code}</Box>
                              {tpl.label}
                            </Typography>
                            {isActive && (
                              <Chip
                                label={t('settings.active')}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontFamily: MONO,
                                  fontSize: '0.62rem',
                                  fontWeight: 600,
                                  bgcolor: 'rgba(232,93,58,0.14)',
                                  color: tTokens.accent,
                                  border: `1px solid rgba(232,93,58,0.3)`,
                                }}
                              />
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                            {tpl.desc}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      )}
      </AnimatePresence>

      {/* 2FA Setup Dialog */}
      <Dialog
        open={open2FADialog}
        onClose={() => { setOpen2FADialog(false); setTwoFA({ qrCode: null, secret: null, backupCodes: [], setupStep: 0, verifyCode: '', totpCode: '' }); }}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { bgcolor: tTokens.card, backgroundImage: 'none', border: `1px solid ${tTokens.hairline}`, borderRadius: 2.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 600, textAlign: 'center' }}>{twoFA.setupStep < 3 ? 'Verify Your Identity' : 'Setup Two-Factor Authentication'}</DialogTitle>
        <DialogContent>
          {twoFA.setupStep <= 2 && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>Email Verification Required</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>A code has been sent to <strong>{user?.email}</strong></Typography>
              <OtpVerification onVerify={handleVerifyEmailOTPWithCode} onResend={handleStart2FASetup} loading={loading} error={error} timerDuration={30} autoStart={true} title="Enter Verification Code" verifyButtonText="Verify Email" />
            </Box>
          )}
          {twoFA.setupStep === 3 && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography sx={{ mb: 2 }}>Scan this QR code with your authenticator app</Typography>
              {twoFA.qrCode && <Box component="img" src={twoFA.qrCode} alt="QR Code" sx={{ width: 200, height: 200, mb: 2, border: `1px solid ${tTokens.hairline}`, borderRadius: 2 }} />}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                <Typography variant="caption" sx={{ fontFamily: MONO, bgcolor: tTokens.raised, p: 1, borderRadius: 1, border: `1px solid ${tTokens.hairline}` }}>{twoFA.secret}</Typography>
                <IconButton size="small" onClick={() => { soundFX.playClick(); copyToClipboard(twoFA.secret); }}><ContentCopy fontSize="small" /></IconButton>
              </Box>
              <Typography fontWeight={600} sx={{ mt: 3, mb: 1 }}>Backup Codes</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mb: 3 }}>
                {(twoFA.backupCodes || []).map((code, i) => (<Chip key={i} label={code} variant="outlined" sx={{ fontFamily: MONO, fontSize: '0.8rem', borderColor: tTokens.hairlineStrong }} />))}
              </Box>
              <Button variant="contained" onClick={() => { soundFX.playClick(); setTwoFA({ ...twoFA, setupStep: 4 }); }} fullWidth size="large" sx={{ textTransform: 'none' }}>Continue</Button>
            </Box>
          )}
          {twoFA.setupStep === 4 && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>Verify Setup</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Enter the 6-digit code from your authenticator app</Typography>
              <OtpVerification onVerify={(code) => { setTwoFA({ ...twoFA, verifyCode: code }); handleVerifyTOTP(); }} onResend={() => Promise.resolve()} loading={loading} error={error} timerDuration={0} autoStart={false} showResend={false} title="" verifyButtonText="Enable 2FA" />
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Disable 2FA Dialog */}
      <Dialog
        open={disable2FA.open}
        onClose={() => setDisable2FA({ open: false, code: '', password: '' })}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { bgcolor: tTokens.card, backgroundImage: 'none', border: `1px solid ${tTokens.hairline}`, borderRadius: 2.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>{t('settings.disable2fa')}</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>Disabling 2FA will reduce your account security.</Alert>
          <TextField fullWidth label="2FA Code or Backup Code" value={disable2FA.code} onChange={(e) => setDisable2FA({ ...disable2FA, code: e.target.value })} sx={{ mb: 2.5 }} />
          <TextField fullWidth label={t('auth.password')} type="password" value={disable2FA.password} onChange={(e) => setDisable2FA({ ...disable2FA, password: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => { soundFX.playClick(); setDisable2FA({ open: false, code: '', password: '' }); }} sx={{ textTransform: 'none' }}>{t('common.cancel')}</Button>
          <Button variant="contained" color="error" onClick={() => { soundFX.playClick(); handleDisable2FA(); }} disabled={loading} sx={{ textTransform: 'none' }}>
            {loading ? <CircularProgress size={20} color="inherit" /> : t('settings.disable2fa')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SettingsPage;
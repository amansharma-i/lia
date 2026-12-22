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
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import AppPageHeader from '../components/common/AppPageHeader';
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
  const { user, setUser } = useAuth();
  const { t } = useTranslation();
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
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTab-root': { textTransform: 'none', fontWeight: 500 } }}
      >
        <Tab label={t('settings.profile')} />
        <Tab label={t('settings.security')} />
        <Tab label={t('settings.preferences')} />
      </Tabs>

      {/* ============ PROFILE TAB ============ */}
      {activeTab === 0 && (
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>{t('settings.branding')}</Typography>
                  <Box sx={{ position: 'relative', display: 'inline-block', mb: 3 }}>
                    <Avatar src={user?.userAvatar || ''} sx={{ width: 100, height: 100, bgcolor: 'primary.main', fontSize: '2.5rem', mx: 'auto' }}>
                      {!user?.userAvatar && (user?.companyName?.charAt(0) || 'U')}
                    </Avatar>
                    <IconButton component="label" sx={{ position: 'absolute', bottom: 0, right: 0, bgcolor: 'primary.main', color: 'white', width: 32, height: 32, '&:hover': { bgcolor: 'primary.dark' } }}>
                      <PhotoCamera sx={{ fontSize: 16 }} />
                      <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary">{t('settings.profileAvatar')}</Typography>
                  <Divider sx={{ my: 3 }} />
                  <Box sx={{ position: 'relative', display: 'inline-block' }}>
                    <Box sx={{ width: 100, height: 100, borderRadius: 3, mx: 'auto', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {user?.companyLogo ? (
                        <Box component="img" src={user.companyLogo} alt="Logo" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <Typography sx={{ color: 'white', fontWeight: 800, fontSize: '2rem' }}>L</Typography>
                      )}
                    </Box>
                    <IconButton component="label" sx={{ position: 'absolute', bottom: -8, right: -8, bgcolor: 'primary.main', color: 'white', width: 32, height: 32, '&:hover': { bgcolor: 'primary.dark' } }}>
                      <PhotoCamera sx={{ fontSize: 16 }} />
                      <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>{t('settings.companyLogo')}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>{t('settings.companyInfo')}</Typography>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.companyName')} value={profile.companyName} onChange={(e) => setProfile({ ...profile, companyName: e.target.value })} /></Grid>
                    <Grid item xs={12} sm={6}><TextField fullWidth label={t('auth.email')} value={profile.email} disabled /></Grid>
                    <Grid item xs={12} sm={6}><TextField fullWidth label={t('settings.phone')} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></Grid>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.taxId')} value={profile.taxId} onChange={(e) => setProfile({ ...profile, taxId: e.target.value })} /></Grid>
                    <Grid item xs={12}><TextField fullWidth label={t('settings.streetAddress')} value={profile.billingAddress?.street || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, street: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.city')} value={profile.billingAddress?.city || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, city: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.state')} value={profile.billingAddress?.state || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, state: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.zip')} value={profile.billingAddress?.zip || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, zip: e.target.value } })} /></Grid>
                    <Grid item xs={6} sm={4}><TextField fullWidth label={t('settings.country')} value={profile.billingAddress?.country || ''} onChange={(e) => setProfile({ ...profile, billingAddress: { ...profile.billingAddress, country: e.target.value } })} /></Grid>
                  </Grid>
                  <Button variant="contained" startIcon={<Save />} onClick={handleUpdateProfile} disabled={loading} sx={{ mt: 3, textTransform: 'none' }}>
                    {loading ? <CircularProgress size={20} /> : t('settings.saveChanges')}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      )}

      {/* ============ SECURITY TAB ============ */}
      {activeTab === 1 && (
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <Grid container spacing={3}>
            {/* Change Password */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Key sx={{ color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.changePassword')}</Typography>
                  </Box>
                  <TextField fullWidth label={t('settings.currentPassword')} type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} sx={{ mb: 2.5 }} />
                  <TextField fullWidth label={t('settings.newPassword')} type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} helperText="Minimum 6 characters" sx={{ mb: 2.5 }} />
                  <TextField fullWidth label={t('settings.confirmPassword')} type="password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} sx={{ mb: 3 }} />
                  <Button variant="contained" onClick={handleChangePassword} disabled={loading} sx={{ textTransform: 'none' }}>
                    {loading ? <CircularProgress size={20} /> : t('settings.updatePassword')}
                  </Button>
                </CardContent>
              </Card>
            </Grid>


<Grid item xs={12} md={6}>
    <Card>
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <Email sx={{ color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>Change Email</Typography>
            </Box>

            {user?.authProvider === 'google' ? (
                <Box sx={{ p: 3, bgcolor: 'rgba(33,150,243,0.05)', borderRadius: 2, border: '1px solid rgba(33,150,243,0.1)', textAlign: 'center' }}>
                    <Google sx={{ fontSize: 40, color: '#4285F4', mb: 1 }} />
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                        Google-Authenticated Account
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        Your email is managed by Google and cannot be changed here.
                        Current email: <strong>{user?.email}</strong>
                    </Typography>
                </Box>
            ) : (
                <Box>
                    <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                        Changing your email will require you to login again with the new email.
                    </Alert>
                    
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
                        onClick={handleChangeEmail}
                        disabled={changeEmailLoading || !changeEmailData.newEmail || !changeEmailData.password}
                        startIcon={changeEmailLoading ? <CircularProgress size={18} /> : <Save />}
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
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <Shield sx={{ color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.twoFactorAuth')}</Typography>
                  </Box>
                  <Typography fontWeight={600}>{user?.is2FAEnabled ? t('settings.twofaEnabled') : t('settings.twofaDisabled')}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                    {user?.is2FAEnabled ? t('settings.twofaProtected') : t('settings.twofaAdd')}
                  </Typography>
                  {user?.is2FAEnabled ? (
                    <Button variant="outlined" color="error" onClick={() => setDisable2FA({ ...disable2FA, open: true })} sx={{ textTransform: 'none' }}>{t('settings.disable2fa')}</Button>
                  ) : (
                    <Button variant="contained" onClick={handleStart2FASetup} disabled={loading} startIcon={<Shield />} sx={{ textTransform: 'none' }}>{t('settings.setup2fa')}</Button>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Payment Reminders */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    {reminderSettings.enabled ? (
                      <NotificationsActive sx={{ color: 'primary.main' }} />
                    ) : (
                      <NotificationsOff sx={{ color: 'text.secondary' }} />
                    )}
                    <Typography variant="h6" fontWeight={600}>Payment Reminders</Typography>
                  </Box>
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={reminderSettings.enabled}
                        onChange={(e) => handleReminderChange('enabled', e.target.checked)}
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
                    sx={{ mb: 3 }}
                  />

                  {reminderSettings.enabled && (
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="body2" fontWeight={600} sx={{ mb: 2 }}>Reminder Schedule</Typography>
                      
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            select
                            fullWidth
                            size="small"
                            label="Before Due Date"
                            value={reminderSettings.beforeDueDays}
                            onChange={(e) => handleReminderChange('beforeDueDays', parseInt(e.target.value))}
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
                            onChange={(e) => handleReminderChange('afterDueDays', parseInt(e.target.value))}
                            helperText="Mark overdue X days after due"
                          >
                            {[1, 2, 3, 5, 7].map(d => (
                              <MenuItem key={d} value={d}>{d} days after</MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                      </Grid>

                      <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(33,150,243,0.05)', borderRadius: 2, border: '1px solid rgba(33,150,243,0.1)' }}>
                        <Typography variant="caption" color="text.secondary">
                          With these settings:
                        </Typography>
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Typography variant="caption" color="primary.main">
                            Reminder sent {reminderSettings.beforeDueDays} days before due date
                          </Typography>
                          <Typography variant="caption" color="error.main">
                            Invoice marked overdue {reminderSettings.afterDueDays} days after due date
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
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DevicesOther sx={{ color: 'primary.main' }} />
                      <Typography variant="h6" fontWeight={600}>{t('settings.loggedDevices')}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button variant="outlined" startIcon={<Logout />} onClick={handleLogoutFromDevice} sx={{ textTransform: 'none', borderColor: 'divider', color: 'text.secondary' }}>
                        {t('settings.logoutThisDevice')}
                      </Button>
                      <Button variant="contained" color="error" startIcon={<DevicesOther />} onClick={handleLogoutAllDevices} disabled={loading}
                        sx={{ textTransform: 'none', boxShadow: '0 0 20px rgba(244,67,54,0.3)' }}>
                        {loading ? <CircularProgress size={18} color="inherit" /> : t('settings.logoutAllDevices')}
                      </Button>
                    </Box>
                  </Box>

                  {devicesLoading ? (
                    <Box>{[1, 2, 3].map((i) => (<Skeleton key={i} variant="rounded" height={70} sx={{ mb: 1 }} />))}</Box>
                  ) : loggedDevices.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <DevicesOther sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                      <Typography color="text.secondary">{t('common.noData')}</Typography>
                    </Box>
                  ) : (
                    <List disablePadding>
                      {loggedDevices.map((device, index) => (
                        <ListItem key={device.id || index} sx={{ px: 2, py: 2, borderRadius: 2, mb: 1, bgcolor: device.isCurrent ? 'rgba(216,27,96,0.04)' : 'transparent', border: '1px solid', borderColor: device.isCurrent ? 'rgba(216,27,96,0.2)' : 'divider' }}>
                          <ListItemIcon sx={{ minWidth: 50 }}>
                            <Box sx={{ width: 44, height: 44, borderRadius: 2.5, bgcolor: device.isCurrent ? 'rgba(216,27,96,0.1)' : 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', color: device.isCurrent ? 'primary.main' : 'text.secondary', fontSize: 22 }}>
                              {getDeviceIcon(device.userAgent)}
                            </Box>
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" fontWeight={600}>
                                  {getDeviceName(device.userAgent)} {getBrowserName(device.userAgent) ? 'Â· ' + getBrowserName(device.userAgent) : ''}
                                </Typography>
                                {device.isCurrent && <Chip label={t('settings.currentDevice')} size="small" color="primary" sx={{ height: 20, fontSize: '0.6rem', fontWeight: 600 }} />}
                              </Box>
                            }
                            secondary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LocationOn sx={{ fontSize: 12, color: 'text.disabled' }} />
                                  <Typography variant="caption" color="text.secondary">{device.ip}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <AccessTime sx={{ fontSize: 12, color: 'text.disabled' }} />
                                  <Typography variant="caption" color="text.secondary">{formatLastActive(device.lastActive)}</Typography>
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
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          {/* Language & Currency */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LanguageIcon sx={{ color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.language')}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('settings.languageDesc')}</Typography>
                  <LanguageSwitcher />
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AttachMoney sx={{ color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight={600}>{t('settings.defaultCurrency')}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{t('settings.currencyDesc')}</Typography>
                  <CurrencySelector value={currency} onChange={handleCurrencyChange} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Invoice Template */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>{t('settings.invoiceTemplate')}</Typography>
              <Grid container spacing={2}>
                {[
                  { value: 'modern-minimal', label: t('settings.modernMinimal'), desc: 'Clean and contemporary design' },
                  { value: 'classic-elegant', label: t('settings.classicElegant'), desc: 'Traditional professional layout' },
                  { value: 'bold-compact', label: t('settings.boldCompact'), desc: 'Dense and impactful format' },
                ].map((tpl) => (
                  <Grid item xs={12} sm={4} key={tpl.value}>
                    <Card
                      onClick={() => { soundFX.playClick(); handleTemplateChange(tpl.value); }}
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        border: '1px solid',
                        borderColor: template === tpl.value ? 'primary.main' : 'divider',
                        bgcolor: template === tpl.value ? 'action.selected' : 'background.paper',
                        transition: 'border-color 160ms ease, background-color 160ms ease',
                        '&:hover': { borderColor: 'primary.main' },
                      }}
                    >
                      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
                        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                          <Typography fontWeight={500}>{tpl.label}</Typography>
                          {template === tpl.value && (
                            <Chip label={t('settings.active')} color="primary" size="small" sx={{ height: 22 }} />
                          )}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                          {tpl.desc}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* 2FA Setup Dialog */}
      <Dialog open={open2FADialog} onClose={() => { setOpen2FADialog(false); setTwoFA({ qrCode: null, secret: null, backupCodes: [], setupStep: 0, verifyCode: '', totpCode: '' }); }} maxWidth="sm" fullWidth>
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
              {twoFA.qrCode && <Box component="img" src={twoFA.qrCode} alt="QR Code" sx={{ width: 200, height: 200, mb: 2, border: '1px solid #E0E0E0', borderRadius: 2 }} />}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 2 }}>
                <Typography variant="caption" sx={{ fontFamily: 'monospace', bgcolor: 'action.hover', p: 1, borderRadius: 1 }}>{twoFA.secret}</Typography>
                <IconButton size="small" onClick={() => copyToClipboard(twoFA.secret)}><ContentCopy fontSize="small" /></IconButton>
              </Box>
              <Typography fontWeight={600} sx={{ mt: 3, mb: 1 }}>Backup Codes</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mb: 3 }}>
                {(twoFA.backupCodes || []).map((code, i) => (<Chip key={i} label={code} variant="outlined" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }} />))}
              </Box>
              <Button variant="contained" onClick={() => setTwoFA({ ...twoFA, setupStep: 4 })} fullWidth size="large" sx={{ textTransform: 'none' }}>Continue</Button>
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
      <Dialog open={disable2FA.open} onClose={() => setDisable2FA({ open: false, code: '', password: '' })} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>{t('settings.disable2fa')}</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>Disabling 2FA will reduce your account security.</Alert>
          <TextField fullWidth label="2FA Code or Backup Code" value={disable2FA.code} onChange={(e) => setDisable2FA({ ...disable2FA, code: e.target.value })} sx={{ mb: 2.5 }} />
          <TextField fullWidth label={t('auth.password')} type="password" value={disable2FA.password} onChange={(e) => setDisable2FA({ ...disable2FA, password: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setDisable2FA({ open: false, code: '', password: '' })} sx={{ textTransform: 'none' }}>{t('common.cancel')}</Button>
          <Button variant="contained" color="error" onClick={handleDisable2FA} disabled={loading} sx={{ textTransform: 'none' }}>
            {loading ? <CircularProgress size={20} /> : t('settings.disable2fa')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SettingsPage;
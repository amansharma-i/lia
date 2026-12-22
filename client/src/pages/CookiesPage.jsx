import React, { useState } from 'react';
import {
  Box, Container, Typography, Card, Switch, Button, Alert, Divider, useTheme,
} from '@mui/material';
import { CookieOutlined, CheckCircleOutlined, RestartAlt } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useCookieConsent } from '../contexts/CookieContext';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const CookiesPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const {
    preferences,
    savePreferences,
    acceptAllCookies,
    declineOptionalCookies,
    resetConsent,
  } = useCookieConsent();

  const [localPrefs, setLocalPrefs] = useState({
    essential: true,
    analytics: Boolean(preferences?.analytics),
    preferences: Boolean(preferences?.preferences),
  });
  const [savedNotice, setSavedNotice] = useState('');

  useSEO({
    title: 'Cookie Settings — LIA Cloud Invoicing',
    description: 'Manage your essential, analytics, and preference cookie settings for LIA Cloud Invoicing.',
    path: '/cookies',
  });

  const handleToggle = (key) => {
    const next = !localPrefs[key];
    setLocalPrefs((prev) => ({ ...prev, [key]: next }));
    soundFX.playToggle(next);
    setSavedNotice('');
  };

  const handleSave = () => {
    savePreferences(localPrefs);
    soundFX.playSuccess();
    setSavedNotice('Cookie preferences saved.');
  };

  const handleAcceptAll = () => {
    const all = { essential: true, analytics: true, preferences: true };
    setLocalPrefs(all);
    acceptAllCookies();
    soundFX.playSuccess();
    setSavedNotice('All cookies enabled.');
  };

  const handleDeclineOptional = () => {
    const minimal = { essential: true, analytics: false, preferences: false };
    setLocalPrefs(minimal);
    declineOptionalCookies();
    soundFX.playClick();
    setSavedNotice('Optional cookies disabled. Essential cookies remain active.');
  };

  const categories = [
    {
      key: 'essential',
      label: 'Essential cookies',
      code: '01 · Required',
      desc: 'Used for HTTP-only JWT authentication, 2FA verification state, and CSRF/security protection. Cannot be disabled.',
      locked: true,
    },
    {
      key: 'analytics',
      label: 'Analytics cookies',
      code: '02 · Optional',
      desc: 'Helps measure page performance, error diagnostics, and feature reliability without selling personal data.',
      locked: false,
    },
    {
      key: 'preferences',
      label: 'Preference cookies',
      code: '03 · Optional',
      desc: 'Remembers your light/dark color theme, sound toggle, language, and default currency display.',
      locked: false,
    },
  ];

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />

      <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 }, flex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Box
            className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
            sx={{
              p: { xs: 3, md: 4 },
              mb: 4,
              borderRadius: '14px',
              border: `1px solid ${t.hairlineStrong}`,
              bgcolor: t.card,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 0.75 }}>
                Privacy controls
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mb: 0.5 }}>
                Cookie Settings
              </Typography>
              <Typography variant="body2" sx={{ color: t.textSecondary }}>
                Adjust which cookies LIA stores in your browser.
              </Typography>
            </Box>
            <CookieOutlined sx={{ fontSize: 32, color: t.accent }} />
          </Box>
        </motion.div>

        {savedNotice && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {savedNotice}
          </Alert>
        )}

        <Card sx={{ p: { xs: 3, md: 4 } }}>
          {categories.map((cat, idx) => (
            <Box key={cat.key}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                  py: 2,
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: cat.locked ? t.positive : t.accent, mb: 0.5 }}>
                    {cat.code}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 500, mb: 0.75 }}>
                    {cat.label}
                  </Typography>
                  <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.65 }}>
                    {cat.desc}
                  </Typography>
                </Box>
                <Switch
                  checked={localPrefs[cat.key]}
                  disabled={cat.locked}
                  onChange={() => handleToggle(cat.key)}
                  inputProps={{ 'aria-label': cat.label }}
                />
              </Box>
              {idx < categories.length - 1 && <Divider sx={{ borderColor: t.hairline }} />}
            </Box>
          ))}

          <Divider sx={{ my: 3, borderColor: t.hairline }} />

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              variant="text"
              startIcon={<RestartAlt sx={{ fontSize: 17 }} />}
              onClick={() => {
                soundFX.playClick();
                resetConsent();
                setSavedNotice('Consent banner reopened.');
              }}
              sx={{ color: t.textSecondary }}
            >
              Reopen consent bar
            </Button>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              <Button variant="outlined" onClick={handleDeclineOptional}>
                Decline optional
              </Button>
              <Button variant="outlined" onClick={handleSave}>
                Save preferences
              </Button>
              <Button
                variant="contained"
                startIcon={<CheckCircleOutlined sx={{ fontSize: 17 }} />}
                onClick={handleAcceptAll}
              >
                Accept all
              </Button>
            </Box>
          </Box>
        </Card>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default CookiesPage;

import React, { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Card, Grid, Button, Chip, useTheme,
} from '@mui/material';
import { RefreshOutlined, ContentCopyOutlined, CheckOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const ENDPOINT_GROUPS = [
  {
    code: '01',
    name: 'Health & System',
    routes: [
      { method: 'GET', path: '/api/health', desc: 'Database connectivity, uptime, and service health' },
      { method: 'GET', path: '/api/maintenance-check', desc: 'Current maintenance mode status' },
    ],
  },
  {
    code: '02',
    name: 'Authentication',
    routes: [
      { method: 'POST', path: '/api/auth/login', desc: 'Password authentication with optional 2FA challenge' },
      { method: 'POST', path: '/api/auth/send-login-otp', desc: 'Dispatch one-time login code via email' },
      { method: 'POST', path: '/api/auth/verify-signup-otp', desc: 'Verify email OTP and create workspace' },
      { method: 'POST', path: '/api/auth/verify-2fa', desc: 'Complete TOTP or backup-code verification' },
      { method: 'GET', path: '/api/auth/me', desc: 'Fetch authenticated workspace profile' },
    ],
  },
  {
    code: '03',
    name: 'Invoices & Analytics',
    routes: [
      { method: 'GET', path: '/api/invoices', desc: 'List and filter workspace invoices' },
      { method: 'POST', path: '/api/invoices', desc: 'Create draft or issued invoice with line items' },
      { method: 'GET', path: '/api/analytics/dashboard', desc: 'Revenue trends, status counts, and aging buckets' },
      { method: 'GET', path: '/api/invoices/export/csv', desc: 'Export filtered invoices as CSV' },
    ],
  },
  {
    code: '04',
    name: 'Clients, Products & Comms',
    routes: [
      { method: 'GET', path: '/api/clients', desc: 'List directory clients' },
      { method: 'GET', path: '/api/products', desc: 'List catalog products and services' },
      { method: 'GET', path: '/api/notifications', desc: 'Fetch in-app alerts and unread counts' },
      { method: 'POST', path: '/api/newsletter/subscribe', desc: 'Subscribe email to updates and notifications' },
    ],
  },
];

const ApiPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(true);
  const [copiedPath, setCopiedPath] = useState('');

  useSEO({
    title: 'API Reference — LIA Cloud Invoicing',
    description: 'REST API endpoints, live health status, and authentication overview for LIA Cloud Invoicing.',
    path: '/api',
  });

  const checkHealth = async () => {
    try {
      setChecking(true);
      const { data } = await api.get('/health');
      setHealth(data);
    } catch {
      setHealth({ success: false, database: 'Unavailable' });
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const copyPath = (path) => {
    navigator.clipboard?.writeText(path);
    soundFX.playClick();
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(''), 1500);
  };

  const methodColor = (m) => {
    if (m === 'GET') return t.positive;
    if (m === 'POST') return t.accent;
    return t.textSecondary;
  };

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 }, flex: 1 }}>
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
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
              flexDirection: { xs: 'column', md: 'row' },
              gap: 3,
            }}
          >
            <Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 0.75 }}>
                REST API · v2.0.0
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mb: 0.75 }}>
                LIA API Reference
              </Typography>
              <Typography variant="body2" sx={{ color: t.textSecondary, maxWidth: 540 }}>
                Unified Express serverless API serving authentication, invoices, clients, products, analytics, and notifications under <span className="mono">/api/*</span>.
              </Typography>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: '10px',
                border: `1px solid ${t.hairline}`,
                bgcolor: t.raised,
                minWidth: 240,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: health?.success ? t.positive : t.negative,
                    }}
                  />
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary }}>
                    {checking ? 'Checking...' : health?.success ? 'API Healthy' : 'Offline'}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  onClick={() => { soundFX.playClick(); checkHealth(); }}
                  startIcon={<RefreshOutlined sx={{ fontSize: 14 }} />}
                  sx={{ minWidth: 'auto', fontSize: '0.72rem', py: 0.25 }}
                >
                  Ping
                </Button>
              </Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                Database: {health?.database || '—'}
              </Typography>
            </Box>
          </Box>
        </motion.div>

        <Grid container spacing={2.5}>
          {ENDPOINT_GROUPS.map((group) => (
            <Grid item xs={12} md={6} key={group.code}>
              <Card sx={{ height: '100%', p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary }}>
                    {group.name}
                  </Typography>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.accent }}>
                    {group.code}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {group.routes.map((r) => {
                    const isCopied = copiedPath === r.path;
                    return (
                      <Box
                        key={r.path}
                        onClick={() => copyPath(r.path)}
                        sx={{
                          p: 1.5,
                          borderRadius: '10px',
                          border: `1px solid ${t.hairline}`,
                          bgcolor: t.bg,
                          cursor: 'pointer',
                          transition: 'border-color 140ms ease',
                          '&:hover': { borderColor: t.hairlineStrong },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                            <Chip
                              label={r.method}
                              size="small"
                              sx={{
                                height: 20,
                                fontFamily: MONO,
                                fontSize: '0.65rem',
                                bgcolor: t.raised,
                                color: methodColor(r.method),
                                border: `1px solid ${t.hairline}`,
                              }}
                            />
                            <Typography sx={{ fontFamily: MONO, fontSize: '0.78rem', color: t.textPrimary }} noWrap>
                              {r.path}
                            </Typography>
                          </Box>
                          {isCopied ? (
                            <CheckOutlined sx={{ fontSize: 15, color: t.positive }} />
                          ) : (
                            <ContentCopyOutlined sx={{ fontSize: 14, color: t.textMuted }} />
                          )}
                        </Box>
                        <Typography variant="caption" sx={{ color: t.textSecondary }}>
                          {r.desc}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default ApiPage;

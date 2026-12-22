import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Button, Grid, IconButton, Divider, useTheme,
} from '@mui/material';
import {
  ReceiptLongOutlined, SpeedOutlined, SecurityOutlined, AutoGraphOutlined,
  Inventory2Outlined, PaidOutlined, DarkModeOutlined, LightModeOutlined,
  ArrowForward,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useThemeContext } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import SoundToggle from '../components/common/SoundToggle';
import PublicFooter from '../components/common/PublicFooter';
import HeroCanvas from '../components/hero/HeroCanvas';
import HeroDashboardShowcase from '../components/hero/HeroDashboardShowcase';
import InteractiveFlowDiagram from '../components/diagrams/InteractiveFlowDiagram';
import useSEO from '../hooks/useSEO';

const FEATURES = [
  {
    icon: ReceiptLongOutlined,
    title: 'Structured invoices',
    desc: 'Line items, tax rates, discounts, and three print-ready PDF templates with automatic totals.',
  },
  {
    icon: SpeedOutlined,
    title: 'Direct email dispatch',
    desc: 'Send PDF invoices straight from your workspace and follow status from draft to settled.',
  },
  {
    icon: SecurityOutlined,
    title: 'Account protection',
    desc: 'TOTP two-factor authentication, backup codes, Google OAuth, and encrypted sessions.',
  },
  {
    icon: AutoGraphOutlined,
    title: 'Receivables analytics',
    desc: 'Monthly revenue trends, invoice aging buckets, and interactive cashflow topology.',
  },
  {
    icon: Inventory2Outlined,
    title: 'Product catalog',
    desc: 'Save recurring services and SKUs with preset rates to populate new invoices in one click.',
  },
  {
    icon: PaidOutlined,
    title: 'Multi-rail payment log',
    desc: 'Record settlements across Stripe, PayPal, UPI, Razorpay, bank transfer, or crypto with barcodes.',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { toggleTheme } = useThemeContext();
  const { isAuthenticated } = useAuth();

  useSEO({
    title: 'LIA Cloud Invoicing — Free Modern Invoicing & Payment Tracking',
    description:
      'Create structured PDF invoices, track multi-rail payments, manage clients, and monitor receivables with zero subscription fees.',
    path: '/',
  });

  const scrollToSection = (id) => {
    soundFX.playClick();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh', position: 'relative' }}>
      {/* Quiet Architectural Top Bar */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          bgcolor: isDark ? 'rgba(18, 19, 22, 0.88)' : 'rgba(247, 245, 240, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${t.hairline}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            component="nav"
            aria-label="Primary navigation"
            sx={{
              height: 68,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box
              onClick={() => {
                soundFX.playClick();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            >
              <Box
                component="img"
                src="/logo.png"
                alt="LIA Cloud Invoicing"
                sx={{ height: 52, width: 'auto', objectFit: 'contain' }}
              />
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
              <Button onClick={() => scrollToSection('architecture')} sx={{ color: t.textSecondary, fontSize: '0.875rem' }}>
                Flow diagram
              </Button>
              <Button onClick={() => scrollToSection('features')} sx={{ color: t.textSecondary, fontSize: '0.875rem' }}>
                Capabilities
              </Button>
              <Button onClick={() => { soundFX.playClick(); navigate('/about'); }} sx={{ color: t.textSecondary, fontSize: '0.875rem' }}>
                About
              </Button>
              <Button onClick={() => { soundFX.playClick(); navigate('/privacy'); }} sx={{ color: t.textSecondary, fontSize: '0.875rem' }}>
                Privacy
              </Button>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SoundToggle />
              <IconButton
                onClick={() => {
                  soundFX.playToggle(!isDark);
                  toggleTheme();
                }}
                size="small"
                aria-label="Toggle color theme"
                sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
              >
                {isDark ? <LightModeOutlined sx={{ fontSize: 17 }} /> : <DarkModeOutlined sx={{ fontSize: 17 }} />}
              </IconButton>

              {isAuthenticated ? (
                <Button
                  variant="contained"
                  onClick={() => {
                    soundFX.playClick();
                    navigate('/dashboard');
                  }}
                  sx={{ ml: 0.5 }}
                >
                  Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      soundFX.playClick();
                      navigate('/login');
                    }}
                    sx={{ color: t.textSecondary, display: { xs: 'none', sm: 'inline-flex' } }}
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => {
                      soundFX.playClick();
                      navigate('/signup');
                    }}
                  >
                    Start free
                  </Button>
                </>
              )}
            </Box>
          </Box>
        </Container>
      </Box>

      <Box component="main">
        {/* Unique Animated Canvas + Live Dashboard Showcase Hero */}
        <Box
          component="section"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            pt: { xs: 7, md: 10 },
            pb: { xs: 8, md: 12 },
            borderBottom: `1px solid ${t.hairline}`,
          }}
        >
          <HeroCanvas />

          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_OUT }}
            >
              <Box sx={{ maxWidth: 680, mb: { xs: 5, md: 6 } }}>
                <Typography
                  sx={{
                    fontFamily: MONO,
                    fontSize: '0.75rem',
                    color: t.accent,
                    mb: 1.75,
                  }}
                >
                  Cloud invoicing · Free forever
                </Typography>

                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: '2.35rem', sm: '3.25rem', md: '3.75rem' },
                    fontWeight: 500,
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                    color: t.textPrimary,
                    mb: 2.25,
                  }}
                >
                  Invoicing built with ledger precision
                </Typography>

                <Typography
                  sx={{
                    fontSize: { xs: '1rem', md: '1.125rem' },
                    lineHeight: 1.6,
                    color: t.textSecondary,
                    maxWidth: '36rem',
                    mb: 3.5,
                  }}
                >
                  Create print-ready PDF invoices, track multi-rail payments, and monitor receivables in one calm workspace with no subscriptions or limits.
                </Typography>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                    onClick={() => {
                      soundFX.playClick();
                      navigate(isAuthenticated ? '/dashboard' : '/signup');
                    }}
                    sx={{ px: 3, py: 1.25 }}
                  >
                    {isAuthenticated ? 'Open dashboard' : 'Create free account'}
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => scrollToSection('architecture')}
                    sx={{ px: 2.5, py: 1.25, bgcolor: t.card }}
                  >
                    Explore live diagram
                  </Button>
                </Box>
              </Box>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
            >
              <HeroDashboardShowcase />
            </motion.div>
          </Container>
        </Box>

        {/* Interactive Movable Architecture Diagram */}
        <Box
          id="architecture"
          component="section"
          className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
          sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${t.hairline}` }}
        >
          <Container maxWidth="lg">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            >
              <Box sx={{ mb: 4, maxWidth: 640 }}>
                <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
                  Interactive pipeline
                </Typography>
                <Typography variant="h2" sx={{ mb: 1.5 }}>
                  From draft to settled ledger
                </Typography>
                <Typography variant="body1" sx={{ color: t.textSecondary }}>
                  Drag any stage across the grid, adjust the invoice value or currency, and dispatch a live settlement pulse.
                </Typography>
              </Box>

              <InteractiveFlowDiagram />
            </motion.div>
          </Container>
        </Box>

        {/* Capabilities Grid */}
        <Box id="features" component="section" sx={{ py: { xs: 8, md: 12 }, borderBottom: `1px solid ${t.hairline}` }}>
          <Container maxWidth="lg">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2, mb: 6 }}>
              <Box sx={{ maxWidth: 560 }}>
                <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
                  Capabilities
                </Typography>
                <Typography variant="h2">
                  Everything required to bill and reconcile
                </Typography>
              </Box>
              <Button
                variant="outlined"
                endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                onClick={() => {
                  soundFX.playClick();
                  navigate('/features');
                }}
              >
                All features
              </Button>
            </Box>

            <Grid container spacing={3}>
              {FEATURES.map((f, i) => {
                const IconComp = f.icon;
                return (
                  <Grid item xs={12} sm={6} md={4} key={i}>
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.36, delay: i * 0.05, ease: EASE_OUT }}
                      style={{ height: '100%' }}
                    >
                      <Box
                        className={i % 2 === 1 ? (isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light') : ''}
                        onMouseEnter={() => soundFX.playTick()}
                        sx={{
                          height: '100%',
                          p: 3,
                          borderRadius: '12px',
                          border: `1px solid ${t.hairline}`,
                          bgcolor: t.card,
                          position: 'relative',
                          transition: 'border-color 160ms ease',
                          '&:hover': { borderColor: t.hairlineStrong },
                        }}
                      >
                        <Typography
                          sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            fontFamily: MONO,
                            fontSize: '0.6875rem',
                            color: t.textMuted,
                          }}
                        >
                          0{i + 1}
                        </Typography>
                        <IconComp sx={{ fontSize: 20, color: t.textSecondary, mb: 2 }} />
                        <Typography variant="h6" sx={{ mb: 1, fontSize: '1rem', fontWeight: 500 }}>
                          {f.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.6 }}>
                          {f.desc}
                        </Typography>
                      </Box>
                    </motion.div>
                  </Grid>
                );
              })}
            </Grid>
          </Container>
        </Box>

        {/* Open Access CTA */}
        <Box
          component="section"
          className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'}
          sx={{ py: { xs: 8, md: 12 } }}
        >
          <Container maxWidth="md">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            >
              <Box
                sx={{
                  p: { xs: 4, md: 6 },
                  borderRadius: '14px',
                  border: `1px solid ${t.hairlineStrong}`,
                  bgcolor: t.card,
                }}
              >
                <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1.5 }}>
                  Open access
                </Typography>
                <Typography variant="h2" sx={{ mb: 2 }}>
                  Free without tiers or trial timers
                </Typography>
                <Typography variant="body1" sx={{ color: t.textSecondary, mb: 4, maxWidth: 580 }}>
                  Every invoicing, PDF export, multi-rail payment tracking, and 2FA security feature is available out of the box with no recurring SaaS overhead.
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
                    onClick={() => {
                      soundFX.playClick();
                      navigate(isAuthenticated ? '/dashboard' : '/signup');
                    }}
                  >
                    {isAuthenticated ? 'Go to dashboard' : 'Create free account'}
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      soundFX.playClick();
                      navigate('/about');
                    }}
                  >
                    About LIA
                  </Button>
                </Box>
              </Box>
            </motion.div>
          </Container>
        </Box>
      </Box>

      <PublicFooter />
    </Box>
  );
};

export default LandingPage;

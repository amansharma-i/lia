import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Grid, Card, Button, useTheme } from '@mui/material';
import {
  SecurityOutlined, PublicOutlined, ReceiptLongOutlined, SpeedOutlined, ArrowForward,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const PRINCIPLES = [
  {
    icon: ReceiptLongOutlined,
    title: 'Zero subscription walls',
    desc: 'Professional invoicing, PDF templates, and payment logs stay open to every business with no trial timers.',
  },
  {
    icon: SecurityOutlined,
    title: 'Security by default',
    desc: 'TOTP two-factor authentication, Google OAuth, rate-limited auth, and encrypted sessions protect every account.',
  },
  {
    icon: PublicOutlined,
    title: 'Multi-currency ready',
    desc: 'Issue invoices across global currencies and languages with consistent tabular precision.',
  },
  {
    icon: SpeedOutlined,
    title: 'Built for clarity',
    desc: 'Calm paper-and-ink surfaces keep focus on your numbers, cashflow, and client settlements.',
  },
];

const AboutPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { isAuthenticated } = useAuth();

  useSEO({
    title: 'About — LIA Cloud Invoicing',
    description: 'Learn how LIA Cloud Invoicing delivers fast, secure, and free billing workflows for modern businesses.',
    path: '/about',
  });

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      <PublicHeader />

      <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1.5 }}>
            About LIA
          </Typography>
          <Typography variant="h1" sx={{ mb: 2, fontSize: { xs: '2rem', md: '2.75rem' } }}>
            Financial clarity without software bloat
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 6, maxWidth: 620 }}>
            LIA Cloud Invoicing is designed for independent studios, contractors, and growing teams that want crisp PDF billing, multi-rail payment tracking, and real receivables analytics in one focused workspace.
          </Typography>
        </motion.div>

        <Card
          className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
          sx={{ p: { xs: 3, md: 4.5 }, mb: 6 }}
        >
          <Typography variant="h4" sx={{ mb: 2, fontWeight: 500 }}>
            Why LIA exists
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 2 }}>
            Most invoicing tools either lock basic features behind expensive monthly tiers or clutter simple billing workflows with noisy dashboards.
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary }}>
            LIA strips away the noise: structured line items, instant PDF generation with verification barcodes, direct email dispatch, and interactive cashflow visibility — all free and accessible from any browser.
          </Typography>
        </Card>

        <Grid container spacing={2.5} sx={{ mb: 6 }}>
          {PRINCIPLES.map((item, i) => {
            const Icon = item.icon;
            return (
              <Grid item xs={12} sm={6} key={item.title}>
                <Card
                  onMouseEnter={() => soundFX.playTick()}
                  sx={{ height: '100%', p: 3, '&:hover': { borderColor: t.hairlineStrong } }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Icon sx={{ fontSize: 20, color: t.accent }} />
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                      0{i + 1}
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: t.textSecondary }}>
                    {item.desc}
                  </Typography>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <Box sx={{ textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
            onClick={() => {
              soundFX.playClick();
              navigate(isAuthenticated ? '/dashboard' : '/signup');
            }}
          >
            {isAuthenticated ? 'Open dashboard' : 'Create free account'}
          </Button>
        </Box>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default AboutPage;

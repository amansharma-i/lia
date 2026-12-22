import React, { useState } from 'react';
import {
  Box, Container, Typography, Grid, Card, Chip, useTheme,
} from '@mui/material';
import {
  ReceiptLongOutlined, SpeedOutlined, TrendingUpOutlined, SecurityOutlined,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const POSTS = [
  {
    title: '10 practices for structured invoices that settle faster',
    excerpt: 'Clear line-item breakdowns, explicit Net terms, and embedded payment references reduce billing friction.',
    date: 'Dec 15, 2026',
    category: 'Operations',
    icon: ReceiptLongOutlined,
  },
  {
    title: 'Moving from spreadsheets to cloud receivables tracking',
    excerpt: 'How automated status tracking and aging buckets eliminate manual follow-ups every month.',
    date: 'Dec 10, 2026',
    category: 'Workflow',
    icon: SpeedOutlined,
  },
  {
    title: 'Net 30 vs Due on Receipt: choosing invoice terms',
    excerpt: 'A practical comparison of standard payment terms for studios, agencies, and independent contractors.',
    date: 'Dec 04, 2026',
    category: 'Finance',
    icon: TrendingUpOutlined,
  },
  {
    title: 'Securing financial workspaces with TOTP 2FA and session logs',
    excerpt: 'Why authenticator-based two-factor protection and device session visibility matter for billing.',
    date: 'Nov 28, 2026',
    category: 'Security',
    icon: SecurityOutlined,
  },
  {
    title: 'Choosing between Modern, Classic, and Bold PDF templates',
    excerpt: 'How typography and tabular alignment affect readability on client-facing PDF invoices.',
    date: 'Nov 20, 2026',
    category: 'Design',
    icon: ReceiptLongOutlined,
  },
  {
    title: 'Multi-currency billing for international client rosters',
    excerpt: 'Managing USD, EUR, GBP, and INR settlements cleanly without losing track of exchange totals.',
    date: 'Nov 12, 2026',
    category: 'Finance',
    icon: TrendingUpOutlined,
  },
];

const BlogPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const [activeCategory, setActiveCategory] = useState('All');

  useSEO({
    title: 'Journal — LIA Cloud Invoicing',
    description: 'Guides on structured invoicing, receivables management, multi-currency billing, and account security.',
    path: '/blog',
  });

  const categories = ['All', 'Operations', 'Workflow', 'Finance', 'Security', 'Design'];
  const visible = activeCategory === 'All' ? POSTS : POSTS.filter((p) => p.category === activeCategory);

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      <PublicHeader />

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1.5 }}>
            Journal
          </Typography>
          <Typography variant="h1" sx={{ mb: 1.5, fontSize: { xs: '2rem', md: '2.75rem' } }}>
            Notes on billing and cashflow
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 4, maxWidth: 580 }}>
            Practical guides on invoicing, payment rails, and financial operations.
          </Typography>
        </motion.div>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 5 }}>
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                size="small"
                onClick={() => {
                  soundFX.playClick();
                  setActiveCategory(cat);
                }}
                sx={{
                  cursor: 'pointer',
                  bgcolor: active ? t.textPrimary : t.card,
                  color: active ? (isDark ? t.deepest : '#FFFFFF') : t.textSecondary,
                  border: `1px solid ${active ? t.textPrimary : t.hairline}`,
                }}
              />
            );
          })}
        </Box>

        <Grid container spacing={2.5}>
          {visible.map((post, i) => {
            const Icon = post.icon;
            return (
              <Grid item xs={12} sm={6} md={4} key={post.title}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04, ease: EASE_OUT }}
                  style={{ height: '100%' }}
                >
                  <Card
                    onMouseEnter={() => soundFX.playTick()}
                    sx={{
                      height: '100%',
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      '&:hover': { borderColor: t.hairlineStrong },
                    }}
                  >
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Icon sx={{ fontSize: 20, color: t.accent }} />
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                          {post.category}
                        </Typography>
                      </Box>
                      <Typography variant="h6" sx={{ mb: 1.25, fontWeight: 500, lineHeight: 1.35 }}>
                        {post.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>
                        {post.excerpt}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                      {post.date}
                    </Typography>
                  </Card>
                </motion.div>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default BlogPage;

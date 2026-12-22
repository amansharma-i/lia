import React from 'react';
import { Box, Container, Typography, Chip, useTheme } from '@mui/material';
import { ConstructionOutlined, ScheduleOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const MaintenancePage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  useSEO({
    title: 'Scheduled Maintenance — LIA Cloud Invoicing',
    description: 'LIA Cloud Invoicing is undergoing scheduled maintenance and will be back shortly.',
    path: '/maintenance',
    noIndex: true,
  });

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader backToHome={false} />

      <Container maxWidth="sm" sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 8 }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }} style={{ width: '100%' }}>
          <Box
            className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
            sx={{
              p: { xs: 4, md: 6 },
              borderRadius: '14px',
              border: `1px solid ${t.hairlineStrong}`,
              bgcolor: t.card,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '12px',
                border: `1px solid ${t.hairlineStrong}`,
                bgcolor: t.raised,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2.5,
              }}
            >
              <ConstructionOutlined sx={{ fontSize: 24, color: t.accent }} />
            </Box>

            <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
              Status · Maintenance
            </Typography>
            <Typography variant="h1" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mb: 1.5 }}>
              Scheduled maintenance
            </Typography>
            <Typography variant="body1" sx={{ color: t.textSecondary, mb: 3 }}>
              We are updating platform infrastructure. Your workspace and invoice records remain safe and will be available shortly.
            </Typography>

            <Chip
              icon={<ScheduleOutlined sx={{ fontSize: 16 }} />}
              label="Estimated window: 30–60 minutes"
              variant="outlined"
              sx={{ fontFamily: MONO, fontSize: '0.75rem', borderColor: t.hairlineStrong, color: t.textSecondary }}
            />
          </Box>
        </motion.div>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default MaintenancePage;

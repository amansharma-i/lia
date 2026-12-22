import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, useTheme } from '@mui/material';
import { ArrowBack, HomeOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  useSEO({
    title: '404 — Page Not Found | LIA Cloud Invoicing',
    description: 'The requested page could not be found on LIA Cloud Invoicing.',
    path: '/404',
    noIndex: true,
  });

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicHeader />

      <Container
        maxWidth="sm"
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: EASE_OUT }}
          style={{ width: '100%' }}
        >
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
            <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.accent, mb: 1.5 }}>
              Error 404
            </Typography>
            <Typography variant="h1" sx={{ mb: 1.5, fontSize: { xs: '2.25rem', md: '3rem' } }}>
              Page not found
            </Typography>
            <Typography variant="body1" sx={{ color: t.textSecondary, mb: 4 }}>
              The route you requested does not exist or has moved.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<HomeOutlined sx={{ fontSize: 18 }} />}
                onClick={() => {
                  soundFX.playClick();
                  navigate('/');
                }}
              >
                Go home
              </Button>
              <Button
                variant="outlined"
                startIcon={<ArrowBack sx={{ fontSize: 18 }} />}
                onClick={() => {
                  soundFX.playClick();
                  navigate(-1);
                }}
              >
                Go back
              </Button>
            </Box>
          </Box>
        </motion.div>
      </Container>
      <PublicFooter />
    </Box>
  );
};

export default NotFoundPage;

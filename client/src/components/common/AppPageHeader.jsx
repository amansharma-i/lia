import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { EASE_OUT } from '../../utils/animations';

const AppPageHeader = ({ tag = 'Workspace', title, subtitle, actions }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
    >
      <Box
        className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: '14px',
          border: `1px solid ${t.hairlineStrong}`,
          bgcolor: t.card,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: t.accent, mb: 0.5 }}>
            {tag}
          </Typography>
          <Typography variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '1.85rem' }, fontWeight: 500, color: t.textPrimary }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: t.textSecondary, mt: 0.35 }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        {actions && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {actions}
          </Box>
        )}
      </Box>
    </motion.div>
  );
};

export default AppPageHeader;

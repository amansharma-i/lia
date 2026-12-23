import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, IconButton, useTheme } from '@mui/material';
import { ArrowBack, DarkModeOutlined, LightModeOutlined, LockOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useThemeContext } from '../../contexts/ThemeContext';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { EASE_OUT } from '../../utils/animations';
import { soundFX } from '../../utils/soundEffects';
import SoundToggle from '../common/SoundToggle';
import HeroCanvas from '../hero/HeroCanvas';

const AuthShell = ({ children, stage = 'Identity', caption = 'Encrypted workspace access' }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { toggleTheme } = useThemeContext();

  const stages = ['Identity', 'Verification', 'Workspace'];

  return (
    <Box
      className="pattern-grain"
      sx={{
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
        display: 'flex',
        bgcolor: t.bg,
        color: t.textPrimary,
      }}
    >
      {/* Left Architectural Canvas Panel */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '46%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 5,
          position: 'relative',
          overflow: 'hidden',
          borderRight: `1px solid ${t.hairline}`,
          bgcolor: t.deepest,
        }}
      >
        <HeroCanvas />

        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box
            onClick={() => {
              soundFX.playClick();
              navigate('/');
            }}
            sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          >
            <Box component="img" src="/logo.png" alt="LIA" sx={{ height: 48, width: 'auto', objectFit: 'contain' }} />
          </Box>
          <Button
            startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
            onClick={() => {
              soundFX.playClick();
              navigate('/');
            }}
            sx={{ color: t.textSecondary }}
          >
            Home
          </Button>
        </Box>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <Box
            className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
            sx={{
              p: 3.5,
              borderRadius: '14px',
              border: `1px solid ${t.hairlineStrong}`,
              bgcolor: t.card,
              maxWidth: 420,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LockOutlined sx={{ fontSize: 16, color: t.accent }} />
                <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary }}>
                  {caption}
                </Typography>
              </Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                lia.zeap.lol
              </Typography>
            </Box>

            <Typography variant="h4" sx={{ mb: 1.5, fontWeight: 500, lineHeight: 1.25 }}>
              Ledger-grade billing, ready in seconds
            </Typography>
            <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3.5 }}>
              Create structured PDF invoices, track multi-rail payments, and monitor receivables with zero subscription fees.
            </Typography>

            <Box sx={{ display: 'flex', gap: 1 }}>
              {stages.map((s, idx) => {
                const active = s === stage;
                return (
                  <Box
                    key={s}
                    sx={{
                      flex: 1,
                      p: 1.25,
                      borderRadius: '8px',
                      border: `1px solid ${active ? t.accent : t.hairline}`,
                      bgcolor: active ? t.raised : t.bg,
                    }}
                  >
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.65rem', color: active ? t.accent : t.textMuted }}>
                      0{idx + 1}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: active ? 500 : 400, color: t.textPrimary }}>
                      {s}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </motion.div>

        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between' }}>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
            TOTP 2FA · JWT · HTTPS
          </Typography>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
            zeozeap@gmail.com
          </Typography>
        </Box>
      </Box>

      {/* Right Form Panel */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { xs: 2, sm: 4, md: 6 },
          position: 'relative',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
          <Box
            onClick={() => {
              soundFX.playClick();
              navigate('/');
            }}
            sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', cursor: 'pointer' }}
          >
            <Box component="img" src="/logo.png" alt="LIA" sx={{ height: { xs: 36, sm: 42 }, width: 'auto', objectFit: 'contain' }} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            <Button
              size="small"
              startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
              onClick={() => {
                soundFX.playClick();
                navigate('/');
              }}
              sx={{ display: { xs: 'inline-flex', md: 'none' }, color: t.textSecondary, textTransform: 'none', minWidth: 'auto', px: 1 }}
            >
              Home
            </Button>
            <SoundToggle />
            <IconButton
              onClick={() => {
                soundFX.playToggle(!isDark);
                toggleTheme();
              }}
              size="small"
              aria-label="Toggle theme"
              sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
            >
              {isDark ? <LightModeOutlined sx={{ fontSize: 17 }} /> : <DarkModeOutlined sx={{ fontSize: 17 }} />}
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ width: '100%', maxWidth: 420, mx: 'auto', my: 'auto', py: { xs: 2.5, sm: 4 } }}>
          {children}
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: t.textMuted }}>
            &copy; {new Date().getFullYear()} LIA Cloud Invoicing
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default AuthShell;

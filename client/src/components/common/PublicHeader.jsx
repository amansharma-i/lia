import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, IconButton, useTheme } from '@mui/material';
import { ArrowBack, DarkModeOutlined, LightModeOutlined } from '@mui/icons-material';
import { useThemeContext } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { TOKENS } from '../../theme/liaTheme';
import { soundFX } from '../../utils/soundEffects';
import SoundToggle from './SoundToggle';

const PublicHeader = ({ backToHome = true }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { toggleTheme } = useThemeContext();
  const { isAuthenticated } = useAuth();

  return (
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
        <Box sx={{ height: 68, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              onClick={() => {
                soundFX.playClick();
                navigate('/');
              }}
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            >
              <Box component="img" src="/logo.png" alt="LIA" sx={{ height: 50, width: 'auto', objectFit: 'contain' }} />
            </Box>
            {backToHome && (
              <Button
                startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
                onClick={() => {
                  soundFX.playClick();
                  navigate('/');
                }}
                sx={{ color: t.textSecondary, display: { xs: 'none', sm: 'inline-flex' } }}
              >
                Home
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
            <Button
              variant="contained"
              onClick={() => {
                soundFX.playClick();
                navigate(isAuthenticated ? '/dashboard' : '/signup');
              }}
            >
              {isAuthenticated ? 'Dashboard' : 'Start free'}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default PublicHeader;

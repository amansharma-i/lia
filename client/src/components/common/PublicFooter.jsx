import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Grid, Typography, Divider, TextField, Button, Alert, useTheme,
} from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { soundFX } from '../../utils/soundEffects';
import { useAuth } from '../../contexts/AuthContext';
import { newsletterAPI } from '../../services/api';

const NEWSLETTER_KEY = 'lia_newsletter_subscribed';

const PublicFooter = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { user } = useAuth();

  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(() => {
    try {
      return localStorage.getItem(NEWSLETTER_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [justSubscribed, setJustSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    const checkUserStatus = async () => {
      if (!user?.email || isSubscribed) return;
      try {
        const { data } = await newsletterAPI.status(user.email);
        if (active && data?.subscribed) {
          localStorage.setItem(NEWSLETTER_KEY, 'true');
          setIsSubscribed(true);
        }
      } catch {
        // ignore
      }
    };
    checkUserStatus();
    return () => { active = false; };
  }, [user, isSubscribed]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address');
      return;
    }
    try {
      soundFX.playClick();
      setSubmitting(true);
      await newsletterAPI.subscribe(email, 'footer');
      localStorage.setItem(NEWSLETTER_KEY, 'true');
      setIsSubscribed(true);
      setJustSubscribed(true);
      soundFX.playSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not subscribe right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const go = (to) => {
    soundFX.playClick();
    navigate(to);
  };

  return (
    <Box component="footer" sx={{ borderTop: `1px solid ${t.hairline}`, py: 6, bgcolor: t.deepest }}>
      <Container maxWidth="lg">
        {/* Newsletter Signup — only shown if not already subscribed */}
        {!isSubscribed && (
          <Box
            className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
            sx={{
              p: { xs: 2.5, md: 3.5 },
              mb: 5,
              borderRadius: '12px',
              border: `1px solid ${t.hairlineStrong}`,
              bgcolor: t.card,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'center' },
              justifyContent: 'space-between',
              gap: 2.5,
            }}
          >
            <Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.accent, mb: 0.5 }}>
                Newsletter &amp; notifications
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary }}>
                Get release notes and billing workflow updates
              </Typography>
              {error && (
                <Typography variant="caption" sx={{ color: t.negative, display: 'block', mt: 0.5 }}>
                  {error}
                </Typography>
              )}
            </Box>

            <Box
              component="form"
              onSubmit={handleSubscribe}
              sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <TextField
                size="small"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                sx={{ minWidth: { xs: '100%', sm: 240 } }}
              />
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                sx={{ height: 40 }}
              >
                {submitting ? 'Joining...' : 'Subscribe'}
              </Button>
            </Box>
          </Box>
        )}

        {justSubscribed && (
          <Alert severity="success" sx={{ mb: 4 }}>
            Subscribed to LIA updates and notifications. Check your inbox for confirmation.
          </Alert>
        )}

        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
              <Box component="img" src="/logo.png" alt="LIA" sx={{ height: 38, width: 'auto', objectFit: 'contain' }} />
            </Box>
            <Typography variant="body2" sx={{ color: t.textSecondary, maxWidth: 300 }}>
              Free cloud invoicing for modern businesses. Built for clarity, speed, and financial precision.
            </Typography>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: t.textPrimary, mb: 1.5 }}>
              Product
            </Typography>
            {[
              { label: 'Features', to: '/features' },
              { label: 'API reference', to: '/api' },
              { label: 'Sign in', to: '/login' },
              { label: 'Sign up', to: '/signup' },
            ].map((link) => (
              <Typography
                key={link.to}
                variant="body2"
                onClick={() => go(link.to)}
                sx={{ mb: 1, color: t.textSecondary, cursor: 'pointer', '&:hover': { color: t.textPrimary } }}
              >
                {link.label}
              </Typography>
            ))}
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: t.textPrimary, mb: 1.5 }}>
              Company
            </Typography>
            {[
              { label: 'About', to: '/about' },
              { label: 'Blog', to: '/blog' },
              { label: 'Contact', to: '/contact' },
            ].map((link) => (
              <Typography
                key={link.to}
                variant="body2"
                onClick={() => go(link.to)}
                sx={{ mb: 1, color: t.textSecondary, cursor: 'pointer', '&:hover': { color: t.textPrimary } }}
              >
                {link.label}
              </Typography>
            ))}
          </Grid>

          <Grid item xs={6} sm={4} md={3}>
            <Typography variant="body2" sx={{ fontWeight: 500, color: t.textPrimary, mb: 1.5 }}>
              Legal
            </Typography>
            {[
              { label: 'Privacy policy', to: '/privacy' },
              { label: 'Terms of service', to: '/terms' },
              { label: 'Cookie settings', to: '/cookies' },
              { label: 'Feedback', to: '/feedback' },
            ].map((link) => (
              <Typography
                key={link.to}
                variant="body2"
                onClick={() => go(link.to)}
                sx={{ mb: 1, color: t.textSecondary, cursor: 'pointer', '&:hover': { color: t.textPrimary } }}
              >
                {link.label}
              </Typography>
            ))}
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: t.hairline }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="caption" sx={{ color: t.textMuted }}>
            &copy; {new Date().getFullYear()} LIA Cloud Invoicing · lia.zeap.lol
          </Typography>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textMuted }}>
            zeozeap@gmail.com
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default PublicFooter;

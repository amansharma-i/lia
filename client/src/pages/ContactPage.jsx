import React, { useState } from 'react';
import {
  Box, Container, Typography, Grid, Card, TextField, Button,
  Alert, CircularProgress, useTheme,
} from '@mui/material';
import { EmailOutlined, LanguageOutlined, AccessTimeOutlined, Send } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const ContactPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useSEO({
    title: 'Contact — LIA Cloud Invoicing',
    description: 'Reach LIA Cloud Invoicing support at zeozeap@gmail.com for questions, feedback, or assistance.',
    path: '/contact',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setError('Please fill in all required fields');
      soundFX.playClick();
      return;
    }
    soundFX.playClick();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      soundFX.playSuccess();
    }, 800);
  };

  const contactInfo = [
    { icon: EmailOutlined, label: 'Email', value: 'zeozeap@gmail.com' },
    { icon: LanguageOutlined, label: 'Website', value: 'lia.zeap.lol' },
    { icon: AccessTimeOutlined, label: 'Response time', value: 'Within 24 hours' },
  ];

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      <PublicHeader />

      <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1.5 }}>
            Contact
          </Typography>
          <Typography variant="h1" sx={{ mb: 1.5, fontSize: { xs: '2rem', md: '2.75rem' } }}>
            Get in touch
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 5 }}>
            Questions about invoicing workflows, account security, or custom sender setup.
          </Typography>
        </motion.div>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'} sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
                Direct channels
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {contactInfo.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Box key={item.label} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                      <Icon sx={{ fontSize: 18, color: t.accent, mt: 0.25 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: t.textMuted, display: 'block' }}>
                          {item.label}
                        </Typography>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textPrimary }}>
                          {item.value}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Card sx={{ p: { xs: 3, md: 4 } }}>
              {success && (
                <Alert severity="success" sx={{ mb: 3 }}>
                  Message received. We will respond to your email shortly.
                </Alert>
              )}
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Name" name="name" value={form.name} onChange={handleChange} required />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
                  </Grid>
                </Grid>
                <TextField fullWidth label="Subject" name="subject" value={form.subject} onChange={handleChange} />
                <TextField fullWidth label="Message" name="message" multiline rows={4} value={form.message} onChange={handleChange} required />
                <Box>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Send sx={{ fontSize: 16 }} />}
                  >
                    {loading ? 'Sending' : 'Send message'}
                  </Button>
                </Box>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default ContactPage;

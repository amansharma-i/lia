import React from 'react';
import { Box, Container, Typography, Card, Divider, useTheme } from '@mui/material';
import { GavelOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const TermsPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const lastUpdated = 'December 22, 2026';

  useSEO({
    title: 'Terms of Service — LIA Cloud Invoicing',
    description: 'Terms governing access and use of LIA Cloud Invoicing at lia.zeap.lol.',
    path: '/terms',
  });

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      <PublicHeader />

      <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
          <Box
            className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
            sx={{
              p: { xs: 3, md: 4 },
              mb: 4,
              borderRadius: '14px',
              border: `1px solid ${t.hairlineStrong}`,
              bgcolor: t.card,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 0.75 }}>
                Legal · Service agreement
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mb: 0.5 }}>
                Terms of Service
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textMuted }}>
                Last updated: {lastUpdated}
              </Typography>
            </Box>
            <GavelOutlined sx={{ fontSize: 32, color: t.accent }} />
          </Box>
        </motion.div>

        <Card sx={{ p: { xs: 3, md: 5 } }}>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 4, lineHeight: 1.75 }}>
            By accessing or using LIA Cloud Invoicing ("the Service") at lia.zeap.lol, you agree to be bound by these Terms of Service and our Privacy Policy.
          </Typography>

          <TSection num="01" title="Acceptance of terms" t={t}>
            <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              Creating an account or using the Service constitutes acceptance of these terms. If you do not agree, please discontinue use of the platform.
            </Typography>
          </TSection>

          <TSection num="02" title="Account registration" t={t}>
            <TList
              t={t}
              items={[
                'You must be at least 16 years of age to register an account.',
                'Provide accurate registration details and keep credentials secure.',
                'Notify us promptly at zeozeap@gmail.com of any unauthorized account activity.',
              ]}
            />
          </TSection>

          <TSection num="03" title="Service scope & free access" t={t}>
            <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              LIA provides cloud invoicing, client management, payment tracking, PDF export, email dispatch, and receivables analytics free of charge. We may update or improve platform features over time.
            </Typography>
          </TSection>

          <TSection num="04" title="User responsibilities" t={t}>
            <TList
              t={t}
              items={[
                'You retain full ownership of all invoices, client lists, and records you create.',
                'You are responsible for the accuracy of tax rates, totals, and compliance with local billing laws.',
                'You may not use the Service for spam, phishing, fraud, or unlawful activity.',
                'You may not attempt to bypass rate limits, authentication, or access controls.',
              ]}
            />
          </TSection>

          <TSection num="05" title="Email dispatch policy" t={t}>
            <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              Outgoing invoice emails are intended strictly for legitimate business billing. Accounts used for unsolicited bulk email or abuse may be suspended.
            </Typography>
          </TSection>

          <TSection num="06" title="Limitation of liability" t={t}>
            <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              The Service is provided "as is" without warranties of any kind. We are not liable for indirect, incidental, or consequential damages arising from use of the platform or invoice delivery delays.
            </Typography>
          </TSection>

          <TSection num="07" title="Termination" t={t}>
            <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              You may close your account at any time from Settings. Upon termination, your stored records are permanently removed within 30 days.
            </Typography>
          </TSection>

          <TSection num="08" title="Contact" t={t} last>
            <Typography variant="body2" sx={{ color: t.textSecondary, mb: 2 }}>
              Questions regarding these Terms of Service:
            </Typography>
            <Box sx={{ p: 2, borderRadius: '10px', border: `1px solid ${t.hairline}`, bgcolor: t.raised }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textPrimary, mb: 0.5 }}>
                Email: zeozeap@gmail.com
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textSecondary }}>
                Website: lia.zeap.lol
              </Typography>
            </Box>
          </TSection>
        </Card>
      </Container>

      <PublicFooter />
    </Box>
  );
};

const TSection = ({ num, title, children, t, last = false }) => (
  <Box sx={{ mb: last ? 0 : 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1.5 }}>
      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent }}>{num}</Typography>
      <Typography variant="h5" sx={{ fontWeight: 500, color: t.textPrimary }}>{title}</Typography>
    </Box>
    {children}
    {!last && <Divider sx={{ mt: 3.5, borderColor: t.hairline }} />}
  </Box>
);

const TList = ({ items, t }) => (
  <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
    {items.map((item, i) => (
      <Typography key={i} component="li" variant="body2" sx={{ color: t.textSecondary, mb: 0.85, lineHeight: 1.7 }}>
        {item}
      </Typography>
    ))}
  </Box>
);

export default TermsPage;

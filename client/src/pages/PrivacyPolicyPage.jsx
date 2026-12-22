import React from 'react';
import { Box, Container, Typography, Card, Divider, useTheme } from '@mui/material';
import { ShieldOutlined } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import PublicHeader from '../components/common/PublicHeader';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const PrivacyPolicyPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const lastUpdated = 'December 22, 2026';

  useSEO({
    title: 'Privacy Policy — LIA Cloud Invoicing',
    description: 'How LIA Cloud Invoicing collects, stores, and protects your account, invoice, and client data.',
    path: '/privacy',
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
                Legal · Data protection
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '1.85rem', md: '2.5rem' }, mb: 0.5 }}>
                Privacy Policy
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textMuted }}>
                Last updated: {lastUpdated}
              </Typography>
            </Box>
            <ShieldOutlined sx={{ fontSize: 32, color: t.accent }} />
          </Box>
        </motion.div>

        <Card sx={{ p: { xs: 3, md: 5 } }}>
          <Typography variant="body1" sx={{ color: t.textSecondary, mb: 4, lineHeight: 1.75 }}>
            LIA Cloud Invoicing ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, store, and safeguard your information when you use our cloud invoicing platform at lia.zeap.lol.
          </Typography>

          <Section num="01" title="Information we collect" t={t}>
            <SubSection title="Personal information" t={t}>
              We collect information you provide directly: name, email address, company name, billing address, tax identifiers, and payment references when you create an account or issue invoices.
            </SubSection>
            <SubSection title="Usage data" t={t}>
              We collect essential diagnostic metadata such as IP address, browser type, device information, and security activity logs to protect your account and maintain reliability.
            </SubSection>
            <SubSection title="Invoice & client records" t={t}>
              We store invoice details, client directories, product catalogs, and payment records that you create. This data belongs to you and is used solely to provide your invoicing workspace.
            </SubSection>
          </Section>

          <Section num="02" title="How we use your information" t={t}>
            <BulletList
              t={t}
              items={[
                'Provide, maintain, and improve your invoicing workspace and PDF generation.',
                'Send invoices and notifications on your behalf via email.',
                'Deliver security alerts, OTP verification codes, and support replies.',
                'Detect, prevent, and address abuse, unauthorized access, or technical issues.',
              ]}
            />
          </Section>

          <Section num="03" title="Data storage & security" t={t}>
            <SubSection title="Infrastructure" t={t}>
              Your structured records are stored on MongoDB Atlas with encryption at rest and in transit. Uploaded logos and avatars are stored on Cloudinary.
            </SubSection>
            <SubSection title="Security controls" t={t}>
              We enforce HTTP-only JWT session cookies, optional TOTP two-factor authentication (2FA), Google OAuth, reCAPTCHA verification, rate limiting, and HTTPS transport encryption.
            </SubSection>
            <SubSection title="Retention" t={t}>
              We retain your data while your account remains active. Upon deletion request, personal data is permanently removed within 30 days.
            </SubSection>
          </Section>

          <Section num="04" title="Third-party processors" t={t}>
            <BulletList
              t={t}
              items={[
                'Resend & SMTP — Outgoing invoice emails and security notifications.',
                'MongoDB Atlas — Encrypted cloud database hosting.',
                'Cloudinary — Storage for uploaded company logos and profile avatars.',
                'Google OAuth & reCAPTCHA — Optional authentication and bot protection.',
              ]}
            />
            <Typography variant="body2" sx={{ color: t.textSecondary, mt: 1.5 }}>
              We do not sell your personal or financial data to third parties.
            </Typography>
          </Section>

          <Section num="05" title="Cookies" t={t}>
            <Typography variant="body1" sx={{ color: t.textSecondary, lineHeight: 1.75 }}>
              We use essential cookies for authentication and session security, along with optional preference cookies to remember your theme and display settings. You can manage preferences anytime via the cookie dialog or browser settings.
            </Typography>
          </Section>

          <Section num="06" title="Your rights" t={t}>
            <BulletList
              t={t}
              items={[
                'Access and export a copy of your account and invoice records.',
                'Rectify inaccurate or incomplete profile and company details.',
                'Request permanent erasure of your account and stored data.',
                'Object to or restrict optional analytics processing.',
              ]}
            />
          </Section>

          <Section num="07" title="Contact" t={t} last>
            <Typography variant="body1" sx={{ color: t.textSecondary, mb: 2 }}>
              To exercise your privacy rights or ask questions about data handling:
            </Typography>
            <Box sx={{ p: 2, borderRadius: '10px', border: `1px solid ${t.hairline}`, bgcolor: t.raised }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textPrimary, mb: 0.5 }}>
                Email: zeozeap@gmail.com
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textSecondary }}>
                Website: lia.zeap.lol
              </Typography>
            </Box>
          </Section>
        </Card>
      </Container>

      <PublicFooter />
    </Box>
  );
};

const Section = ({ num, title, children, t, last = false }) => (
  <Box sx={{ mb: last ? 0 : 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1.5 }}>
      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent }}>{num}</Typography>
      <Typography variant="h5" sx={{ fontWeight: 500, color: t.textPrimary }}>{title}</Typography>
    </Box>
    {children}
    {!last && <Divider sx={{ mt: 3.5, borderColor: t.hairline }} />}
  </Box>
);

const SubSection = ({ title, children, t }) => (
  <Box sx={{ mb: 2 }}>
    <Typography variant="subtitle2" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>
      {title}
    </Typography>
    <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.7 }}>
      {children}
    </Typography>
  </Box>
);

const BulletList = ({ items, t }) => (
  <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
    {items.map((item, i) => (
      <Typography key={i} component="li" variant="body2" sx={{ color: t.textSecondary, mb: 0.85, lineHeight: 1.7 }}>
        {item}
      </Typography>
    ))}
  </Box>
);

export default PrivacyPolicyPage;

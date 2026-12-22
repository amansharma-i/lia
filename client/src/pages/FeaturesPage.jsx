import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Grid, Card,
  useTheme, Chip, Button, IconButton, Divider,
} from '@mui/material';
import {
  ArrowBack, DarkModeOutlined, LightModeOutlined,
  Receipt, Speed, Security, Analytics, CloudUpload, Email,
  AutoGraph, Inventory, Paid, Groups, Schedule,
  PictureAsPdf, Notifications, History,
  Domain, DarkModeOutlined as DarkIcon, Translate, CurrencyExchange,
  DevicesOther, Download, ForwardToInbox,
  PeopleAlt, Settings, Dashboard,
} from '@mui/icons-material';
import { useThemeContext } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { soundFX } from '../utils/soundEffects';
import { TOKENS, MONO } from '../theme/liaTheme';
import SoundToggle from '../components/common/SoundToggle';
import PublicFooter from '../components/common/PublicFooter';
import useSEO from '../hooks/useSEO';

const FeaturesPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { toggleTheme } = useThemeContext();
  const { isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All');

  useSEO({
    title: 'Features — LIA Cloud Invoicing',
    description: 'Explore all invoicing, PDF generation, scheduling, 2FA security, and multi-currency analytics features included free in LIA.',
    path: '/features',
  });

  const allFeatures = [
    {
      icon: <Receipt sx={{ fontSize: 30 }} />,
      title: 'Professional Invoice Creation',
      desc: 'Create invoices with dynamic line items, auto-calculated totals, customizable tax rates, discount support, and three professional templates.',
      category: 'Core',
    },
    {
      icon: <Schedule sx={{ fontSize: 30 }} />,
      title: 'Invoice Scheduling',
      desc: 'Schedule invoices to be sent automatically at any future date and time. Set it once and let LIA handle the rest. Perfect for recurring billing.',
      category: 'Core',
    },
    {
      icon: <PictureAsPdf sx={{ fontSize: 30 }} />,
      title: 'PDF Generation & Barcodes',
      desc: 'Generate print-ready PDF invoices with barcode generation for paid invoices. Three templates to match your brand identity.',
      category: 'Core',
    },
    {
      icon: <Email sx={{ fontSize: 30 }} />,
      title: 'Email Delivery with Attachments',
      desc: 'Send invoices directly to clients via email with PDF attachments. Automated notifications for sent, paid, and overdue invoices keep everyone informed.',
      category: 'Core',
    },
    {
      icon: <Paid sx={{ fontSize: 30 }} />,
      title: 'Multi-Payment Tracking',
      desc: 'Track payments via PayPal, Stripe, UPI, Crypto, Bank Transfer, Razorpay, Cash, and more. Record transaction IDs and payment notes.',
      category: 'Core',
    },
    {
      icon: <Groups sx={{ fontSize: 30 }} />,
      title: 'Client Management',
      desc: 'Full client database with contact details, addresses, revenue tracking per client, invoice history, and quick client selection when creating invoices.',
      category: 'Core',
    },
    {
      icon: <Inventory sx={{ fontSize: 30 }} />,
      title: 'Product & Service Catalog',
      desc: 'Manage your products and services with rates, descriptions, and tax settings. Auto-populate line items for fast invoice creation.',
      category: 'Core',
    },
    {
      icon: <Analytics sx={{ fontSize: 30 }} />,
      title: 'Financial Analytics Dashboard',
      desc: 'Interactive charts showing revenue trends over time, invoice status distribution, and accounts receivable aging.',
      category: 'Analytics',
    },
    {
      icon: <AutoGraph sx={{ fontSize: 30 }} />,
      title: 'Real-Time KPI Tracking',
      desc: 'Monitor total revenue, outstanding payments, invoice counts, and active clients with KPI cards and trend indicators.',
      category: 'Analytics',
    },
    {
      icon: <Security sx={{ fontSize: 30 }} />,
      title: 'Two-Factor Authentication (2FA)',
      desc: 'Protect your account with TOTP-based two-factor authentication. QR code setup, 8 backup codes, and support for Google Authenticator, Authy, and more.',
      category: 'Security',
    },
    {
      icon: <Notifications sx={{ fontSize: 30 }} />,
      title: 'Security Alert Notifications',
      desc: 'Get instant in-app notifications and email alerts for logins, password changes, 2FA enable/disable, and other sensitive account actions.',
      category: 'Security',
    },
    {
      icon: <History sx={{ fontSize: 30 }} />,
      title: 'Complete Activity Logs',
      desc: 'Every action is logged: logins, invoice creation, status changes, client updates, settings changes. Filter by action type with IP tracking.',
      category: 'Security',
    },
    {
      icon: <Domain sx={{ fontSize: 30 }} />,
      title: 'Custom Sender Identity',
      desc: 'Customize your email sender name. Claim your unique address like billing@yourdomain.com. One sender name per user ensures uniqueness.',
      category: 'Email',
    },
    {
      icon: <Email sx={{ fontSize: 30 }} />,
      title: 'Email Logging & Tracking',
      desc: 'Track every email sent from the platform. View delivery status, timestamps, recipient details, and complete email history with search.',
      category: 'Email',
    },
    {
      icon: <Translate sx={{ fontSize: 30 }} />,
      title: 'Multi-Language Support',
      desc: 'Available in English, Hindi, Spanish, and French. Switch languages instantly from settings. More languages coming soon.',
      category: 'Global',
    },
    {
      icon: <CurrencyExchange sx={{ fontSize: 30 }} />,
      title: 'Multi-Currency Support',
      desc: 'Support for 10 currencies including USD, EUR, GBP, INR, JPY, AUD, CAD, CNY, AED, and SAR. Set your default currency in settings.',
      category: 'Global',
    },
    {
      icon: <DarkIcon sx={{ fontSize: 20 }} />,
      title: 'Dark Mode & Themes',
      desc: 'A clean light theme and a dark theme. System preference detection with manual toggle. Persists across sessions.',
      category: 'Interface',
    },
    {
      icon: <DevicesOther sx={{ fontSize: 30 }} />,
      title: 'Fully Responsive Design',
      desc: 'Works perfectly on desktop, tablet, and mobile. Every page, every dialog, every chart is optimized for all screen sizes.',
      category: 'Interface',
    },
    {
      icon: <CloudUpload sx={{ fontSize: 30 }} />,
      title: 'Cloud Logo & Avatar Storage',
      desc: 'Upload your company logo and profile avatar. Stored securely in the cloud. Appears on invoices and throughout the app.',
      category: 'Core',
    },
    {
      icon: <ForwardToInbox sx={{ fontSize: 30 }} />,
      title: 'Bulk Invoice Operations',
      desc: 'Select multiple invoices to send, mark as paid, or delete in one action. Export invoice data to CSV and Excel for reporting.',
      category: 'Productivity',
    },
    {
      icon: <Download sx={{ fontSize: 30 }} />,
      title: 'CSV & Excel Export',
      desc: 'Export your invoice data to CSV or professionally formatted Excel files. Perfect for accounting, tax filing, and business reporting.',
      category: 'Productivity',
    },
    {
      icon: <Settings sx={{ fontSize: 30 }} />,
      title: 'Session Management',
      desc: 'View all logged-in devices with IP addresses and last active times. Logout from individual devices or all devices at once for security.',
      category: 'Security',
    },
    {
      icon: <Dashboard sx={{ fontSize: 30 }} />,
      title: 'Cookie Consent Management',
      desc: 'GDPR-compliant cookie consent system. Users can accept all, decline, or customize preferences. Remembers choices across sessions.',
      category: 'Privacy',
    },
    {
      icon: <PeopleAlt sx={{ fontSize: 30 }} />,
      title: 'User Role Management',
      desc: 'Admin, Manager, and Viewer roles with different permission levels. Control who can create invoices, manage clients, and access settings.',
      category: 'Security',
    },
  ];

  const categories = ['All', 'Core', 'Analytics', 'Security', 'Email', 'Global', 'Interface', 'Productivity', 'Privacy'];
  const visibleFeatures = selectedCategory === 'All'
    ? allFeatures
    : allFeatures.filter((f) => f.category === selectedCategory);

  return (
    <Box sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      <Box component="header" sx={{ borderBottom: `1px solid ${t.hairline}`, py: 1.5, bgcolor: t.card }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button startIcon={<ArrowBack />} onClick={() => { soundFX.playClick(); navigate('/'); }} sx={{ color: t.textSecondary }}>
              Home
            </Button>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <SoundToggle />
              <IconButton
                onClick={() => { soundFX.playToggle(!isDark); toggleTheme(); }}
                size="small"
                aria-label="Toggle theme"
                sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
              >
                {isDark ? <LightModeOutlined sx={{ fontSize: 17 }} /> : <DarkModeOutlined sx={{ fontSize: 17 }} />}
              </IconButton>
              <Button
                variant="contained"
                onClick={() => { soundFX.playClick(); navigate(isAuthenticated ? '/dashboard' : '/signup'); }}
              >
                {isAuthenticated ? 'Dashboard' : 'Start free'}
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Box sx={{ maxWidth: 640, mb: 5 }}>
          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.accent, mb: 1 }}>
            Capabilities
          </Typography>
          <Typography variant="h1" sx={{ mb: 2, fontSize: { xs: '2rem', md: '2.75rem' } }}>
            Everything included, free
          </Typography>
          <Typography variant="body1" sx={{ color: t.textSecondary }}>
            Every invoicing, security, and analytics capability is available without tiers or feature gates.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 5 }}>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                size="small"
                onClick={() => {
                  soundFX.playClick();
                  setSelectedCategory(cat);
                }}
                sx={{
                  cursor: 'pointer',
                  bgcolor: active ? t.textPrimary : t.card,
                  color: active ? (isDark ? t.deepest : '#FFFFFF') : t.textSecondary,
                  border: `1px solid ${active ? t.textPrimary : t.hairline}`,
                  '&:hover': { bgcolor: active ? t.textPrimary : t.raised },
                }}
              />
            );
          })}
        </Box>

        <Grid container spacing={2.5}>
          {visibleFeatures.map((feature, i) => (
            <Grid item xs={12} sm={6} md={4} key={feature.title || i}>
              <Card sx={{ height: '100%', p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ color: t.textSecondary }}>{feature.icon}</Box>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                    {feature.category}
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ mb: 1, fontSize: '1rem', fontWeight: 500, color: t.textPrimary }}>
                  {feature.title}
                </Typography>
                <Typography variant="body2" sx={{ color: t.textSecondary, lineHeight: 1.6 }}>
                  {feature.desc}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ my: 8, borderColor: t.hairline }} />

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h3" sx={{ color: t.textPrimary, mb: 1.5 }}>
            Start invoicing in minutes
          </Typography>
          <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3, maxWidth: 460, mx: 'auto' }}>
            No credit card or trial period required.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => { soundFX.playClick(); navigate(isAuthenticated ? '/dashboard' : '/signup'); }}
          >
            {isAuthenticated ? 'Go to dashboard' : 'Create free account'}
          </Button>
        </Box>
      </Container>

      <PublicFooter />
    </Box>
  );
};

export default FeaturesPage;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Grid, Card, CardContent, Typography, IconButton, Button,
  Tooltip as MuiTooltip, Skeleton, useTheme,
} from '@mui/material';
import { RefreshOutlined, Add, PeopleAltOutlined } from '@mui/icons-material';
import {
  AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip,
} from 'recharts';
import { motion } from 'framer-motion';
import { analyticsAPI } from '../services/api';
import CustomTooltip from '../components/charts/CustomTooltip';
import LedgerTopology from '../components/diagrams/LedgerTopology';
import { soundFX } from '../utils/soundEffects';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import useSEO from '../hooks/useSEO';

const DashboardPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: 'Dashboard — LIA Cloud Invoicing',
    description: 'Financial overview, receivables topology, and invoice aging analytics.',
    path: '/dashboard',
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const { data } = await analyticsAPI.getDashboard();
      setAnalytics(data);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const revenueData = analytics?.revenueOverTime || [];
  const invoiceStatusData = analytics?.invoiceStatus || [];
  const agingData = analytics?.agingReceivables || [];

  const totalRevenue = analytics?.summary?.totalRevenue || 0;
  const outstandingAmount = analytics?.summary?.outstandingAmount || 0;
  const totalInvoices = analytics?.summary?.totalInvoices || 0;
  const totalClients = analytics?.summary?.totalClients || 0;
  const overdueAmount = agingData.reduce((acc, item, idx) => (idx > 0 ? acc + (item.amount || 0) : acc), 0);

  const KPI_CARDS = [
    { label: 'Total revenue', value: formatCurrency(totalRevenue), meta: 'Settled to date', accent: true },
    { label: 'Outstanding', value: formatCurrency(outstandingAmount), meta: 'Awaiting payment', accent: false },
    { label: 'Invoices issued', value: String(totalInvoices), meta: 'All statuses', accent: false },
    { label: 'Active clients', value: String(totalClients), meta: 'In directory', accent: false },
  ];

  const totalStatusCount = invoiceStatusData.reduce((sum, item) => sum + (item.value || 0), 0) || 1;

  if (loading) {
    return (
      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
        <Skeleton variant="rounded" height={88} sx={{ mb: 3 }} />
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton variant="rounded" height={116} />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Skeleton variant="rounded" height={240} />
          </Grid>
          <Grid item xs={12} md={8}>
            <Skeleton variant="rounded" height={340} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rounded" height={340} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Architectural Header Plate */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE_OUT }}>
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
              Ledger workspace · Live metrics
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: '1.5rem', md: '1.85rem' }, fontWeight: 500, color: t.textPrimary }}>
              Financial overview
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add sx={{ fontSize: 16 }} />}
              onClick={() => {
                soundFX.playClick();
                navigate('/invoices/new');
              }}
            >
              New invoice
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<PeopleAltOutlined sx={{ fontSize: 16 }} />}
              onClick={() => {
                soundFX.playClick();
                navigate('/clients');
              }}
              sx={{ bgcolor: t.card }}
            >
              Clients
            </Button>
            <MuiTooltip title="Refresh metrics">
              <IconButton
                onClick={() => {
                  soundFX.playClick();
                  fetchAnalytics();
                }}
                size="small"
                aria-label="Refresh metrics"
                sx={{ border: `1px solid ${t.hairlineStrong}`, bgcolor: t.card, color: t.textSecondary, width: 34, height: 34 }}
              >
                <RefreshOutlined sx={{ fontSize: 18 }} />
              </IconButton>
            </MuiTooltip>
          </Box>
        </Box>
      </motion.div>

      {/* 4 Crisp Stat Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {KPI_CARDS.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: index * 0.05, ease: EASE_OUT }}
            >
              <Card
                onClick={() => soundFX.playTick()}
                sx={{
                  cursor: 'pointer',
                  position: 'relative',
                  '&:hover': { borderColor: t.hairlineStrong },
                }}
              >
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.25 }}>
                    <Typography variant="body2" sx={{ color: t.textSecondary }}>
                      {card.label}
                    </Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: t.textMuted }}>
                      0{index + 1}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: '2rem',
                      fontWeight: 500,
                      lineHeight: 1.1,
                      color: card.accent ? t.accent : t.textPrimary,
                      fontVariantNumeric: 'tabular-nums',
                      mb: 0.75,
                    }}
                  >
                    {card.value}
                  </Typography>
                  <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                    {card.meta}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Interactive Movable Receivables Topology */}
      <Box sx={{ mb: 3 }}>
        <LedgerTopology
          totalRevenue={totalRevenue}
          outstandingAmount={outstandingAmount}
          totalInvoices={totalInvoices}
          overdueAmount={overdueAmount}
        />
      </Box>

      {/* Asymmetric Chart Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary }}>
                    Revenue trend
                  </Typography>
                  <Typography variant="caption" sx={{ color: t.textMuted }}>
                    Monthly settled revenue over the last 6 months
                  </Typography>
                </Box>
                <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: t.textMuted }}>
                  USD
                </Typography>
              </Box>
              <Box sx={{ width: '100%', height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={revenueData.length > 0 ? revenueData : [{ month: 'No data', revenue: 0 }]}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="liaRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={t.accent} stopOpacity={0.24} />
                        <stop offset="95%" stopColor={t.accent} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={t.hairline} vertical={false} />
                    <XAxis
                      dataKey="month"
                      stroke={t.hairline}
                      tick={{ fill: t.textMuted, fontSize: 11, fontFamily: MONO }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={t.hairline}
                      tick={{ fill: t.textMuted, fontSize: 11, fontFamily: MONO }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                    />
                    <RechartsTooltip content={<CustomTooltip valuePrefix="$" />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke={t.accent}
                      strokeWidth={2}
                      fill="url(#liaRevenueFill)"
                      dot={{ r: 3.5, fill: t.accent, stroke: t.card, strokeWidth: 2 }}
                      activeDot={{ r: 5.5, fill: t.accent }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Ranked Status Breakdown */}
        <Grid item xs={12} md={4}>
          <Card className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary }}>
                  Invoice status
                </Typography>
                <Typography variant="caption" sx={{ color: t.textMuted }}>
                  Distribution across current ledger
                </Typography>
              </Box>

              {invoiceStatusData.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
                  {invoiceStatusData.map((item, idx) => {
                    const pct = Math.round(((item.value || 0) / totalStatusCount) * 100);
                    const isPrimary = idx === 0;
                    return (
                      <Box key={item.name || idx}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                          <Typography variant="body2" sx={{ color: t.textPrimary, fontWeight: 500 }}>
                            {item.name}
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.textSecondary }}>
                            {item.value} ({pct}%)
                          </Typography>
                        </Box>
                        <Box sx={{ height: 6, borderRadius: 3, bgcolor: t.raised, overflow: 'hidden' }}>
                          <Box
                            sx={{
                              height: '100%',
                              width: `${pct}%`,
                              borderRadius: 3,
                              bgcolor: isPrimary ? t.accent : t.textMuted,
                              transition: 'width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                          />
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: t.textMuted }}>
                    No invoice records yet
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Accounts Receivable Aging */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 500, color: t.textPrimary }}>
              Accounts receivable aging
            </Typography>
            <Typography variant="caption" sx={{ color: t.textMuted }}>
              Unpaid balances grouped by days past due
            </Typography>
          </Box>
          <Box sx={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={agingData.length > 0 ? agingData : [{ period: 'Current', amount: 0 }]}
                margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.hairline} vertical={false} />
                <XAxis
                  dataKey="period"
                  stroke={t.hairline}
                  tick={{ fill: t.textMuted, fontSize: 11, fontFamily: MONO }}
                  tickLine={false}
                />
                <YAxis
                  stroke={t.hairline}
                  tick={{ fill: t.textMuted, fontSize: 11, fontFamily: MONO }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <RechartsTooltip content={<CustomTooltip valuePrefix="$" />} />
                <Bar dataKey="amount" name="Amount" radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {agingData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index >= 2 ? t.accent : t.textMuted}
                      fillOpacity={index >= 2 ? 0.9 : 0.45}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default DashboardPage;

import React, { useState } from 'react';
import { Box, Typography, Grid, Switch, useTheme } from '@mui/material';
import {
  HomeOutlined, ReceiptLongOutlined, PeopleAltOutlined,
  Inventory2Outlined, SettingsOutlined, CheckCircleOutlined, Add,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { TOKENS, MONO } from '../../theme/liaTheme';
import { EASE_OUT } from '../../utils/animations';
import { soundFX } from '../../utils/soundEffects';

const MONTHLY_BARS = [
  { month: 'Mar', value: 9400 },
  { month: 'Apr', value: 7800 },
  { month: 'May', value: 5200 },
  { month: 'Jun', value: 15000 },
  { month: 'Jul', value: 11200 },
  { month: 'Aug', value: 12600 },
  { month: 'Sep', value: 10900 },
  { month: 'Oct', value: 16400 },
  { month: 'Nov', value: 14200 },
];

const INITIAL_RECENT = [
  { no: 'INV-4491C', date: '18 Dec 2026', client: 'Northstar Studio', amount: 2450, status: 'PAID' },
  { no: 'INV-9911J', date: '20 Dec 2026', client: 'Kaveri Logistics', amount: 14810, status: 'OVERDUE' },
  { no: 'INV-2319A', date: '22 Dec 2026', client: 'Alder & Co.', amount: 450, status: 'PAID' },
];

const SAMPLE_CLIENTS = [
  { name: 'Northstar Studio', email: 'billing@northstar.studio', invoices: 14, total: '$34,200' },
  { name: 'Kaveri Logistics', email: 'ap@kaverilogistics.com', invoices: 9, total: '$48,900' },
  { name: 'Alder & Co.', email: 'finance@alder.co', invoices: 6, total: '$12,450' },
];

const SAMPLE_PRODUCTS = [
  { sku: 'PRD-01', name: 'Architecture & UI Retainer', rate: '$2,450 / mo', tax: '0%' },
  { sku: 'PRD-02', name: 'API Integration Sprint', rate: '$4,800 / unit', tax: '10%' },
  { sku: 'PRD-03', name: 'Design System Audit', rate: '$1,950 / unit', tax: '0%' },
];

const CURRENCY_RAILS = {
  USD: { symbol: '$', total: '73,558.00', stripe: '$23,558', upi: '$10,208', bank: '$39,792' },
  EUR: { symbol: '€', total: '67,673.36', stripe: '€21,673', upi: '€9,391', bank: '€36,608' },
  INR: { symbol: '₹', total: '62,15,651', stripe: '₹19.9L', upi: '₹8.6L', bank: '₹33.6L' },
};

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: HomeOutlined },
  { id: 'invoices', label: 'Invoices', icon: ReceiptLongOutlined },
  { id: 'clients', label: 'Clients', icon: PeopleAltOutlined },
  { id: 'products', label: 'Products', icon: Inventory2Outlined },
  { id: 'settings', label: 'Settings', icon: SettingsOutlined },
];

const HeroDashboardShowcase = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [activeNav, setActiveNav] = useState('home');
  const [activeBarIdx, setActiveBarIdx] = useState(3);
  const [currency, setCurrency] = useState('USD');
  const [rows, setRows] = useState(INITIAL_RECENT);
  const [hoveredLayer, setHoveredLayer] = useState(2);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [twoFAEnabled, setTwoFAEnabled] = useState(true);
  const [autoRemind, setAutoRemind] = useState(true);

  const maxBar = Math.max(...MONTHLY_BARS.map((b) => b.value));
  const rail = CURRENCY_RAILS[currency];

  const toggleRowStatus = (no) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.no !== no) return r;
        const next = r.status === 'PAID' ? 'OVERDUE' : 'PAID';
        if (next === 'PAID') soundFX.playSuccess();
        else soundFX.playClick();
        return { ...r, status: next };
      })
    );
  };

  const addQuickInvoice = () => {
    const nextNum = 4500 + rows.length;
    const newRow = {
      no: `INV-${nextNum}L`,
      date: '22 Dec 2026',
      client: 'Horizon Labs',
      amount: 1850,
      status: 'PAID',
    };
    setRows((prev) => [newRow, ...prev]);
    soundFX.playSuccess();
  };

  const filteredRows =
    filterStatus === 'ALL' ? rows : rows.filter((r) => r.status === filterStatus);

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '16px',
        border: `1px solid ${t.hairlineStrong}`,
        bgcolor: t.card,
        overflow: 'hidden',
        boxShadow: isDark
          ? '0 24px 64px rgba(0, 0, 0, 0.55)'
          : '0 24px 64px rgba(24, 23, 21, 0.10)',
      }}
    >
      {/* Window Chrome */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          borderBottom: `1px solid ${t.hairline}`,
          bgcolor: t.deepest,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: t.hairlineStrong }} />
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: t.hairlineStrong }} />
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: t.hairlineStrong }} />
        </Box>
        <Box
          sx={{
            px: 2,
            py: 0.35,
            borderRadius: '6px',
            border: `1px solid ${t.hairline}`,
            bgcolor: t.card,
          }}
        >
          <Typography sx={{ fontFamily: MONO, fontSize: '0.6875rem', color: t.textMuted }}>
            lia.zeap.lol/{activeNav === 'home' ? 'dashboard' : activeNav}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: MONO, fontSize: '0.6875rem', color: t.accent }}>
          Live workspace
        </Typography>
      </Box>

      {/* Main Window Body */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
        {/* Left Sidebar */}
        <Box
          className={isDark ? 'pattern-dots-dark' : 'pattern-dots-light'}
          sx={{
            width: { xs: '100%', md: 204 },
            flexShrink: 0,
            borderRight: { md: `1px solid ${t.hairline}` },
            borderBottom: { xs: `1px solid ${t.hairline}`, md: 'none' },
            p: 2,
            bgcolor: t.deepest,
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            gap: 0.5,
            overflowX: 'auto',
          }}
        >
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', px: 1, pb: 2.5 }}>
            <Box
              component="img"
              src="/logo.png"
              alt="LIA"
              sx={{ height: 38, width: 'auto', objectFit: 'contain' }}
            />
          </Box>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <Box
                key={item.id}
                onClick={() => {
                  setActiveNav(item.id);
                  soundFX.playClick();
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.25,
                  px: 1.25,
                  py: 0.85,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  bgcolor: active ? t.raised : 'transparent',
                  border: `1px solid ${active ? t.hairlineStrong : 'transparent'}`,
                  color: active ? t.textPrimary : t.textSecondary,
                  transition: 'background-color 140ms ease, color 140ms ease, border-color 140ms ease',
                  '&:hover': {
                    bgcolor: t.raised,
                    color: t.textPrimary,
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Icon sx={{ fontSize: 16, color: active ? t.accent : 'inherit' }} />
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: active ? 500 : 400 }}>
                    {item.label}
                  </Typography>
                </Box>
                {active && (
                  <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: t.accent, display: { xs: 'none', md: 'block' } }} />
                )}
              </Box>
            );
          })}
        </Box>

        {/* Right Live Tab Content */}
        <Box sx={{ flex: 1, p: { xs: 2, md: 2.5 }, bgcolor: t.bg, minHeight: 420 }}>
          <AnimatePresence mode="wait">
            {activeNav === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                {/* Top 4 KPI Strip */}
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  {[
                    { label: 'Total revenue', val: '$216k', delta: '+14%' },
                    { label: 'Invoices', val: String(2218 + rows.length), delta: '+121' },
                    { label: 'Clients', val: '1,423', delta: '+91' },
                    { label: 'Settled rate', val: '94%', delta: '+2%' },
                  ].map((kpi) => (
                    <Grid item xs={6} sm={3} key={kpi.label}>
                      <Box
                        onClick={() => soundFX.playTick()}
                        sx={{
                          p: 1.5,
                          borderRadius: '10px',
                          border: `1px solid ${t.hairline}`,
                          bgcolor: t.card,
                          cursor: 'pointer',
                          '&:hover': { borderColor: t.hairlineStrong },
                        }}
                      >
                        <Typography sx={{ fontSize: '0.72rem', color: t.textMuted, mb: 0.5 }}>
                          {kpi.label}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                          <Typography sx={{ fontFamily: MONO, fontSize: '1.125rem', fontWeight: 500, color: t.textPrimary }}>
                            {kpi.val}
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: t.positive }}>
                            {kpi.delta}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {/* Middle Row */}
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={12} md={7}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: `1px solid ${t.hairline}`,
                        bgcolor: t.card,
                        height: '100%',
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 2 }}>
                        <Box>
                          <Typography sx={{ fontSize: '0.75rem', color: t.textMuted }}>
                            Monthly revenue
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '1.35rem', fontWeight: 500, color: t.textPrimary }}>
                            ${MONTHLY_BARS[activeBarIdx].value.toLocaleString('en-US')}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.6875rem', color: t.textMuted }}>
                          Hover or click bar
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 124, gap: 1, pt: 3 }}>
                        {MONTHLY_BARS.map((b, idx) => {
                          const active = idx === activeBarIdx;
                          const hPct = Math.round((b.value / maxBar) * 100);
                          return (
                            <Box
                              key={b.month}
                              onMouseEnter={() => {
                                if (activeBarIdx !== idx) {
                                  setActiveBarIdx(idx);
                                  soundFX.playTick();
                                }
                              }}
                              onClick={() => {
                                setActiveBarIdx(idx);
                                soundFX.playClick();
                              }}
                              sx={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                height: '100%',
                                justifyContent: 'flex-end',
                                position: 'relative',
                                cursor: 'pointer',
                              }}
                            >
                              {active && (
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: -6,
                                    px: 0.9,
                                    py: 0.3,
                                    borderRadius: '6px',
                                    bgcolor: t.textPrimary,
                                    color: isDark ? t.deepest : '#FFFFFF',
                                    fontFamily: MONO,
                                    fontSize: '0.65rem',
                                    whiteSpace: 'nowrap',
                                    zIndex: 2,
                                  }}
                                >
                                  ${(b.value / 1000).toFixed(1)}k
                                </Box>
                              )}
                              <Box
                                sx={{
                                  width: '100%',
                                  maxWidth: 26,
                                  height: `${Math.max(20, hPct * 0.78)}%`,
                                  borderRadius: '6px',
                                  bgcolor: active ? t.accent : t.raised,
                                  border: `1px solid ${active ? t.accent : t.hairline}`,
                                  transition: 'background-color 140ms ease, height 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                              />
                              <Typography sx={{ fontFamily: MONO, fontSize: '0.65rem', color: active ? t.textPrimary : t.textMuted, mt: 0.75 }}>
                                {b.month}
                              </Typography>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={5}>
                    <Box
                      className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'}
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: `1px solid ${t.hairline}`,
                        bgcolor: t.card,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Box>
                          <Typography sx={{ fontSize: '0.75rem', color: t.textMuted }}>
                            Total balance
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '1.25rem', fontWeight: 500, color: t.textPrimary }}>
                            {rail.symbol}{rail.total}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'inline-flex', border: `1px solid ${t.hairline}`, borderRadius: '6px', overflow: 'hidden', bgcolor: t.bg }}>
                          {Object.keys(CURRENCY_RAILS).map((c) => (
                            <Box
                              key={c}
                              component="button"
                              type="button"
                              onClick={() => {
                                setCurrency(c);
                                soundFX.playClick();
                              }}
                              sx={{
                                border: 'none',
                                px: 0.85,
                                py: 0.35,
                                cursor: 'pointer',
                                fontFamily: MONO,
                                fontSize: '0.65rem',
                                bgcolor: currency === c ? t.textPrimary : 'transparent',
                                color: currency === c ? (isDark ? t.deepest : '#FFFFFF') : t.textSecondary,
                              }}
                            >
                              {c}
                            </Box>
                          ))}
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, my: 1 }}>
                        {[
                          { label: 'UPI', val: rail.upi, active: hoveredLayer === 0 },
                          { label: 'Stripe', val: rail.stripe, active: hoveredLayer === 1 },
                          { label: 'Bank', val: rail.bank, active: hoveredLayer === 2 },
                        ].map((node, idx) => (
                          <Box
                            key={node.label}
                            onMouseEnter={() => {
                              setHoveredLayer(idx);
                              soundFX.playTick();
                            }}
                            sx={{
                              flex: 1,
                              py: 1.25,
                              px: 1,
                              borderRadius: '10px',
                              textAlign: 'center',
                              cursor: 'pointer',
                              bgcolor: node.active ? t.accent : t.raised,
                              color: node.active ? t.accentText : t.textPrimary,
                              border: `1px solid ${node.active ? t.accent : t.hairline}`,
                              transition: 'background-color 140ms ease, color 140ms ease',
                            }}
                          >
                            <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', fontWeight: 500 }}>
                              {node.val}
                            </Typography>
                            <Typography sx={{ fontSize: '0.65rem', opacity: 0.8 }}>
                              {node.label}
                            </Typography>
                          </Box>
                        ))}
                      </Box>

                      <Typography sx={{ fontFamily: MONO, fontSize: '0.65rem', color: t.textMuted, mt: 1 }}>
                        Hover rail node · Instant multi-currency ledger
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Bottom Row: Recent Invoices */}
                <Box
                  sx={{
                    borderRadius: '10px',
                    border: `1px solid ${t.hairline}`,
                    bgcolor: t.card,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 1.25,
                      borderBottom: `1px solid ${t.hairline}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: t.textPrimary }}>
                      Recent invoices
                    </Typography>
                    <Typography sx={{ fontFamily: MONO, fontSize: '0.6875rem', color: t.textMuted }}>
                      Click row to toggle settlement
                    </Typography>
                  </Box>
                  {rows.slice(0, 3).map((r, idx) => (
                    <Box
                      key={r.no}
                      onClick={() => toggleRowStatus(r.no)}
                      sx={{
                        px: 2,
                        py: 1.1,
                        display: 'grid',
                        gridTemplateColumns: '1fr 1.2fr 0.9fr 0.8fr',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        borderTop: idx > 0 ? `1px solid ${t.hairline}` : 'none',
                        '&:hover': { bgcolor: t.raised },
                      }}
                    >
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary }}>
                        {r.no}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }} noWrap>
                        {r.client}
                      </Typography>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary, textAlign: 'right' }}>
                        ${r.amount.toLocaleString('en-US')}
                      </Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Box
                          component="span"
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.25,
                            borderRadius: '6px',
                            fontFamily: MONO,
                            fontSize: '0.65rem',
                            bgcolor: r.status === 'PAID' ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)',
                            color: r.status === 'PAID' ? t.positive : t.negative,
                          }}
                        >
                          {r.status === 'PAID' && <CheckCircleOutlined sx={{ fontSize: 11 }} />}
                          {r.status}
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </motion.div>
            )}

            {activeNav === 'invoices' && (
              <motion.div
                key="invoices"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ display: 'flex', gap: 0.75 }}>
                    {['ALL', 'PAID', 'OVERDUE'].map((st) => (
                      <Box
                        key={st}
                        component="button"
                        type="button"
                        onClick={() => { setFilterStatus(st); soundFX.playClick(); }}
                        sx={{
                          px: 1.25,
                          py: 0.5,
                          borderRadius: '6px',
                          border: `1px solid ${filterStatus === st ? t.textPrimary : t.hairline}`,
                          bgcolor: filterStatus === st ? t.textPrimary : t.card,
                          color: filterStatus === st ? (isDark ? t.deepest : '#FFFFFF') : t.textSecondary,
                          fontFamily: MONO,
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        {st}
                      </Box>
                    ))}
                  </Box>
                  <Box
                    component="button"
                    type="button"
                    onClick={addQuickInvoice}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      px: 1.5,
                      py: 0.6,
                      borderRadius: '6px',
                      border: 'none',
                      bgcolor: t.accent,
                      color: t.accentText,
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    <Add sx={{ fontSize: 15 }} /> Issue sample invoice
                  </Box>
                </Box>
                <Box sx={{ borderRadius: '10px', border: `1px solid ${t.hairline}`, bgcolor: t.card, overflow: 'hidden' }}>
                  {filteredRows.map((r, idx) => (
                    <Box
                      key={r.no}
                      onClick={() => toggleRowStatus(r.no)}
                      sx={{
                        px: 2,
                        py: 1.35,
                        display: 'grid',
                        gridTemplateColumns: '1fr 1.2fr 0.9fr 0.8fr',
                        alignItems: 'center',
                        cursor: 'pointer',
                        borderTop: idx > 0 ? `1px solid ${t.hairline}` : 'none',
                        '&:hover': { bgcolor: t.raised },
                      }}
                    >
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary }}>{r.no}</Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: t.textSecondary }}>{r.client}</Typography>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textPrimary, textAlign: 'right' }}>
                        ${r.amount.toLocaleString('en-US')}
                      </Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography
                          component="span"
                          sx={{
                            fontFamily: MONO,
                            fontSize: '0.68rem',
                            color: r.status === 'PAID' ? t.positive : t.negative,
                          }}
                        >
                          {r.status}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </motion.div>
            )}

            {activeNav === 'clients' && (
              <motion.div
                key="clients"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <Grid container spacing={1.5}>
                  {SAMPLE_CLIENTS.map((c) => (
                    <Grid item xs={12} sm={4} key={c.name}>
                      <Box
                        onClick={() => soundFX.playClick()}
                        sx={{
                          p: 2,
                          borderRadius: '10px',
                          border: `1px solid ${t.hairline}`,
                          bgcolor: t.card,
                          cursor: 'pointer',
                          '&:hover': { borderColor: t.accent },
                        }}
                      >
                        <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', color: t.textPrimary, mb: 0.25 }}>
                          {c.name}
                        </Typography>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted, mb: 2 }}>
                          {c.email}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', color: t.textSecondary }}>
                            {c.invoices} inv
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', fontWeight: 500, color: t.textPrimary }}>
                            {c.total}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </motion.div>
            )}

            {activeNav === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <Box sx={{ borderRadius: '10px', border: `1px solid ${t.hairline}`, bgcolor: t.card, overflow: 'hidden' }}>
                  {SAMPLE_PRODUCTS.map((p, idx) => (
                    <Box
                      key={p.sku}
                      onClick={() => soundFX.playTick()}
                      sx={{
                        px: 2,
                        py: 1.5,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: idx > 0 ? `1px solid ${t.hairline}` : 'none',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: t.raised },
                      }}
                    >
                      <Box>
                        <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: t.textPrimary }}>{p.name}</Typography>
                        <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                          {p.sku} · Tax {p.tax}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.8rem', color: t.accent }}>
                        {p.rate}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </motion.div>
            )}

            {activeNav === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <Box sx={{ borderRadius: '10px', border: `1px solid ${t.hairline}`, bgcolor: t.card, p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.25, borderBottom: `1px solid ${t.hairline}` }}>
                    <Box>
                      <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: t.textPrimary }}>
                        TOTP Two-Factor Authentication
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: t.textMuted }}>
                        Require authenticator code on login
                      </Typography>
                    </Box>
                    <Switch
                      size="small"
                      checked={twoFAEnabled}
                      onChange={(e) => {
                        setTwoFAEnabled(e.target.checked);
                        soundFX.playToggle(e.target.checked);
                      }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.25 }}>
                    <Box>
                      <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: t.textPrimary }}>
                        Automated overdue reminders
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: t.textMuted }}>
                        Send polite follow-up 3 days after due date
                      </Typography>
                    </Box>
                    <Switch
                      size="small"
                      checked={autoRemind}
                      onChange={(e) => {
                        setAutoRemind(e.target.checked);
                        soundFX.playToggle(e.target.checked);
                      }}
                    />
                  </Box>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};

export default HeroDashboardShowcase;

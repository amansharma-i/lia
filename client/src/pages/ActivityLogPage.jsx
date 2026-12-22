import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, CircularProgress,
  Button, TextField, MenuItem, useTheme,
} from '@mui/material';
import { activityAPI } from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import { TOKENS, MONO } from '../theme/liaTheme';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const ActivityLogPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState('');

  useSEO({
    title: 'Activity Log — LIA Cloud Invoicing',
    description: 'Audit trail of logins, invoices, payments, and security changes.',
    path: '/activity',
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 40 };
      if (actionFilter) params.action = actionFilter;
      const { data } = await activityAPI.getLogs(params);
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch activity logs');
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatAction = (action) =>
    String(action || '').replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AppPageHeader
        tag="Security · Audit trail"
        title="Activity log"
        subtitle={`${total} recorded workspace events`}
        actions={
          <TextField
            select
            size="small"
            value={actionFilter}
            SelectProps={{ displayEmpty: true }}
            onChange={(e) => {
              soundFX.playClick();
              setActionFilter(e.target.value);
              setPage(1);
            }}
            sx={{ width: { xs: '100%', sm: 200 }, bgcolor: t.card }}
          >
            <MenuItem value="">All actions</MenuItem>
            <MenuItem value="login">Login</MenuItem>
            <MenuItem value="logout">Logout</MenuItem>
            <MenuItem value="invoice_created">Invoice created</MenuItem>
            <MenuItem value="invoice_sent">Invoice sent</MenuItem>
            <MenuItem value="invoice_paid">Invoice paid</MenuItem>
            <MenuItem value="client_created">Client created</MenuItem>
            <MenuItem value="product_created">Product created</MenuItem>
            <MenuItem value="settings_changed">Settings changed</MenuItem>
          </TextField>
        }
      />

      <Card>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={28} />
          </Box>
        ) : logs.length === 0 ? (
          <Box className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" sx={{ color: t.textSecondary, fontWeight: 500 }}>
              No activity logs found
            </Typography>
          </Box>
        ) : (
          <>
            {/* Mobile card list */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column' }}>
              {logs.map((log, idx) => {
                const isErr = log.status === 'failure';
                const isOk = log.status === 'success';
                return (
                  <Box
                    key={log._id}
                    sx={{
                      p: 2,
                      borderBottom: idx < logs.length - 1 ? `1px solid ${t.hairline}` : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={formatAction(log.action)}
                        size="small"
                        sx={{
                          fontFamily: MONO,
                          fontSize: '0.68rem',
                          bgcolor: t.raised,
                          color: t.textPrimary,
                          border: `1px solid ${t.hairline}`,
                        }}
                      />
                      <Typography
                        sx={{
                          fontFamily: MONO,
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          color: isOk ? t.positive : isErr ? t.negative : t.accent,
                        }}
                      >
                        {log.status}
                      </Typography>
                    </Box>

                    <Typography variant="body2" sx={{ color: t.textPrimary, lineHeight: 1.5 }}>
                      {log.description}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textMuted }}>
                        IP: {log.ipAddress || '—'}
                      </Typography>
                      <Typography sx={{ fontFamily: MONO, fontSize: '0.7rem', color: t.textSecondary }}>
                        {formatDate(log.createdAt)}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>

            {/* Desktop table */}
            <TableContainer sx={{ border: 'none', display: { xs: 'none', md: 'block' } }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Action</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>IP address</TableCell>
                    <TableCell align="right">Timestamp</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map((log) => {
                    const isErr = log.status === 'failure';
                    const isOk = log.status === 'success';
                    return (
                      <TableRow key={log._id} hover>
                        <TableCell>
                          <Chip
                            label={formatAction(log.action)}
                            size="small"
                            sx={{
                              fontFamily: MONO,
                              fontSize: '0.7rem',
                              bgcolor: t.raised,
                              color: t.textPrimary,
                              border: `1px solid ${t.hairline}`,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ color: t.textPrimary }}>
                            {log.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{
                              fontFamily: MONO,
                              fontSize: '0.7rem',
                              color: isOk ? t.positive : isErr ? t.negative : t.accent,
                            }}
                          >
                            {log.status}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: t.textMuted }}>
                            {log.ipAddress || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.72rem', color: t.textSecondary }}>
                            {formatDate(log.createdAt)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        {totalPages > 1 && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, borderTop: `1px solid ${t.hairline}` }}>
            <Button disabled={page <= 1} onClick={() => { soundFX.playClick(); setPage(page - 1); }} size="small">Previous</Button>
            <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', alignSelf: 'center', color: t.textSecondary }}>
              {page} / {totalPages}
            </Typography>
            <Button disabled={page >= totalPages} onClick={() => { soundFX.playClick(); setPage(page + 1); }} size="small">Next</Button>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default ActivityLogPage;

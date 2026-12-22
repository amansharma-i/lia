import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Tabs, Tab, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, CircularProgress, Alert, LinearProgress,
  IconButton, Tooltip, InputAdornment, Divider, Paper,
  useTheme, MenuItem,
} from '@mui/material';
import {
  Mail, HealthAndSafety, History, Domain, Refresh,
  CheckCircle, Error, Warning, Schedule, Search,
  Visibility, ContentCopy, Send,
  Add, Delete, Verified, Pending, SaveOutlined, Edit, 
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { emailAPI } from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const EmailPage = () => {
  useSEO({
    title: 'Email & Deliverability',
    description: 'Monitor SMTP health, email dispatch logs, and custom sending domains in LIA Cloud Invoicing.',
    path: '/email',
  });
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [activeTab, setActiveTab] = useState(0);

  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);

  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsSearch, setLogsSearch] = useState('');
  const [logsFilter, setLogsFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [openLogDetail, setOpenLogDetail] = useState(false);
  const [logStats, setLogStats] = useState([]);

  const [subdomain, setSubdomain] = useState(null);
  const [subdomainLoading, setSubdomainLoading] = useState(false);
  const [openSubdomainDialog, setOpenSubdomainDialog] = useState(false);
  const [subdomainInput, setSubdomainInput] = useState('');
  const [subdomainError, setSubdomainError] = useState('');
  const [subdomainSuccess, setSubdomainSuccess] = useState('');

  useEffect(() => {
    if (activeTab === 0) fetchHealth();
    if (activeTab === 1) fetchLogs();
    if (activeTab === 2) fetchSubdomain();
  }, [activeTab]);

  const fetchHealth = async () => {
    setHealthLoading(true);
    try {
      const { data } = await emailAPI.getSmtpHealth();
      setHealth(data);
    } catch (err) { console.error('Health check failed'); }
    finally { setHealthLoading(false); }
  };

  const fetchLogs = async (page) => {
    setLogsLoading(true);
    try {
      const params = { page: page || logsPage, limit: 20 };
      if (logsFilter) params.status = logsFilter;
      if (logsSearch) params.search = logsSearch;
      const { data } = await emailAPI.getLogs(params);
      setLogs(data.logs || []);
      setLogsTotal(data.total || 0);
      setLogsTotalPages(data.totalPages || 1);
      setLogsPage(data.page || 1);
      setLogStats(data.stats || []);
    } catch (err) { console.error('Failed to fetch logs'); }
    finally { setLogsLoading(false); }
  };

  const handleLogSearch = () => {
    setLogsPage(1);
    fetchLogs(1);
  };

  const openLog = async (log) => {
    try {
      const { data } = await emailAPI.getLog(log._id);
      setSelectedLog(data);
      setOpenLogDetail(true);
    } catch (err) { console.error('Failed to fetch log detail'); }
  };

  const fetchSubdomain = async () => {
    setSubdomainLoading(true);
    try {
      const { data } = await emailAPI.getSubdomain();
      setSubdomain(data.subdomain);
      if (data.subdomain) setSubdomainInput(data.subdomain.senderName || '');
    } catch (err) { console.error('Failed to fetch subdomain'); }
    finally { setSubdomainLoading(false); }
  };

  const handleRegisterSubdomain = async () => {
    setSubdomainError('');
    setSubdomainSuccess('');
    if (!subdomainInput) { setSubdomainError('Please enter a sender name'); return; }
    setSubdomainLoading(true);
    try {
      const { data } = await emailAPI.registerSubdomain({ senderName: subdomainInput });
      setSubdomain(data.subdomain);
      setSubdomainSuccess(data.message);
      setOpenSubdomainDialog(false);
      fetchSubdomain();
    } catch (err) {
      setSubdomainError(err.response?.data?.message || 'Failed to register');
    } finally { setSubdomainLoading(false); }
  };

  const handleVerifySubdomain = async () => {
    setSubdomainLoading(true);
    try {
      await emailAPI.verifySubdomain();
      fetchSubdomain();
      setSubdomainSuccess('Verified! Your emails will be sent from your custom address.');
    } catch (err) { setSubdomainError('Verification failed'); }
    finally { setSubdomainLoading(false); }
  };

  const handleDeleteSubdomain = async () => {
    if (!window.confirm('Remove this sender name? You will revert to noreply@lia.zeap.lol')) return;
    setSubdomainLoading(true);
    try {
      await emailAPI.deleteSubdomain();
      setSubdomain(null);
      setSubdomainInput('');
      setSubdomainSuccess('Removed. Using default noreply@lia.zeap.lol');
    } catch (err) { setSubdomainError('Failed to remove'); }
    finally { setSubdomainLoading(false); }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return <Send sx={{ fontSize: 16, color: '#2196F3' }} />;
      case 'delivered': return <CheckCircle sx={{ fontSize: 16, color: '#4CAF50' }} />;
      case 'failed': return <Error sx={{ fontSize: 16, color: '#F44336' }} />;
      case 'bounced': return <Warning sx={{ fontSize: 16, color: '#FF9800' }} />;
      default: return <Schedule sx={{ fontSize: 16, color: '#757575' }} />;
    }
  };

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <AppPageHeader
        tag="Delivery · SMTP & Identity"
        title="Email management"
        subtitle="Monitor SMTP health, inspect outgoing email logs, and configure sender identity"
      />

      <Tabs
        value={activeTab}
        onChange={(e, v) => { soundFX.playClick(); setActiveTab(v); }}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTab-root': { textTransform: 'none', fontWeight: 500 } }}
      >
        <Tab icon={<HealthAndSafety />} iconPosition="start" label="SMTP Health" />
        <Tab icon={<History />} iconPosition="start" label="Email Logs" />
        <Tab icon={<Domain />} iconPosition="start" label="Sender Identity" />
      </Tabs>

      {/* SMTP Health Tab */}
      {activeTab === 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ textAlign: 'center', py: 3 }}>
                <Box sx={{ width: 64, height: 64, borderRadius: 4, bgcolor: health?.status === 'healthy' ? 'rgba(76,175,80,0.1)' : 'rgba(244,67,54,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2 }}>
                  {health?.status === 'healthy' ? <CheckCircle sx={{ fontSize: 36, color: '#4CAF50' }} /> : <Error sx={{ fontSize: 36, color: '#F44336' }} />}
                </Box>
                <Typography variant="h5" fontWeight={700} color={health?.status === 'healthy' ? '#4CAF50' : '#F44336'}>
                  {health?.status === 'healthy' ? 'Healthy' : health?.status === 'degraded' ? 'Degraded' : 'Not Configured'}
                </Typography>
                <Typography variant="caption" color="text.secondary">SMTP Provider: Resend</Typography>
                <Box sx={{ mt: 2 }}>
                  <Button variant="outlined" size="small" startIcon={<Refresh />} onClick={fetchHealth} disabled={healthLoading} sx={{ textTransform: 'none' }}>
                    {healthLoading ? <CircularProgress size={16} /> : 'Refresh'}
                  </Button>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>24-Hour Statistics</Typography>
                  {health?.stats ? (
                    <Grid container spacing={2}>
                      {[
                        { label: 'Emails Sent', value: health.stats.sent24h, color: '#2196F3' },
                        { label: 'Failed', value: health.stats.failed24h, color: '#F44336' },
                        { label: 'Success Rate', value: health.stats.successRate + '%', color: '#4CAF50' },
                        { label: 'Test Result', value: health.testResult === 'passed' ? 'Passed' : 'Failed', color: health.testResult === 'passed' ? '#4CAF50' : '#F44336' },
                      ].map((stat, i) => (
                        <Grid item xs={6} key={i}>
                          <Box sx={{ p: 2, bgcolor: stat.color + '10', borderRadius: 2, textAlign: 'center' }}>
                            <Typography variant="h4" fontWeight={700} sx={{ color: stat.color }}>{stat.value}</Typography>
                            <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (<Typography color="text.secondary">No data available</Typography>)}
                </CardContent>
              </Card>
            </Grid>
            {health?.recentErrors?.length > 0 && (
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 2, color: '#F44336' }}>Recent Errors</Typography>
                    {health.recentErrors.map((err, i) => (
                      <Box key={i} sx={{ p: 1.5, mb: 1, bgcolor: 'rgba(244,67,54,0.05)', borderRadius: 2, border: '1px solid rgba(244,67,54,0.15)' }}>
                        <Typography variant="body2" fontWeight={600}>{err.subject}</Typography>
                        <Typography variant="caption" color="text.secondary">To: {err.to} | {new Date(err.date).toLocaleString()}</Typography>
                        <Typography variant="caption" color="error.main" sx={{ display: 'block', mt: 0.5 }}>{err.error}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        </motion.div>
      )}

      {/* Email Logs Tab */}
      {activeTab === 1 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
              <TextField
                size="small"
                placeholder="Search emails..."
                value={logsSearch}
                onChange={(e) => setLogsSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: 'text.secondary', fontSize: 18 }} /></InputAdornment> }}
                sx={{ flex: { xs: '1 1 100%', sm: '1 1 240px' }, minWidth: { xs: '100%', sm: 220 } }}
              />
              <TextField
                select
                size="small"
                value={logsFilter}
                SelectProps={{ displayEmpty: true }}
                onChange={(e) => { soundFX.playClick(); setLogsFilter(e.target.value); setLogsPage(1); }}
                sx={{ flex: { xs: '1 1 100%', sm: '0 0 160px' }, minWidth: { xs: '100%', sm: 150 } }}
              >
                <MenuItem value="">All status</MenuItem>
                <MenuItem value="sent">Sent</MenuItem>
                <MenuItem value="delivered">Delivered</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="bounced">Bounced</MenuItem>
              </TextField>
              <Button variant="contained" onClick={handleLogSearch} size="small" sx={{ width: { xs: '100%', sm: 'auto' }, height: 40 }}>
                Search
              </Button>
            </CardContent>
          </Card>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            {[
              { label: 'Sent', value: logStats.find(s => s._id === 'sent')?.count || 0, color: '#2196F3' },
              { label: 'Delivered', value: logStats.find(s => s._id === 'delivered')?.count || 0, color: '#4CAF50' },
              { label: 'Failed', value: logStats.find(s => s._id === 'failed')?.count || 0, color: '#F44336' },
              { label: 'Bounced', value: logStats.find(s => s._id === 'bounced')?.count || 0, color: '#FF9800' },
            ].map((stat, i) => (
              <Grid item xs={6} md={3} key={i}>
                <Box sx={{ p: 2, bgcolor: stat.color + '10', borderRadius: 2, textAlign: 'center' }}>
                  <Typography variant="h5" fontWeight={700} sx={{ color: stat.color }}>{stat.value}</Typography>
                  <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Card>
            {logsLoading ? <LinearProgress /> : null}
            {/* Mobile Card View */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column' }}>
              {logs.map((log, idx) => (
                <Box
                  key={log._id}
                  onClick={() => openLog(log)}
                  sx={{
                    p: 2,
                    borderTop: idx > 0 ? '1px solid' : 'none',
                    borderColor: 'divider',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getStatusIcon(log.status)}
                      <Typography variant="body2" fontWeight={500} noWrap sx={{ maxWidth: 200 }}>{log.to}</Typography>
                    </Box>
                    <Chip label={log.emailType} size="small" sx={{ fontSize: '0.65rem' }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" noWrap sx={{ mb: 0.5 }}>{log.subject}</Typography>
                  <Typography variant="caption" color="text.disabled">{new Date(log.createdAt).toLocaleString()}</Typography>
                </Box>
              ))}
              {logs.length === 0 && (
                <Box sx={{ py: 5, textAlign: 'center' }}><Typography color="text.secondary">No email logs found</Typography></Box>
              )}
            </Box>

            {/* Desktop Table View */}
            <TableContainer sx={{ display: { xs: 'none', md: 'block' }, border: 'none', overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell><TableCell>To</TableCell><TableCell>Subject</TableCell>
                    <TableCell>Type</TableCell><TableCell>Date</TableCell><TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log._id} hover>
                      <TableCell><Tooltip title={log.status}><Box>{getStatusIcon(log.status)}</Box></Tooltip></TableCell>
                      <TableCell><Typography variant="body2">{log.to}</Typography></TableCell>
                      <TableCell><Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>{log.subject}</Typography></TableCell>
                      <TableCell><Chip label={log.emailType} size="small" sx={{ fontSize: '0.65rem' }} /></TableCell>
                      <TableCell><Typography variant="caption">{new Date(log.createdAt).toLocaleString()}</Typography></TableCell>
                      <TableCell align="right">
                        <Tooltip title="View Details"><IconButton size="small" onClick={() => openLog(log)}><Visibility sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                  {logs.length === 0 && (
                    <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}><Typography color="text.secondary">No email logs found</Typography></TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {logsTotalPages > 1 && (
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 1 }}>
                <Button disabled={logsPage <= 1} onClick={() => fetchLogs(logsPage - 1)} size="small">Previous</Button>
                <Typography variant="body2" sx={{ alignSelf: 'center' }}>{logsPage} of {logsTotalPages}</Typography>
                <Button disabled={logsPage >= logsTotalPages} onClick={() => fetchLogs(logsPage + 1)} size="small">Next</Button>
              </Box>
            )}
          </Card>

          <Dialog open={openLogDetail} onClose={() => setOpenLogDetail(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 700 }}>Email Detail</DialogTitle>
            <DialogContent>
              {selectedLog && (
                <Box>
                  <Box sx={{ mb: 2 }}><Chip label={selectedLog.status} size="small" sx={{ fontWeight: 600, bgcolor: selectedLog.status === 'failed' ? 'rgba(244,67,54,0.1)' : 'rgba(76,175,80,0.1)', color: selectedLog.status === 'failed' ? '#F44336' : '#4CAF50' }} /></Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box><Typography variant="caption" color="text.secondary">To:</Typography><Typography variant="body2">{selectedLog.to}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary">From:</Typography><Typography variant="body2">{selectedLog.from}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary">Subject:</Typography><Typography variant="body2">{selectedLog.subject}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary">Type:</Typography><Typography variant="body2">{selectedLog.emailType}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary">Provider:</Typography><Typography variant="body2">{selectedLog.provider}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary">Date:</Typography><Typography variant="body2">{new Date(selectedLog.createdAt).toLocaleString()}</Typography></Box>
                    {selectedLog.invoiceId && (
                      <Box><Typography variant="caption" color="text.secondary">Invoice:</Typography><Typography variant="body2">#{selectedLog.invoiceId?.invoiceNumber}</Typography></Box>
                    )}
                    {selectedLog.errorMessage && (
                      <Box sx={{ p: 2, bgcolor: 'rgba(244,67,54,0.05)', borderRadius: 2 }}><Typography variant="caption" color="error.main">{selectedLog.errorMessage}</Typography></Box>
                    )}
                  </Box>
                </Box>
              )}
            </DialogContent>
            <DialogActions><Button onClick={() => setOpenLogDetail(false)}>Close</Button></DialogActions>
          </Dialog>
        </motion.div>
      )}

      {/* Sender Identity Tab */}
      {activeTab === 2 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>Your Sender Identity</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Customize the sender name that appears before @lia.zeap.lol. One sender name per user.
                  </Typography>

                  {subdomain ? (
                    <Box>
                      <Box sx={{ p: 3, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#F9F9FB', borderRadius: 2, mb: 2, textAlign: 'center' }}>
                        <Typography variant="h4" fontWeight={800} color="primary.main">{subdomain.senderName}</Typography>
                        <Typography variant="body1" color="text.secondary">@lia.zeap.lol</Typography>
                        <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ mt: 1 }}>{subdomain.senderName}@lia.zeap.lol</Typography>
                        <Chip icon={subdomain.isVerified ? <Verified /> : <Pending />}
                          label={subdomain.isVerified ? 'Verified' : 'Pending Verification'}
                          color={subdomain.isVerified ? 'success' : 'warning'} size="small" sx={{ mt: 1 }} />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {!subdomain.isVerified && (
                          <Button variant="contained" onClick={handleVerifySubdomain} disabled={subdomainLoading}
                            startIcon={subdomainLoading ? <CircularProgress size={16} /> : <Verified />}
                            sx={{ textTransform: 'none', flex: 1 }}>Verify Now</Button>
                        )}
                        <Button variant="outlined" onClick={() => { setSubdomainInput(subdomain.senderName); setOpenSubdomainDialog(true); }}
                          startIcon={<Edit />} sx={{ textTransform: 'none' }}>Change</Button>
                        <Button variant="outlined" color="error" onClick={handleDeleteSubdomain} disabled={subdomainLoading}
                          startIcon={<Delete />} sx={{ textTransform: 'none' }}>Remove</Button>
                      </Box>
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Mail sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                      <Typography variant="h6" color="text.secondary">Using default sender</Typography>
                      <Typography variant="h5" fontWeight={700} color="primary.main" sx={{ my: 1 }}>noreply@lia.zeap.lol</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Customize it to something like billing@ or invoices@</Typography>
                      <Button variant="contained" startIcon={<Add />} onClick={() => { setSubdomainInput(''); setOpenSubdomainDialog(true); }}
                        sx={{ textTransform: 'none' }}>Customize Sender Name</Button>
                    </Box>
                  )}

                  {subdomainError && <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{subdomainError}</Alert>}
                  {subdomainSuccess && <Alert severity="success" sx={{ mt: 2, borderRadius: 2 }}>{subdomainSuccess}</Alert>}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>How It Works</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {[
                      { step: 1, title: 'Choose Your Sender Name', desc: 'Pick a unique name like "billing", "invoices", "hello", or your brand name.' },
                      { step: 2, title: 'One Name Per User', desc: 'Each sender name is unique. Once you claim it, no one else can use it.' },
                      { step: 3, title: 'Start Sending', desc: 'Your emails will be sent from yourname@lia.zeap.lol instead of the default noreply.' },
                    ].map((item) => (
                      <Box key={item.step} sx={{ display: 'flex', gap: 2 }}>
                        <Box sx={{ width: 32, height: 32, borderRadius: 2, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'white', fontWeight: 700, fontSize: 14 }}>{item.step}</Box>
                        <Box><Typography variant="body2" fontWeight={600}>{item.title}</Typography><Typography variant="caption" color="text.secondary">{item.desc}</Typography></Box>
                      </Box>
                    ))}
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Box sx={{ p: 2, bgcolor: 'rgba(200, 75, 43,0.05)', borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary">Available examples:</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                      {['billing', 'invoices', 'hello', 'accounts', 'finance', 'support', 'admin'].map((name) => (
                        <Chip key={name} label={name + '@lia.zeap.lol'} size="small" variant="outlined"
                          onClick={() => { setSubdomainInput(name); setOpenSubdomainDialog(true); }}
                          sx={{ cursor: 'pointer', '&:hover': { borderColor: 'primary.main' } }} />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Dialog open={openSubdomainDialog} onClose={() => setOpenSubdomainDialog(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 700 }}>Customize Sender Name</DialogTitle>
            <DialogContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Choose what appears before @lia.zeap.lol. This cannot be used by anyone else once claimed.
              </Typography>
              <TextField fullWidth label="Sender Name" value={subdomainInput} onChange={(e) => setSubdomainInput(e.target.value)}
                placeholder="billing" helperText="Use letters, numbers, and hyphens only"
                InputProps={{ endAdornment: <InputAdornment position="end">@lia.zeap.lol</InputAdornment> }} />
              {subdomainInput && (
                <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(200, 75, 43,0.05)', borderRadius: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Your email will be:</Typography>
                  <Typography variant="h6" fontWeight={700} color="primary.main">{subdomainInput}@lia.zeap.lol</Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button onClick={() => setOpenSubdomainDialog(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
              <Button variant="contained" onClick={handleRegisterSubdomain} disabled={subdomainLoading || !subdomainInput}
                startIcon={subdomainLoading ? <CircularProgress size={16} /> : <SaveOutlined />} sx={{ textTransform: 'none' }}>
                {subdomain ? 'Update Sender Name' : 'Claim This Name'}
              </Button>
            </DialogActions>
          </Dialog>
        </motion.div>
      )}
    </Box>
  );
};

export default EmailPage;
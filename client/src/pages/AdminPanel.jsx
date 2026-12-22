import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Grid, Card, CardContent, Tabs, Tab,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress, IconButton, Tooltip,
  useTheme, LinearProgress, Avatar, Divider, MenuItem,
  InputAdornment, Badge,
} from '@mui/material';
import {
  Dashboard, People, Feedback, HealthAndSafety, Block, CheckCircle,
  Warning, Email, Visibility, Refresh, Search,
  PersonOff, HowToReg, Campaign, TrendingUp,
  ReceiptLong, AttachMoney, CloudDone, CloudOff,
  Memory, Speed, Timer, Reply, AdminPanelSettings,
  Logout, Security, Storage, Dns, Language,
  ArrowBack,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useThemeContext } from '../contexts/ThemeContext';
import { TOKENS, MONO } from '../theme/liaTheme';
import { soundFX } from '../utils/soundEffects';
import SoundToggle from '../components/common/SoundToggle';
import useSEO from '../hooks/useSEO';
import { DarkModeOutlined, LightModeOutlined } from '@mui/icons-material';

const SiteAdminPanel = () => {
  useSEO({
    title: 'Admin Console — LIA Cloud Invoicing',
    description: 'Restricted administrative console for LIA Cloud Invoicing.',
    path: '/zeozeap-admin',
    noIndex: true,
  });
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const { toggleTheme } = useThemeContext();
  const [activeTab, setActiveTab] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [maintenanceLoading, setMaintenanceLoading] = useState(false);
    const [openMaintenanceDialog, setOpenMaintenanceDialog] = useState(false);
    const [maintenanceMessage, setMaintenanceMessage] = useState('');


  useEffect(() => {
    fetchMaintenanceStatus();
}, []);

const fetchMaintenanceStatus = async () => {
    try {
        const { data } = await api.get('/site-admin/maintenance');
        setMaintenanceMode(data.maintenanceMode);
    } catch (err) {}
};

const handleToggleMaintenance = async () => {
    setMaintenanceLoading(true);
    try {
        await api.post('/site-admin/maintenance', { 
            enabled: !maintenanceMode,
            message: maintenanceMessage || 'Site is under scheduled maintenance.'
        });
        setMaintenanceMode(!maintenanceMode);
        setOpenMaintenanceDialog(false);
    } catch (err) {}
    finally { setMaintenanceLoading(false); }
};  

  useEffect(() => {
    checkSiteAdminAuth();
  }, []);

  const checkSiteAdminAuth = async () => {
    try {
      await api.get('/site-admin/dashboard');
      setIsAuthenticated(true);
    } catch (err) {
      setIsAuthenticated(false);
      navigate('/zeozeap-admin/login');
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/site-admin/logout');
      setIsAuthenticated(false);
      navigate('/zeozeap-admin/login');
    } catch (err) {
      navigate('/zeozeap-admin/login');
    }
  };

  if (checkingAuth) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: 'background.default' }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ color: '#C84B2B', mb: 3 }} />
          <Typography variant="h6" color="text.secondary">Verifying Site Admin Access...</Typography>
        </Box>
      </Box>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <Box className="pattern-grain" sx={{ bgcolor: t.bg, color: t.textPrimary, minHeight: '100vh' }}>
      {/* Top Bar */}
      <Box sx={{ bgcolor: t.card, borderBottom: `1px solid ${t.hairline}`, py: 1.5, px: { xs: 2, md: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 1400, mx: 'auto' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              component="img"
              src="/logo.png"
              alt="LIA"
              onClick={() => { soundFX.playClick(); navigate('/'); }}
              sx={{ height: 40, width: 'auto', objectFit: 'contain', cursor: 'pointer' }}
            />
            <Box>
              <Typography sx={{ color: t.textPrimary, fontWeight: 500, fontSize: '0.95rem' }}>Admin Console</Typography>
              <Typography sx={{ fontFamily: MONO, color: t.accent, fontSize: '0.6875rem' }}>Control plane</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Button
              size="small"
              variant={maintenanceMode ? 'contained' : 'outlined'}
              onClick={() => { soundFX.playClick(); setOpenMaintenanceDialog(true); }}
              sx={{ fontFamily: MONO, fontSize: '0.72rem' }}
            >
              {maintenanceMode ? 'Maintenance: ON' : 'Maintenance: OFF'}
            </Button>
            <SoundToggle />
            <IconButton
              size="small"
              onClick={() => { soundFX.playToggle(!isDark); toggleTheme(); }}
              aria-label="Toggle theme"
              sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
            >
              {isDark ? <LightModeOutlined sx={{ fontSize: 17 }} /> : <DarkModeOutlined sx={{ fontSize: 17 }} />}
            </IconButton>
            <Tooltip title="Back to site">
              <IconButton
                onClick={() => { soundFX.playClick(); navigate('/'); }}
                size="small"
                sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
              >
                <ArrowBack sx={{ fontSize: 17 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Sign out">
              <IconButton
                onClick={handleLogout}
                size="small"
                sx={{ color: t.negative, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
              >
                <Logout sx={{ fontSize: 17 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box sx={{ maxWidth: 1400, mx: 'auto', p: { xs: 2, md: 4 } }}>
        <Typography variant="h3" sx={{ fontWeight: 500, color: t.textPrimary, mb: 0.5 }}>Site administration</Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 3 }}>System control, user directory, and diagnostics</Typography>

        <Tabs
          value={activeTab}
          onChange={(e, v) => { soundFX.playClick(); setActiveTab(v); }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mb: 4,
            borderBottom: `1px solid ${t.hairline}`,
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 500, color: t.textSecondary, '&.Mui-selected': { color: t.accent } },
            '& .MuiTabs-indicator': { bgcolor: t.accent },
          }}
        >
          <Tab icon={<Dashboard />} iconPosition="start" label="Overview" />
          <Tab icon={<People />} iconPosition="start" label="Users" />
          <Tab icon={<ReceiptLong />} iconPosition="start" label="Invoices" />
          <Tab icon={<Email />} iconPosition="start" label="Emails" />
          <Tab icon={<Feedback />} iconPosition="start" label="Feedback" />
          <Tab icon={<HealthAndSafety />} iconPosition="start" label="System" />
        </Tabs>

        {activeTab === 0 && <SiteDashboard isDark={isDark} />}
        {activeTab === 1 && <SiteUsers isDark={isDark} />}
        {activeTab === 2 && <SiteInvoices isDark={isDark} />}
        {activeTab === 3 && <SiteEmails isDark={isDark} />}
        {activeTab === 4 && <SiteFeedback isDark={isDark} />}
        {activeTab === 5 && <SiteHealth isDark={isDark} />}
      </Box>
    </Box>
  );
};

// ==========================================
// SITE DASHBOARD (Overview)
// ==========================================
const SiteDashboard = ({ isDark }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/site-admin/dashboard');
      setData(res);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <Box sx={{ py: 6 }}><LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /></Box>;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount || 0);

  const kpis = [
    { label: 'Total Users', value: data?.stats?.users?.total || 0, sub: data?.stats?.users?.active24h + ' active', color: '#2196F3', icon: <People /> },
    { label: 'New Users (7d)', value: data?.stats?.users?.new7d || 0, sub: 'This week', color: '#00BCD4', icon: <TrendingUp /> },
    { label: 'Total Revenue', value: formatCurrency(data?.stats?.revenue?.total), sub: 'All time', color: '#4CAF50', icon: <AttachMoney /> },
    { label: 'Total Invoices', value: data?.stats?.invoices?.total || 0, sub: data?.stats?.invoices?.new7d + ' this week', color: '#FF9800', icon: <ReceiptLong /> },
    { label: 'Emails (24h)', value: data?.stats?.emails?.sent24h || 0, sub: data?.stats?.emails?.openRate + '% opened', color: '#9C27B0', icon: <Email /> },
    { label: 'Open Feedback', value: data?.stats?.feedback?.open || 0, sub: data?.stats?.feedback?.total + ' total', color: '#C84B2B', icon: <Feedback /> },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpis.map((kpi, i) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={i}>
            <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <CardContent sx={{ textAlign: 'center', py: 2.5 }}>
                <Box sx={{ color: kpi.color, mb: 1 }}>{kpi.icon}</Box>
                <Typography variant="h5" fontWeight={800} sx={{ color: 'text.primary' }}>{kpi.value}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{kpi.label}</Typography>
                <Typography variant="caption" sx={{ display: 'block', color: kpi.color, fontWeight: 500, mt: 0.5 }}>{kpi.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ color: 'text.primary', mb: 2 }}>Recent Users</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                      <TableCell>Company</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(data?.recentUsers || []).slice(0, 8).map((u, i) => (
                      <TableRow key={i} sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem', bgcolor: '#C84B2B' }}>{u.companyName?.charAt(0)}</Avatar>
                            <Typography variant="caption">{u.companyName}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell><Typography variant="caption">{u.email}</Typography></TableCell>
                        <TableCell><Chip label={u.isActive ? 'Active' : 'Suspended'} size="small" color={u.isActive ? 'success' : 'error'} sx={{ fontSize: '0.65rem' }} /></TableCell>
                        <TableCell><Typography variant="caption">{new Date(u.createdAt).toLocaleDateString()}</Typography></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ color: 'text.primary', mb: 2 }}>Invoice Status</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Count</TableCell>
                      <TableCell align="right">Value</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(data?.invoiceBreakdown || []).map((item, i) => (
                      <TableRow key={i} sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                        <TableCell><Chip label={item._id} size="small" sx={{ fontWeight: 600, fontSize: '0.65rem' }}
                          color={item._id === 'Paid' ? 'success' : item._id === 'Overdue' ? 'error' : 'default'} /></TableCell>
                        <TableCell align="right"><Typography variant="body2" fontWeight={600}>{item.count}</Typography></TableCell>
                        <TableCell align="right"><Typography variant="body2">{formatCurrency(item.value)}</Typography></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </motion.div>
  );
};

// ==========================================
// SITE USERS
// ==========================================
const SiteUsers = ({ isDark }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openSuspend, setOpenSuspend] = useState(false);
  const [openWarn, setOpenWarn] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [warnMessage, setWarnMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [userStats, setUserStats] = useState(null);
  const [userActivity, setUserActivity] = useState([]);
  const [userEmails, setUserEmails] = useState([]);

  useEffect(() => { fetchUsers(); }, [page, search, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 30, search };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/site-admin/users', { params });
      setUsers(data.users || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchUserDetail = async (id) => {
    try {
      const { data } = await api.get('/site-admin/users/' + id);
      setSelectedUser(data.user);
      setUserStats(data.stats);
      setUserActivity(data.recentActivity || []);
      setUserEmails(data.recentEmails || []);
      setOpenDetail(true);
    } catch (err) { console.error(err); }
  };

  const handleSuspend = async () => {
    setActionLoading(true);
    try {
      await api.post('/site-admin/users/' + selectedUser._id + '/suspend', { reason: suspendReason });
      setOpenSuspend(false);
      setSuspendReason('');
      fetchUsers();
    } catch (err) { console.error(err); }
    finally { setActionLoading(false); }
  };

  const handleActivate = async (id) => {
    try { await api.post('/site-admin/users/' + id + '/activate'); fetchUsers(); }
    catch (err) { console.error(err); }
  };

  const handleWarn = async () => {
    setActionLoading(true);
    try {
      await api.post('/site-admin/users/' + selectedUser._id + '/warn', { message: warnMessage });
      setOpenWarn(false);
      setWarnMessage('');
    } catch (err) { console.error(err); }
    finally { setActionLoading(false); }
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount || 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField size="small" placeholder="Search users..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: 'text.secondary' }} /></InputAdornment> }}
            sx={{ minWidth: 280, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '&:hover fieldset': { borderColor: '#C84B2B' }, '& input': { color: 'text.primary' } }, '& .MuiInputLabel-root': { color: 'text.secondary' } }} />
          <TextField select size="small" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            sx={{ minWidth: 150, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& input': { color: 'text.primary' } } }}>
            <MenuItem value="">All Users</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="suspended">Suspended</MenuItem>
          </TextField>
          <Chip label={total + ' users'} size="small" sx={{ bgcolor: 'rgba(244,67,54,0.1)', color: '#C84B2B', border: '1px solid rgba(244,67,54,0.2)' }} />
          <Button size="small" startIcon={<Refresh />} onClick={fetchUsers} sx={{ color: 'text.secondary', textTransform: 'none', ml: 'auto' }}>Refresh</Button>
        </CardContent>
      </Card>

      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        {loading ? <LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /> : null}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider', fontWeight: 600 } }}>
                <TableCell>User</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>2FA</TableCell>
                <TableCell>Invoices</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u._id} hover sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem', bgcolor: '#C84B2B' }}>{u.companyName?.charAt(0)}</Avatar>
                      <Typography variant="body2" fontWeight={600}>{u.companyName}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell><Typography variant="caption">{u.email}</Typography></TableCell>
                  <TableCell><Chip label={u.isActive ? 'Active' : 'Suspended'} size="small" color={u.isActive ? 'success' : 'error'} sx={{ fontSize: '0.65rem' }} /></TableCell>
                  <TableCell>{u.is2FAEnabled ? <CheckCircle sx={{ fontSize: 14, color: '#4CAF50' }} /> : <Block sx={{ fontSize: 14, color: '#C84B2B' }} />}</TableCell>
                  <TableCell><Typography variant="caption">-</Typography></TableCell>
                  <TableCell><Typography variant="caption">{new Date(u.createdAt).toLocaleDateString()}</Typography></TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                      <Tooltip title="View Details"><IconButton size="small" onClick={() => fetchUserDetail(u._id)} sx={{ color: 'text.secondary' }}><Visibility sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                      {u.isActive ? (
                        <Tooltip title="Suspend"><IconButton size="small" onClick={() => { setSelectedUser(u); setOpenSuspend(true); }} sx={{ color: '#C84B2B' }}><PersonOff sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                      ) : (
                        <Tooltip title="Activate"><IconButton size="small" onClick={() => handleActivate(u._id)} sx={{ color: '#4CAF50' }}><HowToReg sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                      )}
                      <Tooltip title="Warn"><IconButton size="small" onClick={() => { setSelectedUser(u); setOpenWarn(true); }} sx={{ color: '#FF9800' }}><Campaign sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {totalPages > 1 && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 1 }}>
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)} size="small" sx={{ color: 'text.secondary' }}>Previous</Button>
            <Typography variant="body2" sx={{ color: 'text.secondary', alignSelf: 'center' }}>{page} of {totalPages}</Typography>
            <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)} size="small" sx={{ color: 'text.secondary' }}>Next</Button>
          </Box>
        )}
      </Card>

      {/* Detail Dialog */}
      <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid #333', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: 'text.primary', fontWeight: 700, borderBottom: '1px solid', borderColor: 'divider' }}>
          User Details
          {selectedUser && <Chip label={selectedUser.isActive ? 'Active' : 'Suspended'} size="small" color={selectedUser.isActive ? 'success' : 'error'} sx={{ ml: 2 }} />}
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedUser && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ textAlign: 'center', p: 2 }}>
                  <Avatar sx={{ width: 72, height: 72, bgcolor: '#C84B2B', fontSize: '2rem', mx: 'auto', mb: 2 }}>{selectedUser.companyName?.charAt(0)}</Avatar>
                  <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>{selectedUser.companyName}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>{selectedUser.email}</Typography>
                </Box>
                <Divider sx={{ my: 2, borderColor: '#222' }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {[
                    { label: 'Role', value: selectedUser.role },
                    { label: 'Auth Provider', value: selectedUser.authProvider },
                    { label: '2FA', value: selectedUser.is2FAEnabled ? 'Enabled' : 'Disabled' },
                    { label: 'Joined', value: new Date(selectedUser.createdAt).toLocaleDateString() },
                    { label: 'Last Login', value: selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never' },
                  ].map((item, i) => (
                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{item.label}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 600 }}>{item.value}</Typography>
                    </Box>
                  ))}
                </Box>
              </Grid>
              <Grid item xs={12} md={8}>
                {userStats && (
                  <>
                    <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'text.primary', mb: 2 }}>Statistics</Typography>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={4}><Box sx={{ p: 2, bgcolor: '#1A1A1A', borderRadius: 2, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}><Typography variant="h5" fontWeight={700} sx={{ color: '#2196F3' }}>{userStats.invoices}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Invoices</Typography></Box></Grid>
                      <Grid item xs={4}><Box sx={{ p: 2, bgcolor: '#1A1A1A', borderRadius: 2, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}><Typography variant="h5" fontWeight={700} sx={{ color: '#4CAF50' }}>{userStats.clients}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Clients</Typography></Box></Grid>
                      <Grid item xs={4}><Box sx={{ p: 2, bgcolor: '#1A1A1A', borderRadius: 2, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}><Typography variant="h5" fontWeight={700} sx={{ color: '#FF9800' }}>{formatCurrency(userStats.revenue)}</Typography><Typography variant="caption" sx={{ color: 'text.secondary' }}>Revenue</Typography></Box></Grid>
                    </Grid>
                  </>
                )}
                <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'text.primary', mb: 1 }}>Recent Activity</Typography>
                <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                  {userActivity.slice(0, 10).map((a, i) => (
                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" sx={{ color: 'text.primary' }}>{a.description}</Typography>
                      <Typography variant="caption" sx={{ color: '#555' }}>{new Date(a.createdAt).toLocaleTimeString()}</Typography>
                    </Box>
                  ))}
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #222', p: 2 }}><Button onClick={() => setOpenDetail(false)} sx={{ color: 'text.secondary' }}>Close</Button></DialogActions>
      </Dialog>

      {/* Suspend Dialog */}
      <Dialog open={openSuspend} onClose={() => setOpenSuspend(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid #333', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: '#C84B2B', fontWeight: 700 }}>Suspend User</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2, bgcolor: '#1A1A1A', color: '#C84B2B', '& .MuiAlert-icon': { color: '#C84B2B' } }}>This will immediately block the user from accessing their account.</Alert>
          <Typography sx={{ color: 'text.primary', mb: 2 }}>User: <strong>{selectedUser?.companyName}</strong> ({selectedUser?.email})</Typography>
          <TextField fullWidth label="Reason" value={suspendReason} onChange={(e) => setSuspendReason(e.target.value)} multiline rows={2}
            sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& input, & textarea': { color: 'text.primary' } }, '& .MuiInputLabel-root': { color: 'text.secondary' } }} />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, borderTop: '1px solid #222' }}>
          <Button onClick={() => setOpenSuspend(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSuspend} disabled={actionLoading} sx={{ bgcolor: '#C84B2B', '&:hover': { bgcolor: '#C62828' } }}>Suspend User</Button>
        </DialogActions>
      </Dialog>

      {/* Warn Dialog */}
      <Dialog open={openWarn} onClose={() => setOpenWarn(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid #333', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: '#FF9800', fontWeight: 700 }}>Send Warning</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'text.primary', mb: 2 }}>User: <strong>{selectedUser?.companyName}</strong> ({selectedUser?.email})</Typography>
          <TextField fullWidth label="Warning Message" value={warnMessage} onChange={(e) => setWarnMessage(e.target.value)} multiline rows={3}
            sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& input, & textarea': { color: 'text.primary' } }, '& .MuiInputLabel-root': { color: 'text.secondary' } }} />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, borderTop: '1px solid #222' }}>
          <Button onClick={() => setOpenWarn(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleWarn} disabled={actionLoading} sx={{ bgcolor: '#FF9800', '&:hover': { bgcolor: '#E65100' } }}>Send Warning</Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};

// ==========================================
// SITE INVOICES
// ==========================================
const SiteInvoices = ({ isDark }) => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { fetchInvoices(); }, [page, statusFilter]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 30 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/dashboard');
      setInvoices(data.recentInvoices || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount || 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField select size="small" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            sx={{ minWidth: 150, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& input': { color: 'text.primary' } } }}>
            <MenuItem value="">All Status</MenuItem>
            <MenuItem value="Draft">Draft</MenuItem>
            <MenuItem value="Sent">Sent</MenuItem>
            <MenuItem value="Paid">Paid</MenuItem>
            <MenuItem value="Overdue">Overdue</MenuItem>
          </TextField>
          <Button size="small" startIcon={<Refresh />} onClick={fetchInvoices} sx={{ color: 'text.secondary', textTransform: 'none', ml: 'auto' }}>Refresh</Button>
        </CardContent>
      </Card>

      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        {loading ? <LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /> : null}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell>Invoice #</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Client</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv._id} hover sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                  <TableCell><Typography variant="body2" fontWeight={600}>{inv.invoiceNumber}</Typography></TableCell>
                  <TableCell><Typography variant="caption">{inv.user?.companyName || 'N/A'}</Typography></TableCell>
                  <TableCell><Typography variant="caption">{inv.client?.name || 'N/A'}</Typography></TableCell>
                  <TableCell><Typography variant="body2" fontWeight={600}>{formatCurrency(inv.grandTotal)}</Typography></TableCell>
                  <TableCell><Chip label={inv.status} size="small" sx={{ fontSize: '0.65rem' }}
                    color={inv.status === 'Paid' ? 'success' : inv.status === 'Overdue' ? 'error' : inv.status === 'Sent' ? 'info' : 'default'} /></TableCell>
                  <TableCell><Typography variant="caption">{new Date(inv.createdAt).toLocaleDateString()}</Typography></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </motion.div>
  );
};

// ==========================================
// SITE EMAILS
// ==========================================
const SiteEmails = ({ isDark }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchEmails(); }, []);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/email/logs', { params: { limit: 50 } });
      setEmails(data.logs || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button size="small" startIcon={<Refresh />} onClick={fetchEmails} sx={{ color: 'text.secondary', textTransform: 'none' }}>Refresh</Button>
        </CardContent>
      </Card>
      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        {loading ? <LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /> : null}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell>To</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Opened</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {emails.map((e) => (
                <TableRow key={e._id} hover sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                  <TableCell><Typography variant="caption">{e.to}</Typography></TableCell>
                  <TableCell><Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.subject}</Typography></TableCell>
                  <TableCell><Chip label={e.emailType} size="small" sx={{ fontSize: '0.6rem' }} /></TableCell>
                  <TableCell><Chip label={e.status} size="small" color={e.status === 'opened' ? 'success' : e.status === 'failed' ? 'error' : 'info'} sx={{ fontSize: '0.65rem' }} /></TableCell>
                  <TableCell>{e.openedAt ? <CheckCircle sx={{ fontSize: 14, color: '#4CAF50' }} /> : <Block sx={{ fontSize: 14, color: '#C84B2B' }} />}</TableCell>
                  <TableCell><Typography variant="caption">{new Date(e.createdAt).toLocaleDateString()}</Typography></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </motion.div>
  );
};

// ==========================================
// SITE FEEDBACK
// ==========================================
const SiteFeedback = ({ isDark }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [openRespond, setOpenRespond] = useState(false);
  const [response, setResponse] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { fetchFeedback(); }, [page, statusFilter]);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 30 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/site-admin/feedback', { params });
      setFeedbacks(data.feedbacks || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleRespond = async () => {
    if (!response) return;
    setActionLoading(true);
    try {
      await api.post('/site-admin/feedback/' + selectedFeedback._id + '/respond', { response });
      setOpenRespond(false);
      setResponse('');
      fetchFeedback();
    } catch (err) { console.error(err); }
    finally { setActionLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField select size="small" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            sx={{ minWidth: 150, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& input': { color: 'text.primary' } } }}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="Open">Open</MenuItem>
            <MenuItem value="Resolved">Resolved</MenuItem>
            <MenuItem value="Closed">Closed</MenuItem>
          </TextField>
          <Button size="small" startIcon={<Refresh />} onClick={fetchFeedback} sx={{ color: 'text.secondary', textTransform: 'none', ml: 'auto' }}>Refresh</Button>
        </CardContent>
      </Card>

      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        {loading ? <LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /> : null}
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { color: 'text.secondary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell>User</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {feedbacks.map((fb) => (
                <TableRow key={fb._id} hover sx={{ '& td': { color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' } }}>
                  <TableCell><Typography variant="caption">{fb.user?.companyName || 'N/A'}</Typography></TableCell>
                  <TableCell><Chip label={fb.type} size="small" sx={{ fontSize: '0.6rem' }} /></TableCell>
                  <TableCell><Typography variant="body2">{fb.title}</Typography></TableCell>
                  <TableCell><Chip label={fb.priority} size="small" color={fb.priority === 'Critical' ? 'error' : fb.priority === 'High' ? 'warning' : 'default'} sx={{ fontSize: '0.6rem' }} /></TableCell>
                  <TableCell><Chip label={fb.status} size="small" color={fb.status === 'Resolved' ? 'success' : fb.status === 'Open' ? 'info' : 'default'} sx={{ fontSize: '0.65rem' }} /></TableCell>
                  <TableCell align="right">
                    <Tooltip title="Respond"><IconButton size="small" onClick={() => { setSelectedFeedback(fb); setOpenRespond(true); }} sx={{ color: '#C84B2B' }}><Reply sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Respond Dialog */}
      <Dialog open={openRespond} onClose={() => setOpenRespond(false)} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid #333', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: 'text.primary', fontWeight: 700, borderBottom: '1px solid', borderColor: 'divider' }}>Respond to Feedback</DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {selectedFeedback && (
            <Box>
              <Box sx={{ p: 2, bgcolor: '#1A1A1A', borderRadius: 2, mb: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ color: 'text.primary', fontWeight: 600 }}>{selectedFeedback.title}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>From: {selectedFeedback.user?.companyName} ({selectedFeedback.user?.email})</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Type: {selectedFeedback.type} | Priority: {selectedFeedback.priority}</Typography>
                <Divider sx={{ my: 1, borderColor: '#222' }} />
                <Typography variant="body2" sx={{ color: '#CCC', whiteSpace: 'pre-wrap', mt: 1 }}>{selectedFeedback.description}</Typography>
              </Box>
              <TextField fullWidth label="Your Response" value={response} onChange={(e) => setResponse(e.target.value)} multiline rows={4}
                sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#333' }, '& textarea': { color: 'text.primary' } }, '& .MuiInputLabel-root': { color: 'text.secondary' } }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, borderTop: '1px solid #222' }}>
          <Button onClick={() => setOpenRespond(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleRespond} disabled={actionLoading || !response}
            sx={{ bgcolor: '#C84B2B', '&:hover': { bgcolor: '#C62828' } }}>Send Response</Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};

// ==========================================
// SITE HEALTH
// ==========================================
const SiteHealth = ({ isDark }) => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchHealth(); }, []);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/site-admin/health');
      setHealth(data.health);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <Box sx={{ py: 6 }}><LinearProgress sx={{ bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#C84B2B' } }} /></Box>;

  const services = [
    { name: 'Resend (Email)', status: health?.services?.resend, icon: <Email /> },
    { name: 'Cloudinary (Storage)', status: health?.services?.cloudinary, icon: <CloudDone /> },
    { name: 'Google OAuth', status: health?.services?.googleOAuth, icon: <Security /> },
    { name: 'reCAPTCHA', status: health?.services?.recaptcha, icon: <CheckCircle /> },
  ];

  const serverStats = [
    { label: 'Uptime', value: Math.floor(health?.server?.uptime || 0) + 's', icon: <Timer /> },
    { label: 'Memory Used', value: Math.round((health?.server?.memory?.heapUsed || 0) / 1024 / 1024) + ' MB', icon: <Memory /> },
    { label: 'Node.js', value: health?.server?.nodeVersion, icon: <Speed /> },
    { label: 'Environment', value: health?.server?.environment, icon: <Storage /> },
  ];

  const dbStats = [
    { label: 'Database', value: health?.database?.status, icon: <Dns /> },
    { label: 'Total Users', value: health?.stats?.totalUsers, icon: <People /> },
    { label: 'Total Invoices', value: health?.stats?.totalInvoices, icon: <ReceiptLong /> },
    { label: 'Total Emails', value: health?.stats?.totalEmails, icon: <Email /> },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Button startIcon={<Refresh />} onClick={fetchHealth} sx={{ color: 'text.secondary', textTransform: 'none', borderColor: '#333' }} variant="outlined" size="small">Refresh</Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ color: 'text.primary', mb: 3 }}>Service Status</Typography>
              <Grid container spacing={2}>
                {services.map((svc, i) => (
                  <Grid item xs={6} sm={3} key={i}>
                    <Box sx={{ p: 2, bgcolor: svc.status ? 'rgba(76,175,80,0.04)' : 'rgba(244,67,54,0.04)', borderRadius: 2, textAlign: 'center', border: '1px solid', borderColor: svc.status ? 'rgba(76,175,80,0.15)' : 'rgba(244,67,54,0.15)' }}>
                      <Box sx={{ color: svc.status ? '#4CAF50' : '#C84B2B', mb: 1 }}>{svc.icon}</Box>
                      <Typography variant="body2" fontWeight={600} sx={{ color: 'text.primary' }}>{svc.name}</Typography>
                      <Chip label={svc.status ? 'Online' : 'Offline'} size="small" color={svc.status ? 'success' : 'error'} sx={{ mt: 1, fontSize: '0.65rem' }} />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ color: 'text.primary', mb: 3 }}>Server Info</Typography>
              <Grid container spacing={2}>
                {serverStats.map((stat, i) => (
                  <Grid item xs={6} key={i}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5 }}>
                      <Box sx={{ color: '#C84B2B' }}>{stat.icon}</Box>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{stat.label}</Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ color: 'text.primary' }}>{stat.value}</Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ color: 'text.primary', mb: 3 }}>Database & Stats</Typography>
              <Grid container spacing={2}>
                {dbStats.map((stat, i) => (
                  <Grid item xs={6} key={i}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5 }}>
                      <Box sx={{ color: stat.value === 'Connected' ? '#4CAF50' : '#C84B2B' }}>{stat.icon}</Box>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{stat.label}</Typography>
                        <Typography variant="body2" fontWeight={600} sx={{ color: 'text.primary' }}>{stat.value}</Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </motion.div>
  );

  {/* Maintenance Mode Card */}
<Grid item xs={12}>
    <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{
                        width: 48, height: 48, borderRadius: 3,
                        bgcolor: maintenanceMode ? 'rgba(255,152,0,0.1)' : 'rgba(76,175,80,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Construction sx={{ color: maintenanceMode ? '#FF9800' : '#4CAF50', fontSize: 28 }} />
                    </Box>
                    <Box>
                        <Typography variant="h6" fontWeight={700} sx={{ color: 'text.primary' }}>
                            Maintenance Mode
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {maintenanceMode 
                                ? 'Site is currently in maintenance mode. Users see a maintenance page.' 
                                : 'Site is live and accessible to all users.'}
                        </Typography>
                        {maintenanceMode && (
                            <Chip label="Active" size="small" sx={{ mt: 1, bgcolor: 'rgba(255,152,0,0.15)', color: '#FF9800', fontWeight: 600 }} />
                        )}
                    </Box>
                </Box>
                <Button
                    variant="contained"
                    onClick={() => setOpenMaintenanceDialog(true)}
                    sx={{
                        bgcolor: maintenanceMode ? '#4CAF50' : '#FF9800',
                        textTransform: 'none',
                        fontWeight: 700,
                        px: 3,
                        '&:hover': { bgcolor: maintenanceMode ? '#388E3C' : '#F57C00' },
                    }}
                >
                    {maintenanceMode ? 'Disable Maintenance' : 'Enable Maintenance'}
                </Button>
            </Box>
        </CardContent>
    </Card>
</Grid>

{/* Maintenance Confirmation Dialog */}
<Dialog open={openMaintenanceDialog} onClose={() => setOpenMaintenanceDialog(false)} maxWidth="sm" fullWidth
    PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid #333', borderRadius: 3 } }}>
    <DialogTitle sx={{ color: 'text.primary', fontWeight: 700, borderBottom: '1px solid', borderColor: 'divider' }}>
        {maintenanceMode ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'}
    </DialogTitle>
    <DialogContent sx={{ mt: 2 }}>
        <Alert severity={maintenanceMode ? 'success' : 'warning'} 
            sx={{ mb: 3, bgcolor: '#1A1A1A', color: maintenanceMode ? '#4CAF50' : '#FF9800' }}>
            {maintenanceMode 
                ? 'This will make the site accessible to all users again.'
                : 'This will hide the site from all users and show a maintenance page. Only site admins can still access the admin panel.'}
        </Alert>
        {!maintenanceMode && (
            <TextField
                fullWidth
                label="Maintenance Message (Optional)"
                value={maintenanceMessage}
                onChange={(e) => setMaintenanceMessage(e.target.value)}
                multiline
                rows={2}
                placeholder="We are performing scheduled maintenance. The site will be back shortly."
                sx={{
                    '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: '#333' },
                        '& textarea': { color: 'text.primary' },
                    },
                    '& .MuiInputLabel-root': { color: 'text.secondary' },
                }}
            />
        )}
    </DialogContent>
    <DialogActions sx={{ p: 2, gap: 1, borderTop: '1px solid #222' }}>
        <Button onClick={() => setOpenMaintenanceDialog(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
        <Button
            variant="contained"
            onClick={handleToggleMaintenance}
            disabled={maintenanceLoading}
            sx={{
                bgcolor: maintenanceMode ? '#4CAF50' : '#FF9800',
                textTransform: 'none',
                fontWeight: 700,
                '&:hover': { bgcolor: maintenanceMode ? '#388E3C' : '#F57C00' },
            }}
        >
            {maintenanceLoading ? <CircularProgress size={18} /> : 
                maintenanceMode ? 'Yes, Disable Maintenance' : 'Yes, Enable Maintenance'}
        </Button>
    </DialogActions>
</Dialog>



};

export default SiteAdminPanel;
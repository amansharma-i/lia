import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box, AppBar, Toolbar, IconButton, Typography, Drawer, List,
  ListItemButton, ListItemIcon, ListItemText, Avatar,
  Menu, MenuItem, Divider, Tooltip, useMediaQuery, useTheme,
  Button, InputBase,
} from '@mui/material';
import {
  DashboardOutlined, ReceiptLongOutlined, PeopleAltOutlined,
  Inventory2Outlined, SettingsOutlined, Add,
  Search, KeyboardArrowDown, Logout, DarkModeOutlined, LightModeOutlined,
  Menu as MenuIcon, PersonOutlined, BusinessOutlined,
  HistoryOutlined, NotificationsOutlined, MailOutlined, FeedbackOutlined,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import NotificationBell from './notifications/NotificationBell';
import SoundToggle from './common/SoundToggle';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';

const DRAWER_WIDTH = 264;

const NAV_GROUPS = [
  {
    code: '01',
    label: 'Workspace',
    items: [
      { text: 'Dashboard', icon: DashboardOutlined, path: '/dashboard' },
      { text: 'Invoices', icon: ReceiptLongOutlined, path: '/invoices' },
      { text: 'Clients', icon: PeopleAltOutlined, path: '/clients' },
      { text: 'Products', icon: Inventory2Outlined, path: '/products' },
    ],
  },
  {
    code: '02',
    label: 'Operations',
    items: [
      { text: 'Notifications', icon: NotificationsOutlined, path: '/notifications' },
      { text: 'Activity', icon: HistoryOutlined, path: '/activity' },
      { text: 'Email', icon: MailOutlined, path: '/email' },
    ],
  },
  {
    code: '03',
    label: 'System',
    items: [
      { text: 'Settings', icon: SettingsOutlined, path: '/settings' },
      { text: 'Feedback', icon: FeedbackOutlined, path: '/feedback' },
    ],
  },
];

const MainLayout = ({ children }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { toggleTheme, isDark } = useThemeContext();
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    soundFX.playClick();
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    soundFX.playClick();
    handleMenuClose();
    await logout();
    navigate('/login');
  };

  const drawer = (
    <Box
      className={isDark ? 'pattern-dots-dark pattern-grain' : 'pattern-dots-light pattern-grain'}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: t.deepest,
      }}
    >
      {/* Top Brand Header */}
      <Box
        sx={{
          height: 68,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${t.hairline}`,
        }}
      >
        <Box
          onClick={() => {
            soundFX.playClick();
            navigate('/dashboard');
            if (isMobile) setMobileOpen(false);
          }}
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
        >
          <Box
            component="img"
            src="/logo.png"
            alt="LIA"
            sx={{ height: 46, width: 'auto', objectFit: 'contain', flexShrink: 0 }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </Box>
        <Box
          sx={{
            px: 1,
            py: 0.25,
            borderRadius: '6px',
            border: `1px solid ${t.hairline}`,
            bgcolor: t.card,
          }}
        >
          <Typography sx={{ fontFamily: MONO, fontSize: '0.65rem', color: t.textMuted }}>
            v2.0
          </Typography>
        </Box>
      </Box>

      {/* Quick Issue Action */}
      <Box sx={{ px: 2, pt: 2, pb: 1 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<Add sx={{ fontSize: 16 }} />}
          onClick={() => {
            soundFX.playClick();
            navigate('/invoices/new');
            if (isMobile) setMobileOpen(false);
          }}
          sx={{
            justifyContent: 'flex-start',
            px: 1.75,
            py: 0.9,
            borderRadius: '10px',
            fontSize: '0.84rem',
          }}
        >
          New invoice
        </Button>
      </Box>

      {/* Grouped Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.25, py: 1 }}>
        {NAV_GROUPS.map((group, gIdx) => (
          <Box key={group.code} sx={{ mt: gIdx === 0 ? 0.5 : 2 }}>
            <Box sx={{ px: 1.5, mb: 0.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ fontFamily: MONO, fontSize: '0.65rem', color: t.textMuted, letterSpacing: '0.03em' }}>
                {group.code} · {group.label}
              </Typography>
            </Box>
            <List disablePadding>
              {group.items.map((item) => {
                const IconComp = item.icon;
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <ListItemButton
                    key={item.text}
                    onClick={() => {
                      soundFX.playClick();
                      navigate(item.path);
                      if (isMobile) setMobileOpen(false);
                    }}
                    selected={isActive}
                    sx={{
                      position: 'relative',
                      mb: 0.4,
                      px: 1.5,
                      py: 0.75,
                      minHeight: 38,
                      borderRadius: '9px',
                      border: `1px solid ${isActive ? t.hairlineStrong : 'transparent'}`,
                      bgcolor: isActive ? t.card : 'transparent',
                      '&.Mui-selected': {
                        bgcolor: t.card,
                        '&:hover': { bgcolor: t.card },
                      },
                      '&:hover': {
                        bgcolor: isActive ? t.card : (isDark ? 'rgba(242, 239, 233, 0.04)' : 'rgba(24, 23, 21, 0.04)'),
                      },
                    }}
                  >
                    {isActive && (
                      <Box
                        component={motion.div}
                        layoutId="lia-sidebar-active"
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        sx={{
                          position: 'absolute',
                          left: 0,
                          top: 8,
                          bottom: 8,
                          width: 3,
                          borderRadius: '0 3px 3px 0',
                          bgcolor: t.accent,
                        }}
                      />
                    )}
                    <ListItemIcon
                      sx={{
                        minWidth: 30,
                        color: isActive ? t.accent : t.textMuted,
                        transition: 'color 140ms ease',
                      }}
                    >
                      <IconComp sx={{ fontSize: 18 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontWeight: isActive ? 500 : 400,
                        fontSize: '0.86rem',
                        color: isActive ? t.textPrimary : t.textSecondary,
                      }}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Bottom Workspace User Card */}
      <Box sx={{ p: 1.5, borderTop: `1px solid ${t.hairline}` }}>
        <Box
          onClick={() => {
            soundFX.playClick();
            navigate('/settings');
            if (isMobile) setMobileOpen(false);
          }}
          sx={{
            p: 1.25,
            borderRadius: '10px',
            border: `1px solid ${t.hairline}`,
            bgcolor: t.card,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
            transition: 'border-color 140ms ease',
            '&:hover': { borderColor: t.hairlineStrong },
          }}
        >
          <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', fontWeight: 500 }}>
            {user?.userAvatar ? (
              <Box component="img" src={user.userAvatar} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user?.companyName?.charAt(0) || 'U'
            )}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Typography variant="body2" fontWeight={500} noWrap sx={{ color: t.textPrimary, fontSize: '0.8125rem' }}>
                {user?.companyName || 'Workspace'}
              </Typography>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: t.positive, flexShrink: 0 }} />
            </Box>
            <Typography variant="caption" noWrap sx={{ color: t.textMuted, display: 'block', fontSize: '0.7rem' }}>
              {user?.email || ''}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: t.bg }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar sx={{ minHeight: '60px !important', justifyContent: 'space-between', px: { xs: 2, md: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {isMobile && (
              <IconButton onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open navigation">
                <MenuIcon sx={{ fontSize: 20 }} />
              </IconButton>
            )}
            <Box
              sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                bgcolor: t.card,
                border: `1px solid ${t.hairline}`,
                borderRadius: '8px',
                px: 1.5,
                height: 34,
                width: 280,
                '&:focus-within': { borderColor: t.accent },
              }}
            >
              <Search sx={{ color: t.textMuted, mr: 1, fontSize: 16 }} />
              <InputBase placeholder="Search invoices, clients..." sx={{ flex: 1, fontSize: '0.85rem', color: t.textPrimary }} />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SoundToggle />

            <Tooltip title={isDark ? 'Switch to light' : 'Switch to dark'}>
              <IconButton
                size="small"
                onClick={() => {
                  soundFX.playToggle(!isDark);
                  toggleTheme();
                }}
                aria-label="Toggle theme"
                sx={{ color: t.textSecondary, border: `1px solid ${t.hairline}`, width: 34, height: 34 }}
              >
                {isDark ? <LightModeOutlined sx={{ fontSize: 17 }} /> : <DarkModeOutlined sx={{ fontSize: 17 }} />}
              </IconButton>
            </Tooltip>

            <NotificationBell />

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1.5, borderColor: t.hairline }} />

            <Box
              onClick={handleMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                py: 0.5,
                px: 1,
                borderRadius: '8px',
                '&:hover': { bgcolor: t.raised },
              }}
            >
              <Avatar sx={{ width: 28, height: 28, fontSize: '0.75rem', fontWeight: 500 }}>
                {user?.userAvatar ? (
                  <Box component="img" src={user.userAvatar} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user?.companyName?.charAt(0) || 'U'
                )}
              </Avatar>
              <KeyboardArrowDown sx={{ fontSize: 16, color: t.textMuted }} />
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 210,
                  borderRadius: '10px',
                  border: `1px solid ${t.hairlineStrong}`,
                  boxShadow: isDark ? '0 12px 32px rgba(0,0,0,0.45)' : '0 12px 32px rgba(24,23,21,0.08)',
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.25 }}>
                <Typography fontWeight={500} fontSize="0.875rem" sx={{ color: t.textPrimary }}>
                  {user?.companyName}
                </Typography>
                <Typography variant="caption" sx={{ color: t.textMuted }}>
                  {user?.email}
                </Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { soundFX.playClick(); handleMenuClose(); navigate('/settings'); }}>
                <ListItemIcon><PersonOutlined fontSize="small" /></ListItemIcon>
                Profile settings
              </MenuItem>
              <MenuItem onClick={() => { soundFX.playClick(); handleMenuClose(); navigate('/settings'); }}>
                <ListItemIcon><BusinessOutlined fontSize="small" /></ListItemIcon>
                Company details
              </MenuItem>
              <MenuItem onClick={() => { soundFX.playClick(); handleMenuClose(); navigate('/activity'); }}>
                <ListItemIcon><HistoryOutlined fontSize="small" /></ListItemIcon>
                Activity log
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: t.negative }}>
                <ListItemIcon><Logout fontSize="small" sx={{ color: t.negative }} /></ListItemIcon>
                Sign out
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawer}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{ width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
          open
        >
          {drawer}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: '60px',
          minHeight: 'calc(100vh - 60px)',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
};

export default MainLayout;

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Card, List, ListItem, ListItemIcon,
  ListItemText, IconButton, Button, Tabs, Tab, CircularProgress, useTheme,
} from '@mui/material';
import {
  MarkEmailReadOutlined, ArchiveOutlined, CheckCircleOutlined, Circle,
  PaymentsOutlined, ReceiptLongOutlined, PersonOutlined, SecurityOutlined,
  WarningAmberOutlined, CampaignOutlined,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { notificationAPI } from '../services/api';
import AppPageHeader from '../components/common/AppPageHeader';
import { TOKENS, MONO } from '../theme/liaTheme';
import { EASE_OUT } from '../utils/animations';
import { soundFX } from '../utils/soundEffects';
import useSEO from '../hooks/useSEO';

const getIcon = (type, t) => {
  const icons = {
    invoice_paid: <PaymentsOutlined sx={{ fontSize: 18, color: t.positive }} />,
    invoice_sent: <ReceiptLongOutlined sx={{ fontSize: 18, color: t.accent }} />,
    invoice_overdue: <WarningAmberOutlined sx={{ fontSize: 18, color: t.negative }} />,
    invoice_created: <ReceiptLongOutlined sx={{ fontSize: 18, color: t.textSecondary }} />,
    client_added: <PersonOutlined sx={{ fontSize: 18, color: t.textSecondary }} />,
    '2fa_enabled': <SecurityOutlined sx={{ fontSize: 18, color: t.positive }} />,
    '2fa_disabled': <SecurityOutlined sx={{ fontSize: 18, color: t.negative }} />,
    password_changed: <SecurityOutlined sx={{ fontSize: 18, color: t.warning }} />,
    system_alert: <CampaignOutlined sx={{ fontSize: 18, color: t.accent }} />,
  };
  return icons[type] || <Circle sx={{ color: t.textMuted, fontSize: 10 }} />;
};

const NotificationsPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const t = isDark ? TOKENS.dark : TOKENS.light;
  const [tab, setTab] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useSEO({
    title: 'Notifications — LIA Cloud Invoicing',
    description: 'Security alerts, invoice settlement events, and workspace notifications.',
    path: '/notifications',
  });

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const unreadOnly = tab === 1;
      const { data } = await notificationAPI.getAll({ page, limit: 30, unreadOnly });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  }, [page, tab]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    try {
      soundFX.playSuccess();
      await notificationAPI.markAllAsRead();
      setUnreadCount(0);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read');
    }
  };

  const handleMarkRead = async (id) => {
    soundFX.playClick();
    await notificationAPI.markAsRead(id);
    fetchNotifications();
  };

  const handleArchive = async (id) => {
    soundFX.playClick();
    await notificationAPI.archive(id);
    fetchNotifications();
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const diffMs = new Date() - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Box className="pattern-grain" sx={{ p: { xs: 2, md: 3 }, maxWidth: 960, mx: 'auto' }}>
      <AppPageHeader
        tag="Inbox · Alerts"
        title="Notifications"
        subtitle={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
        actions={
          unreadCount > 0 && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<MarkEmailReadOutlined sx={{ fontSize: 16 }} />}
              onClick={handleMarkAllRead}
              sx={{ bgcolor: t.card }}
            >
              Mark all read
            </Button>
          )
        }
      />

      <Tabs
        value={tab}
        onChange={(_, v) => {
          soundFX.playClick();
          setTab(v);
          setPage(1);
        }}
        sx={{
          mb: 2.5,
          borderBottom: `1px solid ${t.hairline}`,
          '& .MuiTab-root': { textTransform: 'none', fontWeight: 500, minHeight: 40 },
        }}
      >
        <Tab label="All" />
        <Tab label={`Unread (${unreadCount})`} />
      </Tabs>

      <Card>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={28} />
          </Box>
        ) : notifications.length === 0 ? (
          <Box className={isDark ? 'pattern-hatch-dark' : 'pattern-hatch-light'} sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" sx={{ color: t.textSecondary, fontWeight: 500 }}>
              No notifications
            </Typography>
            <Typography variant="caption" sx={{ color: t.textMuted }}>
              You are caught up on all workspace activity.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            <AnimatePresence>
              {notifications.map((notification, idx) => (
                <motion.div
                  key={notification._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, delay: idx * 0.02, ease: EASE_OUT }}
                >
                  <ListItem
                    sx={{
                      py: 2,
                      px: 2.5,
                      borderBottom: `1px solid ${t.hairline}`,
                      bgcolor: notification.isRead ? 'transparent' : t.raised,
                      '&:hover': { bgcolor: t.raised },
                    }}
                    secondaryAction={
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {!notification.isRead && (
                          <IconButton size="small" onClick={() => handleMarkRead(notification._id)} title="Mark as read">
                            <CheckCircleOutlined sx={{ fontSize: 17, color: t.positive }} />
                          </IconButton>
                        )}
                        <IconButton size="small" onClick={() => handleArchive(notification._id)} title="Archive">
                          <ArchiveOutlined sx={{ fontSize: 17, color: t.textMuted }} />
                        </IconButton>
                      </Box>
                    }
                  >
                    <ListItemIcon sx={{ minWidth: 38 }}>{getIcon(notification.type, t)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" fontWeight={notification.isRead ? 400 : 500} color={t.textPrimary}>
                            {notification.title}
                          </Typography>
                          {!notification.isRead && (
                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: t.accent }} />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box sx={{ mt: 0.25 }}>
                          <Typography variant="caption" sx={{ color: t.textSecondary, display: 'block' }}>
                            {notification.message}
                          </Typography>
                          <Typography sx={{ fontFamily: MONO, fontSize: '0.68rem', color: t.textMuted, mt: 0.5 }}>
                            {formatDate(notification.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                </motion.div>
              ))}
            </AnimatePresence>
          </List>
        )}

        {totalPages > 1 && (
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', gap: 1.5, borderTop: `1px solid ${t.hairline}` }}>
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)} size="small">Previous</Button>
            <Typography sx={{ fontFamily: MONO, fontSize: '0.75rem', alignSelf: 'center', color: t.textSecondary }}>
              {page} / {totalPages}
            </Typography>
            <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)} size="small">Next</Button>
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default NotificationsPage;

import React, { useState, useEffect, useCallback } from 'react';
import {
  Badge, IconButton, Menu, MenuItem, Typography, Box, Button,
  Divider, Chip, CircularProgress, useTheme
} from '@mui/material';
import {
  NotificationsOutlined, CheckCircle, Circle, Delete,
  Payments, Receipt, Person, Security, Warning, Campaign,
  MarkEmailRead
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { notificationAPI } from '../../services/api';

const getNotificationIcon = (type) => {
  switch (type) {
    case 'invoice_paid': return <Payments sx={{ color: '#4CAF50' }} />;
    case 'invoice_sent': return <Receipt sx={{ color: '#2196F3' }} />;
    case 'invoice_overdue': return <Warning sx={{ color: '#F44336' }} />;
    case 'invoice_created': return <Receipt sx={{ color: '#757575' }} />;
    case 'client_added': return <Person sx={{ color: '#FF9800' }} />;
    case '2fa_enabled': return <Security sx={{ color: '#4CAF50' }} />;
    case '2fa_disabled': return <Security sx={{ color: '#F44336' }} />;
    case 'password_changed': return <Security sx={{ color: '#FF9800' }} />;
    case 'system_alert': return <Campaign sx={{ color: '#9C27B0' }} />;
    default: return <Circle sx={{ color: '#757575', fontSize: 12 }} />;
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'urgent': return '#F44336';
    case 'high': return '#FF9800';
    case 'medium': return '#2196F3';
    case 'low': return '#757575';
    default: return '#757575';
  }
};

const NotificationBell = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await notificationAPI.getAll({ limit: 10, unreadOnly: false });
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const { data } = await notificationAPI.getUnreadCount();
      setUnreadCount(data.count || 0);
    } catch (err) {
      console.error('Failed to fetch unread count');
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const handleOpen = async (event) => {
    setAnchorEl(event.currentTarget);
    setLoading(true);
    await fetchNotifications();
    setLoading(false);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await notificationAPI.markAsRead(notification._id);
      fetchUnreadCount();
    }
    handleClose();
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    await notificationAPI.markAllAsRead();
    setUnreadCount(0);
    fetchNotifications();
  };

  const handleArchive = async (id, e) => {
    e.stopPropagation();
    await notificationAPI.archive(id);
    fetchNotifications();
    fetchUnreadCount();
  };

  const formatTime = (date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now - notifDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return diffMins + 'm ago';
    if (diffHours < 24) return diffHours + 'h ago';
    if (diffDays < 7) return diffDays + 'd ago';
    return notifDate.toLocaleDateString();
  };

  return (
    <>
      <IconButton onClick={handleOpen} size="small">
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsOutlined />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1.5,
            width: 400,
            maxHeight: 500,
            borderRadius: 3,
            boxShadow: theme.palette.mode === 'dark'
              ? '0 10px 40px rgba(0,0,0,0.5)'
              : '0 10px 40px rgba(0,0,0,0.12)',
            overflow: 'hidden',
          },
        }}
      >
        {/* Header */}
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }}>Notifications</Typography>
            {unreadCount > 0 && (
              <Chip label={unreadCount + ' new'} size="small" color="error" sx={{ height: 20, fontSize: '0.65rem' }} />
            )}
          </Box>
          {unreadCount > 0 && (
            <Button size="small" onClick={handleMarkAllRead} startIcon={<MarkEmailRead sx={{ fontSize: 16 }} />}
              sx={{ textTransform: 'none', fontSize: '0.75rem', color: 'primary.main' }}>
              Mark all read
            </Button>
          )}
        </Box>

        {/* Notifications List */}
        <Box sx={{ overflow: 'auto', maxHeight: 380 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={30} />
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <NotificationsOutlined sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">No notifications yet</Typography>
            </Box>
          ) : (
            <AnimatePresence>
              {notifications.map((notification) => (
                <motion.div
                  key={notification._id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <MenuItem
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                      '&:hover': { bgcolor: 'action.selected' },
                    }}
                  >
                    <Box sx={{ display: 'flex', gap: 1.5, width: '100%', alignItems: 'flex-start' }}>
                      <Box sx={{ mt: 0.5, flexShrink: 0 }}>
                        {getNotificationIcon(notification.type)}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="body2" fontWeight={notification.isRead ? 400 : 600} sx={{ color: 'text.primary', lineHeight: 1.3 }}>
                            {notification.title}
                          </Typography>
                          {!notification.isRead && (
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: getPriorityColor(notification.priority), flexShrink: 0, mt: 0.5, ml: 1 }} />
                          )}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3, lineHeight: 1.3 }}>
                          {notification.message}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                          <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>
                            {formatTime(notification.createdAt)}
                          </Typography>
                          <IconButton size="small" onClick={(e) => handleArchive(notification._id, e)}
                            sx={{ p: 0.3, color: 'text.disabled', '&:hover': { color: 'error.main' } }}>
                            <Delete sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  </MenuItem>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </Box>

        {/* Footer */}
        <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Button size="small" sx={{ textTransform: 'none', fontSize: '0.8rem', color: 'primary.main' }}
            onClick={() => { handleClose(); navigate('/notifications'); }}>
            View All Notifications
          </Button>
        </Box>
      </Menu>
    </>
  );
};

export default NotificationBell;
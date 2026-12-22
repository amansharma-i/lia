import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, Box, Alert, CircularProgress,
  Chip
} from '@mui/material';
import { Schedule, Send, AccessTime } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { invoiceAPI } from '../../services/api';

const ScheduleDialog = ({ open, onClose, invoice, onScheduled }) => {
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSchedule = async () => {
    setError('');
    setSuccess('');

    if (!scheduledDate || !scheduledTime) {
      setError('Please select both date and time');
      return;
    }

    const selectedDateTime = new Date(scheduledDate + 'T' + scheduledTime);
    if (selectedDateTime <= new Date()) {
      setError('Schedule time must be in the future');
      return;
    }

    try {
      setLoading(true);
      await invoiceAPI.schedule(invoice._id, {
        scheduledDate,
        scheduledTime,
      });
      setSuccess('Invoice scheduled successfully!');
      setTimeout(() => {
        if (onScheduled) onScheduled();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 4 } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontWeight: 700 }}>
        <Schedule sx={{ color: '#C84B2B' }} />
        Schedule Invoice
        {invoice && (
          <Chip label={'#' + invoice.invoiceNumber} size="small" color="primary" variant="outlined" sx={{ ml: 'auto' }} />
        )}
      </DialogTitle>

      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{success}</Alert>}

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Choose when you want this invoice to be automatically sent to the client.
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <AccessTime sx={{ fontSize: 18, color: '#C84B2B' }} />
            <Typography variant="body2" fontWeight={600}>Send this invoice at:</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField fullWidth label="Date" type="date" value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            InputLabelProps={{ shrink: true }} inputProps={{ min: getMinDate() }} />
          <TextField fullWidth label="Time" type="time" value={scheduledTime}
            onChange={(e) => setScheduledTime(e.target.value)}
            InputLabelProps={{ shrink: true }} />
        </Box>

        {scheduledDate && scheduledTime && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(216,27,96,0.05)', borderRadius: 2, border: '1px solid rgba(216,27,96,0.1)' }}>
              <Typography variant="body2" color="text.secondary">Invoice will be sent on:</Typography>
              <Typography variant="body1" fontWeight={700} color="#C84B2B">
                {new Date(scheduledDate + 'T' + scheduledTime).toLocaleString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </Typography>
            </Box>
          </motion.div>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', color: 'text.secondary' }}>Cancel</Button>
        <Button variant="contained" onClick={handleSchedule}
          disabled={loading || !scheduledDate || !scheduledTime}
          startIcon={loading ? <CircularProgress size={18} /> : <Send />}
          sx={{ textTransform: 'none', fontWeight: 600 }}>
          {loading ? 'Scheduling...' : 'Schedule Send'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ScheduleDialog;
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box, Typography, Button, CircularProgress, Fade
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Refresh, CheckCircle } from '@mui/icons-material';
import OtpInput from './OtpInput';

const OtpVerification = ({
  email = '',
  onVerify,
  onResend,
  loading = false,
  error = '',
  timerDuration = 30,
  autoStart = true,
  title = 'Enter Verification Code',
  subtitle = '',
  verifyButtonText = 'Verify Code',
  resendButtonText = 'Resend Code',
  showResend = true,
}) => {
  const [otpValue, setOtpValue] = useState('');
  const [timer, setTimer] = useState(autoStart ? timerDuration : 0);
  const [isTimerActive, setIsTimerActive] = useState(autoStart);
  const [resendLoading, setResendLoading] = useState(false);
  const timerRef = useRef(null);

  // Start/Manage Countdown Timer
  useEffect(() => {
    if (isTimerActive && timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setIsTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerActive, timer]);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle OTP change
  const handleOtpChange = useCallback((value) => {
    setOtpValue(value);
  }, []);

  // Handle OTP complete (all 6 digits entered)
  const handleOtpComplete = useCallback((value) => {
    if (value.length === 6 && onVerify && !loading) {
      onVerify(value);
    }
  }, [onVerify, loading]);

  // Handle manual verify button click
  const handleVerifyClick = () => {
    if (otpValue.length === 6 && onVerify && !loading) {
      onVerify(otpValue);
    }
  };

  // Handle resend OTP
  const handleResend = async () => {
    if (isTimerActive || resendLoading) return;

    setResendLoading(true);
    try {
      if (onResend) {
        await onResend();
      }
      // Reset timer
      setTimer(timerDuration);
      setIsTimerActive(true);
      setOtpValue(''); // Clear OTP input
    } catch (error) {
      console.error('Resend failed:', error);
    } finally {
      setResendLoading(false);
    }
  };

  // Reset timer when component remounts
  const resetTimer = useCallback(() => {
    setTimer(timerDuration);
    setIsTimerActive(true);
    setOtpValue('');
  }, [timerDuration]);

  // Expose resetTimer via ref if needed
  useEffect(() => {
    if (window) {
      window.__otpResetTimer = resetTimer;
    }
    return () => {
      if (window) {
        delete window.__otpResetTimer;
      }
    };
  }, [resetTimer]);

  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      {/* Title */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        {email && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Code sent to <strong>{email}</strong>
          </Typography>
        )}
      </Box>

      {/* Animated Timer Display */}
      {showResend && (
        <Box sx={{ mb: 3 }}>
          <AnimatePresence mode="wait">
            {isTimerActive ? (
              // Timer Active State - Muted/Disabled
              <motion.div
                key="timer-active"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                    py: 1.5,
                    px: 3,
                    borderRadius: 3,
                    bgcolor: 'action.hover',
                    maxWidth: 280,
                    mx: 'auto',
                  }}
                >
                  <motion.div
                    animate={timer <= 10 ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: timer <= 10 ? Infinity : 0, duration: 1 }}
                  >
                    <Timer
                      sx={{
                        fontSize: 20,
                        color: timer <= 10 ? 'error.main' : 'text.secondary',
                      }}
                    />
                  </motion.div>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: timer <= 10 ? 'error.main' : 'text.secondary',
                      fontFamily: '"Inter", monospace',
                      fontSize: '1rem',
                      letterSpacing: '0.5px',
                    }}
                  >
                    Resend code in {formatTime(timer)}
                  </Typography>
                </Box>
              </motion.div>
            ) : (
              // Timer Expired - Active Resend Button
              <motion.div
                key="timer-expired"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <Button
                  onClick={handleResend}
                  disabled={resendLoading}
                  variant="outlined"
                  startIcon={resendLoading ? <CircularProgress size={18} /> : <Refresh />}
                  sx={{
                    borderColor: '#C84B2B',
                    color: '#C84B2B',
                    py: 1.2,
                    px: 3,
                    borderRadius: 2.5,
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    textTransform: 'none',
                    maxWidth: 280,
                    mx: 'auto',
                    '&:hover': {
                      borderColor: '#880E4F',
                      bgcolor: 'rgba(216, 27, 96, 0.04)',
                    },
                    '&:disabled': {
                      borderColor: 'rgba(216, 27, 96, 0.2)',
                      color: 'rgba(216, 27, 96, 0.4)',
                    },
                  }}
                >
                  {resendLoading ? 'Sending...' : resendButtonText}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      )}

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Typography
            variant="body2"
            sx={{
              color: 'error.main',
              mb: 2,
              bgcolor: 'error.lighter',
              py: 1,
              px: 2,
              borderRadius: 2,
              display: 'inline-block',
            }}
          >
            {error}
          </Typography>
        </motion.div>
      )}

      {/* OTP Input Component */}
      <Box sx={{ mb: 4 }}>
        <OtpInput
          value={otpValue}
          onChange={handleOtpChange}
          onComplete={handleOtpComplete}
          disabled={loading}
          error={!!error}
        />
      </Box>

      {/* Verify Button */}
      <Button
        variant="contained"
        fullWidth
        size="large"
        onClick={handleVerifyClick}
        disabled={loading || otpValue.length !== 6}
        endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CheckCircle />}
        sx={{
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          textTransform: 'none',
          borderRadius: 2.5,
          maxWidth: 400,
          mx: 'auto',
          display: 'flex',
        }}
      >
        {loading ? 'Verifying...' : verifyButtonText}
      </Button>
    </Box>
  );
};

export default OtpVerification;
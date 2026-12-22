import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Checkbox,
  FormControlLabel,
  Chip,
  Collapse,
  useTheme,
  Paper,
} from '@mui/material';
import {
  Cookie,
  Close,
  CheckCircle,
  Settings,
  KeyboardArrowUp,
  KeyboardArrowDown,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const CookieContext = createContext(null);

export const useCookieConsent = () => {
  const context = useContext(CookieContext);
  if (!context) {
    throw new Error('useCookieConsent must be used within CookieProvider');
  }
  return context;
};

const COOKIE_CONSENT_KEY = 'lia_cookie_consent';
const COOKIE_DECLINE_KEY = 'lia_cookie_decline_date';

export const CookieProvider = ({ children }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [showBar, setShowBar] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: true,
    preferences: true,
  });

  useEffect(() => {
    const checkConsent = () => {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (consent === 'accepted' || consent === 'permanent_decline') {
        setShowBar(false);
        return;
      }

      if (consent === 'declined') {
        const declineDate = localStorage.getItem(COOKIE_DECLINE_KEY);
        if (declineDate) {
          const declineTime = new Date(declineDate).getTime();
          const now = new Date().getTime();
          const hoursPassed = (now - declineTime) / (1000 * 60 * 60);
          if (hoursPassed < 24) {
            setShowBar(false);
            return;
          }
        }
      }

      const timer = setTimeout(() => {
        setShowBar(true);
      }, 1000);

      return () => clearTimeout(timer);
    };

    checkConsent();
  }, []);

  const handleAcceptAll = useCallback(() => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    localStorage.setItem('lia_cookie_preferences', JSON.stringify({
      essential: true,
      analytics: true,
      preferences: true,
    }));
    setShowBar(false);
  }, []);

  const handleAcceptSelected = useCallback(() => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    localStorage.setItem('lia_cookie_preferences', JSON.stringify(preferences));
    setShowBar(false);
  }, [preferences]);

  const handleDecline = useCallback(() => {
    if (dontAskAgain) {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'permanent_decline');
    } else {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
      localStorage.setItem(COOKIE_DECLINE_KEY, new Date().toISOString());
    }
    setShowBar(false);
  }, [dontAskAgain]);

  const handlePreferenceToggle = (category) => {
    if (category === 'essential') return;
    setPreferences((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const resetConsent = useCallback(() => {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    localStorage.removeItem(COOKIE_DECLINE_KEY);
    localStorage.removeItem('lia_cookie_preferences');
    setShowBar(true);
  }, []);

  const savePreferences = useCallback((nextPrefs) => {
    const merged = { essential: true, analytics: Boolean(nextPrefs.analytics), preferences: Boolean(nextPrefs.preferences) };
    setPreferences(merged);
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    localStorage.setItem('lia_cookie_preferences', JSON.stringify(merged));
    setShowBar(false);
  }, []);

  const contextValue = {
    preferences,
    savePreferences,
    acceptAllCookies: handleAcceptAll,
    declineOptionalCookies: handleDecline,
    resetConsent,
    hasConsent: localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted',
  };

  return (
    <CookieContext.Provider value={contextValue}>
      {children}

      {/* Cookie Consent Bottom Bar */}
      <AnimatePresence>
        {showBar && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
              padding: '0 16px 16px 16px',
              pointerEvents: 'none',
            }}
          >
            <Paper
              elevation={0}
              className={isDark ? 'pattern-dots-dark pattern-grain' : 'pattern-dots-light pattern-grain'}
              sx={{
                maxWidth: 960,
                mx: 'auto',
                borderRadius: '14px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(242, 239, 233, 0.16)' : 'rgba(24, 23, 21, 0.14)',
                bgcolor: isDark ? 'rgba(24, 26, 31, 0.72)' : 'rgba(255, 255, 255, 0.72)',
                backdropFilter: 'blur(20px) saturate(160%)',
                WebkitBackdropFilter: 'blur(20px) saturate(160%)',
                boxShadow: isDark
                  ? '0 16px 48px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
                  : '0 16px 48px rgba(24, 23, 21, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
                pointerEvents: 'auto',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ px: { xs: 2, sm: 3 }, py: { xs: 1.75, sm: 2 } }}>
                {/* Main Row */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  {/* Cookie Icon */}
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: '10px',
                      border: '1px solid',
                      borderColor: isDark ? 'rgba(242, 239, 233, 0.14)' : 'rgba(24, 23, 21, 0.12)',
                      bgcolor: isDark ? 'rgba(229, 115, 78, 0.14)' : 'rgba(200, 75, 43, 0.10)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Cookie sx={{ color: isDark ? '#E5734E' : '#C84B2B', fontSize: 19 }} />
                  </Box>

                  {/* Text */}
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                        fontSize: '0.875rem',
                        lineHeight: 1.4,
                      }}
                    >
                      Cookie preferences
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        fontSize: '0.75rem',
                        display: { xs: 'none', sm: 'block' },
                      }}
                    >
                      We use essential session cookies and optional preferences for theme and analytics.
                    </Typography>
                  </Box>

                  {/* Action Buttons */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      flexShrink: 0,
                    }}
                  >
                    {/* Settings Toggle */}
                    <IconButton
                      onClick={() => setShowDetails(!showDetails)}
                      size="small"
                      aria-label="Cookie settings"
                      sx={{
                        color: 'text.secondary',
                        border: '1px solid',
                        borderColor: isDark ? 'rgba(242, 239, 233, 0.14)' : 'rgba(24, 23, 21, 0.14)',
                        borderRadius: '8px',
                        width: 34,
                        height: 34,
                        '&:hover': {
                          color: 'text.primary',
                          bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(24,23,21,0.04)',
                        },
                      }}
                    >
                      {showDetails ? (
                        <KeyboardArrowDown sx={{ fontSize: 18 }} />
                      ) : (
                        <Settings sx={{ fontSize: 17 }} />
                      )}
                    </IconButton>

                    {/* Decline Button */}
                    <Button
                      onClick={handleDecline}
                      size="small"
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 500,
                        fontSize: '0.8125rem',
                        minWidth: 'auto',
                        px: 1.5,
                      }}
                    >
                      Decline
                    </Button>

                    {/* Accept Button */}
                    <Button
                      onClick={handleAcceptAll}
                      variant="contained"
                      size="small"
                      startIcon={<CheckCircle sx={{ fontSize: 15 }} />}
                      sx={{
                        fontWeight: 500,
                        fontSize: '0.8125rem',
                        borderRadius: '8px',
                        px: 2,
                        py: 0.85,
                      }}
                    >
                      Accept all
                    </Button>
                  </Box>
                </Box>

                {/* Expandable Details */}
                <Collapse in={showDetails}>
                  <Box
                    sx={{
                      mt: 2,
                      pt: 2,
                      borderTop: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 1.5,
                      }}
                    >
                      {[
                        {
                          key: 'essential',
                          label: 'Essential',
                          desc: 'Required for authentication & security',
                          alwaysOn: true,
                        },
                        {
                          key: 'analytics',
                          label: 'Analytics',
                          desc: 'Usage metrics and performance',
                          alwaysOn: false,
                        },
                        {
                          key: 'preferences',
                          label: 'Preferences',
                          desc: 'Theme and display settings',
                          alwaysOn: false,
                        },
                      ].map((cat) => (
                        <Box
                          key={cat.key}
                          onClick={() => handlePreferenceToggle(cat.key)}
                          sx={{
                            flex: 1,
                            p: 1.5,
                            borderRadius: '10px',
                            border: '1px solid',
                            borderColor: preferences[cat.key] || cat.alwaysOn
                              ? (isDark ? 'rgba(229, 115, 78, 0.45)' : 'rgba(200, 75, 43, 0.4)')
                              : 'divider',
                            bgcolor: isDark ? 'rgba(18, 19, 22, 0.55)' : 'rgba(247, 245, 240, 0.65)',
                            cursor: cat.alwaysOn ? 'default' : 'pointer',
                            transition: 'border-color 140ms ease',
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="caption" fontWeight={500} color="text.primary">
                              {cat.label}
                            </Typography>
                            {cat.alwaysOn ? (
                              <Chip
                                label="Active"
                                size="small"
                                sx={{
                                  height: 18,
                                  fontSize: '0.625rem',
                                  bgcolor: isDark ? 'rgba(76, 195, 138, 0.14)' : 'rgba(22, 163, 74, 0.12)',
                                  color: isDark ? '#4CC38A' : '#16A34A',
                                  fontWeight: 500,
                                }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: 28,
                                  height: 16,
                                  borderRadius: 8,
                                  bgcolor: preferences[cat.key]
                                    ? (isDark ? '#E5734E' : '#C84B2B')
                                    : 'action.disabledBackground',
                                  position: 'relative',
                                  transition: 'background-color 160ms ease',
                                  '&::after': {
                                    content: '""',
                                    position: 'absolute',
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    bgcolor: 'white',
                                    top: 2,
                                    left: preferences[cat.key] ? 14 : 2,
                                    transition: 'left 160ms ease',
                                  },
                                }}
                              />
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                            {cat.desc}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    {/* Bottom Row - Don't Ask Again + Accept Selected */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mt: 2,
                        flexWrap: 'wrap',
                        gap: 1,
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={dontAskAgain}
                            onChange={(e) => setDontAskAgain(e.target.checked)}
                            size="small"
                            sx={{ p: 0.5 }}
                          />
                        }
                        label={
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                            Remember my choice
                          </Typography>
                        }
                        sx={{ mr: 0 }}
                      />
                      <Button
                        onClick={handleAcceptSelected}
                        size="small"
                        variant="outlined"
                        sx={{
                          fontWeight: 500,
                          fontSize: '0.78rem',
                          borderRadius: '8px',
                          px: 2,
                        }}
                      >
                        Save preferences
                      </Button>
                    </Box>
                  </Box>
                </Collapse>
              </Box>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>
    </CookieContext.Provider>
  );
};

export default CookieContext;
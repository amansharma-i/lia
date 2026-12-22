import React, { createContext, useState, useContext, useMemo, useEffect, useCallback } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { useAuth } from './AuthContext';
import { authAPI } from '../services/api';
import getTheme from '../theme/liaTheme';

const ThemeContext = createContext(null);

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within CustomThemeProvider');
  }
  return context;
};

export const CustomThemeProvider = ({ children }) => {
  const { user } = useAuth();

  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('lia-theme-mode');
    if (savedMode === 'light' || savedMode === 'dark') {
      return savedMode;
    }
    if (user && user.preferredTheme) {
      return user.preferredTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (event) => {
      const savedMode = localStorage.getItem('lia-theme-mode');
      if (!savedMode && !user?.preferredTheme) {
        setMode(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [user]);

  useEffect(() => {
    if (user && user.preferredTheme && !localStorage.getItem('lia-theme-mode')) {
      setMode(user.preferredTheme);
    }
  }, [user]);

  const toggleTheme = useCallback(async () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    localStorage.setItem('lia-theme-mode', newMode);
    try {
      if (user) {
        await authAPI.updateProfile({ preferredTheme: newMode });
      }
    } catch (error) {
      console.error('Failed to save theme preference to server:', error);
    }
  }, [mode, user]);

  const setThemeMode = useCallback(async (newMode) => {
    if (newMode !== 'light' && newMode !== 'dark') return;
    setMode(newMode);
    localStorage.setItem('lia-theme-mode', newMode);
    try {
      if (user) {
        await authAPI.updateProfile({ preferredTheme: newMode });
      }
    } catch (error) {
      console.error('Failed to save theme preference to server:', error);
    }
  }, [user]);

  const theme = useMemo(() => getTheme(mode), [mode]);

  const contextValue = useMemo(() => ({
    mode,
    toggleTheme,
    setThemeMode,
    isDark: mode === 'dark',
    isLight: mode === 'light',
  }), [mode, toggleTheme, setThemeMode]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
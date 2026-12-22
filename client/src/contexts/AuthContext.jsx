import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuthStatus = useCallback(async () => {
    const publicPaths = ['/', '/privacy', '/terms', '/login', '/signup', '/verify-2fa'];
    const currentPath = window.location.pathname;
    const isPublicPath = publicPaths.some(path => currentPath === path || currentPath.startsWith(path + '/'));
    
    if (isPublicPath) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const { data } = await authAPI.getProfile();
      setUser(data.user);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkAuthStatus(); }, [checkAuthStatus]);

  const logout = async () => { 
    try { await authAPI.logout(); } catch (err) {}
    setUser(null); 
  };

  return (
    <AuthContext.Provider value={{ 
      user, setUser, loading, logout, 
      isAuthenticated: !!user, checkAuthStatus 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
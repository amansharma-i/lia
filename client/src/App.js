import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { AnimationProvider } from './contexts/AnimationContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CustomThemeProvider } from './contexts/ThemeContext';
import { CookieProvider } from './contexts/CookieContext';
import MainLayout from './components/MainLayout';
import LandingPage from './pages/LandingPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import CookiesPage from './pages/CookiesPage';
import ApiPage from './pages/ApiPage';
import DashboardPage from './pages/DashboardPage';
import InvoicePage from './pages/InvoicePage';
import ClientsPage from './pages/ClientsPage';
import ProductsPage from './pages/ProductsPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Verify2FAPage from './pages/Verify2FAPage';
import NotFoundPage from './pages/NotFoundPage';
import NotificationsPage from './pages/NotificationsPage';
import AboutPage from './pages/AboutPage';
import BlogPage from './pages/BlogPage';
import ContactPage from './pages/ContactPage';
import FeaturesPage from './pages/FeaturesPage';
import ActivityLogPage from './pages/ActivityLogPage';
import FeedbackPage from './pages/FeedbackPage';
import EmailPage from './pages/EmailPage';
import AdminPanel from './pages/AdminPanel';
import SiteAdminLogin from './pages/SiteAdminLogin';
import MaintenancePage from './pages/MaintenancePage';
import './i18n/config';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: 'background.default' }}>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem', fontFamily: 'JetBrains Mono, monospace' }}>
          Loading workspace...
        </Typography>
      </Box>
    );
  }
  return isAuthenticated
    ? children
    : <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
};

function App() {
  return (
    <AuthProvider>
      <CustomThemeProvider>
        <CookieProvider>
          <AnimationProvider>
            <Router>
              <ScrollToTop />
              <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/cookies" element={<CookiesPage />} />
              <Route path="/api" element={<ApiPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/verify-2fa" element={<Verify2FAPage />} />
              <Route path="/dashboard" element={<ProtectedRoute><MainLayout><DashboardPage /></MainLayout></ProtectedRoute>} />
              <Route path="/invoices" element={<ProtectedRoute><MainLayout><InvoicePage /></MainLayout></ProtectedRoute>} />
              <Route path="/invoices/new" element={<ProtectedRoute><MainLayout><InvoicePage /></MainLayout></ProtectedRoute>} />
              <Route path="/invoices/:id" element={<ProtectedRoute><MainLayout><InvoicePage /></MainLayout></ProtectedRoute>} />
              <Route path="/clients" element={<ProtectedRoute><MainLayout><ClientsPage /></MainLayout></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute><MainLayout><ProductsPage /></MainLayout></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><MainLayout><NotificationsPage /></MainLayout></ProtectedRoute>} />
              <Route path="/activity" element={<ProtectedRoute><MainLayout><ActivityLogPage /></MainLayout></ProtectedRoute>} />
              <Route path="/email" element={<ProtectedRoute><MainLayout><EmailPage /></MainLayout></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><MainLayout><SettingsPage /></MainLayout></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/feedback" element={<ProtectedRoute><MainLayout><FeedbackPage /></MainLayout></ProtectedRoute>} />
              <Route path="/zeozeap-admin/login" element={<SiteAdminLogin />} />
              <Route path="/zeozeap-admin" element={<AdminPanel />} />
              <Route path="/maintenance" element={<MaintenancePage />} />
            </Routes>
          </Router>
          </AnimationProvider>
        </CookieProvider>
      </CustomThemeProvider>
    </AuthProvider>
  );
}

export default App;
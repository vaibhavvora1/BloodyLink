import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SiteSettingsProvider, useSiteSettings } from './context/SiteSettingsContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { useAuth } from './context/AuthContext';
import SmoothScroll from './components/common/SmoothScroll';
import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/layout/Navbar';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import ProtectedRoute from './components/common/ProtectedRoute';
import SiteMetadata from './components/SiteMetadata';
import MaintenancePage from './pages/public/MaintenancePage';
import PageViewTracker from './components/PageViewTracker';

// Eager public routes
import Landing from './pages/public/Landing';
import BloodAvailability from './pages/public/BloodAvailability';
import DonorHomePage from './pages/public/DonorHomePage';
import NotFoundPage from './pages/public/NotFoundPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Lazy loaded legal and informational pages
const HowItWorksPage = lazy(() => import('./pages/public/HowItWorksPage'));
const FaqPage = lazy(() => import('./pages/public/FaqPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/public/TermsPage'));
const CookiePolicyPage = lazy(() => import('./pages/public/CookiePolicyPage'));
const MedicalDisclaimerPage = lazy(() => import('./pages/public/MedicalDisclaimerPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const SiteSettingsPage = lazy(() => import('./pages/admin/SiteSettingsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminActivityPage = lazy(() => import('./pages/admin/AdminActivityPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const NavbarManagerPage = lazy(() => import('./pages/admin/site/NavbarManagerPage'));
const FooterManagerPage = lazy(() => import('./pages/admin/site/FooterManagerPage'));
const SiteConfigSettingsPage = lazy(() => import('./pages/admin/site/SiteConfigSettingsPage'));

// Protected dashboard routes
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorSchedulingPage from './pages/donor/DonorSchedulingPage';
import DonationRequestsPage from './pages/donor/DonationRequestsPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientProfile from './pages/patient/PatientProfile';
import BloodRequestPage from './pages/patient/BloodRequestPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import BloodStock from './pages/admin/BloodStock';

const adminLoginPath = import.meta.env.VITE_ADMIN_LOGIN_PATH || '/portal-x7k2';

const routerFuture = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function PageLoader() {
  return (
    <div className="container app-container py-5 text-center my-auto">
      <div className="spinner-border text-danger" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}
function AnimatedRoutes() {
  const location = useLocation();
  const { user } = useAuth();
  const { settings } = useSiteSettings();

  if (settings.maintenance.enabled && user?.role !== 'admin' && location.pathname !== adminLoginPath) {
    return <MaintenancePage />;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="flex-grow-1"
      >
        <Suspense fallback={<PageLoader />}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Landing />} />
            <Route path="/availability" element={<BloodAvailability />} />
            <Route path="/donors" element={<DonorHomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path={adminLoginPath} element={<AdminLoginPage />} />

            {/* Legal and Info Pages */}
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="/medical-disclaimer" element={<MedicalDisclaimerPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />

            {/* Protected Routes */}
            <Route path="/donor/dashboard" element={<ProtectedRoute allowedRoles={['donor']}><DonorDashboard /></ProtectedRoute>} />
            <Route path="/donor/profile" element={<ProtectedRoute allowedRoles={['donor']}><DonorProfile /></ProtectedRoute>} />
            <Route path="/donor/schedule" element={<ProtectedRoute allowedRoles={['donor']}><DonorSchedulingPage /></ProtectedRoute>} />
            <Route path="/donor/requests" element={<ProtectedRoute allowedRoles={['donor']}><DonationRequestsPage /></ProtectedRoute>} />

            <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
            <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['patient']}><PatientProfile /></ProtectedRoute>} />
            <Route path="/patient/request" element={<ProtectedRoute allowedRoles={['patient']}><BloodRequestPage /></ProtectedRoute>} />

            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/blood-stock" element={<ProtectedRoute allowedRoles={['admin']}><BloodStock /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><SiteSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/site/navbar" element={<ProtectedRoute allowedRoles={['admin']}><NavbarManagerPage /></ProtectedRoute>} />
            <Route path="/admin/site/footer" element={<ProtectedRoute allowedRoles={['admin']}><FooterManagerPage /></ProtectedRoute>} />
            <Route path="/admin/site/settings" element={<ProtectedRoute allowedRoles={['admin']}><SiteConfigSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/activity" element={<ProtectedRoute allowedRoles={['admin']}><AdminActivityPage /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAnalyticsPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <SiteSettingsProvider>
            <SiteConfigProvider>
            <SmoothScroll>
              <BrowserRouter future={routerFuture}>
                <SiteMetadata />
                <PageViewTracker />
                <div className="d-flex flex-column min-vh-100">
                  <Navbar />
                  <AnimatedRoutes />
                  <Footer />
                </div>
                <CookieConsent />
                <ScrollToTop />
                <ToastContainer position="top-right" autoClose={4000} hideProgressBar theme="colored" />
              </BrowserRouter>
            </SmoothScroll>
            </SiteConfigProvider>
          </SiteSettingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { MAINTENANCE_CONFIG } from './config/maintenance';
import SmoothScroll from './components/common/SmoothScroll';
import ScrollToTop from './components/ScrollToTop';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Navbar from './components/layout/Navbar';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import ProtectedRoute from './components/common/ProtectedRoute';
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

// Lazy loaded public & admin pages
const HowItWorksPage = lazy(() => import('./pages/public/HowItWorksPage'));
const EligibilityPage = lazy(() => import('./pages/public/EligibilityPage'));
const FaqPage = lazy(() => import('./pages/public/FaqPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/public/TermsPage'));
const CookiePolicyPage = lazy(() => import('./pages/public/CookiePolicyPage'));
const MedicalDisclaimerPage = lazy(() => import('./pages/public/MedicalDisclaimerPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const MaintenancePage = lazy(() => import('./pages/public/MaintenancePage'));
const FooterSiteSettingsPage = lazy(() => import('./pages/admin/FooterSiteSettingsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminActivityPage = lazy(() => import('./pages/admin/AdminActivityPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));

// Protected dashboard routes
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile from './pages/donor/DonorProfile';
import DonorSchedulingPage from './pages/donor/DonorSchedulingPage';
import DonationRequestsPage from './pages/donor/DonationRequestsPage';
import DonationHistoryPage from './pages/donor/DonationHistoryPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientProfile from './pages/patient/PatientProfile';
import BloodRequestPage from './pages/patient/BloodRequestPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import BloodStock from './pages/admin/BloodStock';

const adminLoginPath = import.meta.env.VITE_ADMIN_LOGIN_PATH || '/portal-x7k2';

const routerFuture = {
  v7_startTransition: true,
  v7_relativeSplatPath: true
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

  const isMaintenanceBypass =
    location.pathname === '/maintenance' ||
    location.pathname === adminLoginPath ||
    (user?.role === 'admin' && location.pathname.startsWith('/admin'));

  if (MAINTENANCE_CONFIG.enabled && !isMaintenanceBypass) {
    return (
      <main id="main-content" className="flex-grow-1 d-flex flex-column">
        <Suspense fallback={<PageLoader />}>
          <MaintenancePage />
        </Suspense>
      </main>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.main
        id="main-content"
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
            <Route path="/eligibility" element={<EligibilityPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="/medical-disclaimer" element={<MedicalDisclaimerPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/404" element={<NotFoundPage />} />

            {/* Protected Routes */}
            <Route path="/donor/dashboard" element={<ProtectedRoute allowedRoles={['donor']}><DonorDashboard /></ProtectedRoute>} />
            <Route path="/donor/profile" element={<ProtectedRoute allowedRoles={['donor']}><DonorProfile /></ProtectedRoute>} />
            <Route path="/donor/schedule" element={<ProtectedRoute allowedRoles={['donor']}><DonorSchedulingPage /></ProtectedRoute>} />
            <Route path="/donor/requests" element={<ProtectedRoute allowedRoles={['donor']}><DonationRequestsPage /></ProtectedRoute>} />
            <Route path="/donor/donations" element={<ProtectedRoute allowedRoles={['donor']}><DonationHistoryPage /></ProtectedRoute>} />

            <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
            <Route path="/patient/profile" element={<ProtectedRoute allowedRoles={['patient']}><PatientProfile /></ProtectedRoute>} />
            <Route path="/patient/request" element={<ProtectedRoute allowedRoles={['patient']}><BloodRequestPage /></ProtectedRoute>} />

            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/blood-stock" element={<ProtectedRoute allowedRoles={['admin']}><BloodStock /></ProtectedRoute>} />
            <Route path="/admin/site-settings" element={<ProtectedRoute allowedRoles={['admin']}><FooterSiteSettingsPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/activity" element={<ProtectedRoute allowedRoles={['admin']}><AdminActivityPage /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['admin']}><AdminAnalyticsPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <SiteConfigProvider>
            <SmoothScroll>
              <BrowserRouter future={routerFuture}>
                <PageViewTracker />
                <div className="d-flex flex-column min-vh-100">
                  <Navbar />
                  <AnimatedRoutes />
                  <Footer />
                </div>
                <CookieConsent />
                <ScrollToTop />
                <FloatingWhatsApp />
                <ToastContainer position="top-right" autoClose={4000} hideProgressBar theme="colored" />
              </BrowserRouter>
            </SmoothScroll>
          </SiteConfigProvider>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

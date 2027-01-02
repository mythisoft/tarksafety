import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import HomePage from './pages/HomePage';
import CataloguePage from './pages/CataloguePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import StaffPortal from './pages/StaffPortal';

function ScrollToTop() {
  const { pathname, hash, state } = useLocation();
  useEffect(() => {
    if (hash === '#products' || state?.scrollToProducts) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash, state]);
  return null;
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to={allowedRoles.includes('admin') && !allowedRoles.includes('staff') ? '/admin-login' : '/staff-login'} replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppShell() {
  const location = useLocation();
  const { pathname } = location;
  const prefersReduced = useReducedMotion();
  const isAdminShell = pathname.startsWith('/admin') && pathname !== '/admin-login';
  const pageKey = pathname.startsWith('/catalogue') ? '/catalogue' : pathname;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {!isAdminShell && <Navbar />}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={pageKey}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogue" element={<CataloguePage />} />
              <Route path="/catalogue/:categorySlug" element={<CataloguePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route path="/staff-login" element={<LoginPage portal="staff" />} />
              <Route path="/admin-login" element={<LoginPage portal="admin" />} />

              <Route
                path="/staff"
                element={
                  <ProtectedRoute allowedRoles={['staff', 'admin', 'superadmin']}>
                    <StaffPortal />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      {!isAdminShell && <Footer />}
      <FloatingWhatsApp />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <ScrollToTop />
          <AppShell />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

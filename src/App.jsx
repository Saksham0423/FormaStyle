/**
 * App.jsx — Root application component with routing
 * 
 * WHY React.lazy + Suspense: Each page is lazy-loaded to enable
 * code-splitting. This means the browser only downloads the code
 * for the page the user is currently viewing — reducing initial
 * bundle size and improving Time to Interactive (TTI).
 * 
 * Route Structure:
 * - /login, /signup → Public routes
 * - /dashboard, /wardrobe, /onboarding → Protected (auth required)
 * - / → Redirects to /dashboard
 */
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/features/ProtectedRoute';
import Spinner from './components/ui/Spinner';

// WHY React.lazy: Each page is a separate chunk.
// Only the code for the current route is downloaded.
// This is especially important for DashboardPage which imports
// the heavy OutfitRecommendations engine.
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const WardrobePage = lazy(() => import('./pages/WardrobePage'));

/**
 * Full-page loading fallback for Suspense.
 * Shown while lazy-loaded page chunks are being fetched.
 */
function PageLoader() {
  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="text-center space-y-4 animate-fade-in">
        <Spinner size="xl" />
        <p className="text-surface-400 text-sm">Loading...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      {/* Suspense wraps all routes to handle lazy loading fallbacks */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ─── Public Routes ─── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* ─── Protected Routes ─── */}
          {/* These routes require authentication. ProtectedRoute checks
              auth state and redirects to /login if not authenticated. */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wardrobe"
            element={
              <ProtectedRoute>
                <WardrobePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* ─── Default Redirect ─── */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

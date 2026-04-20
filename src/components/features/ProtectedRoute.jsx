/**
 * ProtectedRoute — Route guard for authenticated pages
 * 
 * WHY: Prevents unauthenticated users from accessing private routes
 * (Dashboard, Wardrobe, Onboarding). Redirects them to /login.
 * 
 * Shows a loading spinner while Firebase auth state is being resolved
 * (first page load). This prevents the "flash" of login page for
 * already-authenticated users.
 */
import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Spinner from '../ui/Spinner';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Auth state is still loading — show spinner to avoid flash
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-950">
        <div className="text-center space-y-4">
          <Spinner size="xl" />
          <p className="text-surface-400 text-sm animate-pulse-soft">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Not authenticated — redirect to login
  // WHY state={{ from: location }}: Preserves the intended destination
  // so after login we can redirect the user back to where they wanted to go.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated — render the protected content
  return children;
}

/**
 * DashboardPage — Main authenticated landing page
 * 
 * WHY React.lazy: OutfitRecommendations is lazily loaded because
 * it contains the heaviest logic (outfit engine + scoring).
 * The dashboard shell loads instantly while recommendations load in background.
 * 
 * Shows: user greeting, quick stats, profile summary, and outfit recommendations.
 */
import { lazy, Suspense, useContext, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shirt,
  User,
  Sparkles,
  ChevronRight,
  LogOut,
  TrendingUp,
  Palette,
  Target,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { StyleContext } from '../context/StyleContext';
import { WardrobeContext } from '../context/WardrobeContext';
import Card, { CardTitle, CardDescription } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import { formatBodyShape, capitalize } from '../utils/formatters';

// WHY React.lazy: Code-splitting the recommendation engine.
// This component and its imports (outfitEngine.js) are only loaded
// when the dashboard renders, reducing initial bundle size.
const OutfitRecommendations = lazy(() =>
  import('../components/features/OutfitRecommendations')
);

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { profile, hasProfile } = useContext(StyleContext);
  const { items: wardrobeItems } = useContext(WardrobeContext);
  const navigate = useNavigate();

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/login');
  }, [logout, navigate]);

  const greeting = getGreeting();
  const displayName = user?.displayName || 'Stylist';

  return (
    <div className="min-h-screen bg-surface-950 bg-grid-pattern">
      {/* Navigation bar */}
      <header className="sticky top-0 z-40 glass border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-400" />
            <span className="font-display font-semibold text-surface-100">FormaStyle</span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            <Link
              to="/dashboard"
              className="px-3 py-2 rounded-lg text-sm font-medium text-primary-400 bg-primary-600/10"
            >
              Dashboard
            </Link>
            <Link
              to="/wardrobe"
              className="px-3 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-surface-200 hover:bg-surface-800 transition-colors"
            >
              Wardrobe
            </Link>
            <Link
              to="/onboarding"
              className="px-3 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-surface-200 hover:bg-surface-800 transition-colors"
            >
              Profile
            </Link>
          </nav>

          <Button variant="ghost" size="sm" onClick={handleLogout} icon={LogOut}>
            Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Welcome Section */}
        <div 
          className="mb-8 animate-reveal-up"
          style={{ animationDelay: '0.1s', opacity: 0 }}
        >
          <h1 className="text-3xl font-bold font-display text-surface-50">
            {greeting}, <span className="text-gradient font-bold">{displayName}</span>
          </h1>
          <p className="text-surface-400 mt-2 font-sans">
            Here&apos;s your personalized style overview
          </p>
        </div>

        {/* Quick Stats */}
        <div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-reveal-up"
          style={{ animationDelay: '0.2s', opacity: 0 }}
        >
          <StatCard
            icon={Shirt}
            label="Wardrobe Items"
            value={wardrobeItems.length}
            color="text-primary-400"
          />
          <StatCard
            icon={Target}
            label="Body Shape"
            value={hasProfile ? formatBodyShape(profile.bodyShape) : 'Not Set'}
            color="text-accent-400"
          />
          <StatCard
            icon={Palette}
            label="Undertone"
            value={hasProfile ? capitalize(profile.skinUndertone) : 'Not Set'}
            color="text-emerald-400"
          />
          <StatCard
            icon={TrendingUp}
            label="Lifestyle"
            value={hasProfile ? capitalize(profile.lifestyle) : 'Not Set'}
            color="text-blue-400"
          />
        </div>

        {/* Quick Actions */}
        <div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10 animate-reveal-up"
          style={{ animationDelay: '0.3s', opacity: 0 }}
        >
          {!hasProfile && (
            <Card hover glow className="group">
              <Link to="/onboarding" className="block">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Complete Your Profile</CardTitle>
                    <CardDescription>
                      Set up your body profile to unlock personalized recommendations
                    </CardDescription>
                  </div>
                  <ChevronRight className="w-5 h-5 text-surface-500 group-hover:text-primary-400 transition-colors" />
                </div>
                <Badge variant="warning" className="mt-3">Action Required</Badge>
              </Link>
            </Card>
          )}

          <Card hover glow className="group">
            <Link to="/wardrobe" className="block">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Manage Wardrobe</CardTitle>
                  <CardDescription>
                    Add, edit, and organize your clothing items
                  </CardDescription>
                </div>
                <ChevronRight className="w-5 h-5 text-surface-500 group-hover:text-primary-400 transition-colors" />
              </div>
              <Badge variant="primary" className="mt-3">
                {wardrobeItems.length} items
              </Badge>
            </Link>
          </Card>

          <Card hover glow className="group">
            <Link to="/onboarding" className="block">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Update Profile</CardTitle>
                  <CardDescription>
                    Refine your body measurements and style preferences
                  </CardDescription>
                </div>
                <ChevronRight className="w-5 h-5 text-surface-500 group-hover:text-primary-400 transition-colors" />
              </div>
              {hasProfile && (
                <Badge variant="success" className="mt-3">Complete</Badge>
              )}
            </Link>
          </Card>
        </div>

        {/* Outfit Recommendations — Lazy loaded */}
        <section 
          className="mb-10 animate-reveal-up"
          style={{ animationDelay: '0.4s', opacity: 0 }}
        >
          <Suspense
            fallback={
              <div className="py-16 text-center">
                <Spinner size="lg" />
                <p className="text-surface-400 text-sm mt-4">
                  Loading your style recommendations...
                </p>
              </div>
            }
          >
            <OutfitRecommendations />
          </Suspense>
        </section>

        {/* Mobile bottom nav */}
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 glass border-t border-surface-800 z-40">
          <div className="flex items-center justify-around py-2">
            <Link to="/dashboard" className="flex flex-col items-center gap-1 px-3 py-2 text-primary-400">
              <Sparkles className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </Link>
            <Link to="/wardrobe" className="flex flex-col items-center gap-1 px-3 py-2 text-surface-400">
              <Shirt className="w-5 h-5" />
              <span className="text-xs">Wardrobe</span>
            </Link>
            <Link to="/onboarding" className="flex flex-col items-center gap-1 px-3 py-2 text-surface-400">
              <User className="w-5 h-5" />
              <span className="text-xs">Profile</span>
            </Link>
          </div>
        </nav>
      </main>
    </div>
  );
}

// ─── Stat Card Sub-Component ───
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <Card hover className="group">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl bg-surface-900 border border-surface-800 group-hover:border-surface-600 transition-colors ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-surface-500 uppercase tracking-wider">{label}</p>
          <p className="text-lg font-semibold text-surface-100">{value}</p>
        </div>
      </div>
    </Card>
  );
}

// ─── Helper: Time-based greeting ───
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * OnboardingPage — Multi-step profile setup after signup
 * 
 * Wraps the ProfileForm component with page-level layout.
 * Redirects to dashboard after profile completion.
 */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import ProfileForm from '../components/features/ProfileForm';

export default function OnboardingPage() {
  const navigate = useNavigate();

  const handleComplete = useCallback(() => {
    navigate('/dashboard', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-hero bg-grid-pattern py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-primary-400" />
            <span className="text-sm font-medium text-primary-400 uppercase tracking-wider">
              Profile Setup
            </span>
          </div>
          <h1 className="text-3xl font-bold font-display text-surface-100 mb-3">
            Let&apos;s build your style profile
          </h1>
          <p className="text-surface-400 text-sm max-w-md mx-auto">
            Tell us about your body type, preferences, and lifestyle
            so we can create personalized style recommendations just for you.
          </p>
        </div>

        {/* Profile Form */}
        <ProfileForm onComplete={handleComplete} />
      </div>
    </div>
  );
}

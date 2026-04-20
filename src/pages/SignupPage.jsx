/**
 * SignupPage — New user registration page
 * 
 * Handles email/password/confirm-password signup with validation.
 * On success, creates a Firestore user document and redirects to onboarding.
 */
import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, Sparkles } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateRequired,
} from '../utils/validation';

export default function SignupPage() {
  const { signup, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
      if (authError) clearError();
    },
    [authError, clearError]
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      // Client-side validation
      const newErrors = {};
      const nameErr = validateRequired(formData.displayName, 'Name');
      if (nameErr) newErrors.displayName = nameErr;
      const emailErr = validateEmail(formData.email);
      if (emailErr) newErrors.email = emailErr;
      const passErr = validatePassword(formData.password);
      if (passErr) newErrors.password = passErr;
      const matchErr = validatePasswordMatch(formData.password, formData.confirmPassword);
      if (matchErr) newErrors.confirmPassword = matchErr;

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      setIsSubmitting(true);
      try {
        await signup(formData.email, formData.password, formData.displayName);
        // Redirect to onboarding after successful signup
        navigate('/onboarding', { replace: true });
      } catch {
        // Error handled by AuthContext
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, signup, navigate]
  );

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div 
          className="text-center mb-8 animate-reveal-up"
          style={{ animationDelay: '0.1s', opacity: 0 }}
        >
          <div className="inline-flex items-center gap-2 mb-4 animate-float">
            <Sparkles className="w-8 h-8 text-primary-400" />
            <h1 className="text-3xl font-bold font-display text-gradient">
              FormaStyle
            </h1>
          </div>
          <p className="text-surface-400 text-sm font-sans tracking-wide">
            Create your personalized style profile
          </p>
        </div>

        {/* Signup Form */}
        <div 
          className="animate-reveal-up"
          style={{ animationDelay: '0.2s', opacity: 0 }}
        >
          <Card glow padding="lg">
            <h2 className="text-xl font-display font-semibold text-surface-100 mb-6">
              Create your account
            </h2>

            {authError && (
              <div
                className="mb-6 p-3 rounded-xl bg-error/10 border border-error/20 text-sm text-error animate-fade-in"
                role="alert"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Full Name"
                value={formData.displayName}
                onChange={(e) => handleChange('displayName', e.target.value)}
                error={errors.displayName}
                placeholder="Your name"
                icon={User}
                autoComplete="name"
              />

              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                error={errors.email}
                placeholder="you@example.com"
                icon={Mail}
                autoComplete="email"
              />

              <Input
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                error={errors.password}
                placeholder="At least 6 characters"
                icon={Lock}
                autoComplete="new-password"
              />

              <Input
                label="Confirm Password"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                error={errors.confirmPassword}
                placeholder="Re-enter your password"
                icon={Lock}
                autoComplete="new-password"
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                isLoading={isSubmitting}
                icon={UserPlus}
                className="mt-2"
              >
                Create Account
              </Button>
            </form>

            <p className="text-center text-sm text-surface-400 mt-8">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-accent-400 hover:text-accent-300 font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

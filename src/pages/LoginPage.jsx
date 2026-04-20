/**
 * LoginPage — User authentication page
 * 
 * Handles email/password login with validation, error display,
 * and redirect after successful login. Links to signup for new users.
 */
import { useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock, Sparkles } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { validateEmail, validatePassword } from '../utils/validation';

export default function LoginPage() {
  const { login, error: authError, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get redirect destination (if user was trying to access a protected page)
  const from = location.state?.from?.pathname || '/dashboard';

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
      const emailErr = validateEmail(formData.email);
      if (emailErr) newErrors.email = emailErr;
      const passErr = validatePassword(formData.password);
      if (passErr) newErrors.password = passErr;

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      setIsSubmitting(true);
      try {
        await login(formData.email, formData.password);
        navigate(from, { replace: true });
      } catch {
        // Error is handled by AuthContext and displayed via authError
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, login, navigate, from]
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
            Your body-aware personal styling engine
          </p>
        </div>

        {/* Login Form */}
        <div 
          className="animate-reveal-up" 
          style={{ animationDelay: '0.2s', opacity: 0 }}
        >
          <Card glow padding="lg">
            <h2 className="text-xl font-display font-semibold text-surface-100 mb-6">
              Welcome back
            </h2>

            {/* Auth error from Firebase */}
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
                placeholder="Enter your password"
                icon={Lock}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                isLoading={isSubmitting}
                icon={LogIn}
                className="mt-2"
              >
                Sign In
              </Button>
            </form>

            {/* Signup link */}
            <p className="text-center text-sm text-surface-400 mt-8">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="text-accent-400 hover:text-accent-300 font-medium transition-colors"
              >
                Create one
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

/**
 * Button Component — Reusable button primitive
 * 
 * WHY: Centralizes button styling, variants, and states.
 * All buttons across the app use this component to ensure
 * consistent look, feel, and accessibility (focus rings, disabled states).
 * 
 * Supports loading state with spinner, icon placement, and full-width mode.
 */
import { Loader2 } from 'lucide-react';

const variantStyles = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-500 active:bg-primary-700 shadow-md hover:shadow-glow-primary hover:-translate-y-0.5 active:scale-95',
  secondary:
    'bg-surface-800 text-surface-100 hover:bg-surface-700 active:bg-surface-900 border border-surface-700 hover:border-surface-600 active:scale-95 hover:-translate-y-0.5',
  outline:
    'border border-surface-600 text-surface-200 hover:bg-surface-800 hover:border-surface-400 hover:text-white active:scale-95 hover:-translate-y-0.5',
  ghost:
    'text-surface-300 hover:text-surface-100 hover:bg-surface-800/50 active:scale-95',
  danger:
    'bg-error text-white hover:bg-rose-500 active:bg-rose-700 hover:shadow-[0_0_20px_rgba(244,63,94,0.4)] active:scale-95 hover:-translate-y-0.5',
  accent:
    'bg-accent-500 text-surface-950 hover:bg-accent-400 active:bg-accent-600 font-semibold shadow-md hover:shadow-glow-accent active:scale-95 hover:-translate-y-0.5',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3 text-base rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  fullWidth = false,
  icon: Icon = null,
  iconPosition = 'left',
  type = 'button',
  className = '',
  onClick,
  ...props
}) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium transition-all duration-150 ease-out transform-gpu
        focus-visible:outline-2 focus-visible:outline-primary-400 focus-visible:outline-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Loading spinner replaces the left icon */}
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}

      {/* Left icon (only if not loading) */}
      {!isLoading && Icon && iconPosition === 'left' && <Icon className="w-4 h-4" />}

      {children}

      {/* Right icon */}
      {!isLoading && Icon && iconPosition === 'right' && <Icon className="w-4 h-4" />}
    </button>
  );
}

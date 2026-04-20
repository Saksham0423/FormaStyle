/**
 * Badge Component — Tag/label indicator
 * 
 * WHY: Used for clothing categories, seasons, occasions, and
 * compatibility scores. Provides consistent pill-shaped labels
 * with color variants matching the design system.
 */

const variantStyles = {
  default: 'bg-surface-700 text-surface-200',
  primary: 'bg-primary-600/20 text-primary-300 border border-primary-600/30',
  accent: 'bg-accent-500/20 text-accent-300 border border-accent-500/30',
  success: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
  danger: 'bg-red-500/20 text-red-300 border border-red-500/30',
  info: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5
        text-xs font-medium rounded-full
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

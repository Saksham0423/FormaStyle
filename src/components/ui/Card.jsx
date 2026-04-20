/**
 * Card Component — Reusable card container
 * 
 * WHY: Provides a consistent card pattern with header/body/footer slots.
 * Uses the glass morphism utility for a modern, premium aesthetic.
 * Hover animation gives the UI an interactive, alive feel.
 */

export default function Card({
  children,
  className = '',
  hover = false,
  glow = false,
  padding = 'md',
  ...props
}) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`
        glass rounded-2xl relative overflow-hidden
        ${paddingStyles[padding]}
        ${hover ? 'transition-all duration-200 ease-out hover:-translate-y-1.5 hover:shadow-premium cursor-pointer transform-gpu' : ''}
        ${glow ? 'hover:shadow-glow-primary' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardHeader — Optional header slot for Card
 */
export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * CardTitle — Title within CardHeader
 */
export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-lg font-semibold text-surface-100 ${className}`}>
      {children}
    </h3>
  );
}

/**
 * CardDescription — Subtitle text within CardHeader
 */
export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-surface-400 mt-1 ${className}`}>
      {children}
    </p>
  );
}

/**
 * CardFooter — Optional footer slot with top border
 */
export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 border-t border-surface-700/50 ${className}`}>
      {children}
    </div>
  );
}

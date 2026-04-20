/**
 * Input Component — Accessible text input primitive
 * 
 * WHY: Wraps native <input> with consistent label, error message,
 * and icon support. Uses aria-invalid and aria-describedby for
 * screen reader accessibility — required for accessible form fields.
 * 
 * Uses forwardRef so parent components can attach refs for
 * focus management (e.g., auto-focus on modal open, scroll-to-error).
 */
import { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    icon: Icon = null,
    type = 'text',
    className = '',
    helpText = '',
    ...props
  },
  ref
) {
  // WHY useId: Generates a unique ID for aria-describedby linkage
  // so each input instance has a unique error message association.
  const uniqueId = useId();
  const inputId = props.id || `input-${uniqueId}`;
  const errorId = `${inputId}-error`;
  const helpId = `${inputId}-help`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-surface-200"
        >
          {label}
        </label>
      )}

      {/* Input wrapper with optional icon */}
      <div className="relative group">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Icon className={`w-4 h-4 transition-colors duration-300 ${error ? 'text-error' : 'text-surface-400 group-focus-within:text-accent-400'}`} />
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : helpText ? helpId : undefined}
          className={`
            w-full px-4 py-3 rounded-xl text-sm font-medium
            bg-surface-800/80 border text-surface-100
            placeholder:text-surface-500
            transition-all duration-300 ease-out
            focus:outline-none focus:ring-0 focus:border-transparent
            ${Icon ? 'pl-11' : ''}
            ${error
              ? 'border-error/50 focus:shadow-[0_0_20px_rgba(244,63,94,0.3)] focus:border-error bg-surface-900'
              : 'border-surface-700/50 hover:border-surface-500 focus:shadow-glow-accent focus:bg-surface-900 focus:border-accent-400'
            }
          `}
          {...props}
        />
      </div>

      {/* Help text */}
      {helpText && !error && (
        <p id={helpId} className="text-xs text-surface-400">
          {helpText}
        </p>
      )}

      {/* Error message — linked to input via aria-describedby */}
      {error && (
        <p id={errorId} className="text-xs text-red-400 flex items-center gap-1" role="alert">
          <span aria-hidden="true">•</span> {error}
        </p>
      )}
    </div>
  );
});

export default Input;

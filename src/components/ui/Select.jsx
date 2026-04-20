/**
 * Select Component — Styled dropdown primitive
 * 
 * WHY: Wraps native <select> with consistent styling plus label/error support.
 * Uses the same ARIA pattern as Input for accessibility.
 */
import { forwardRef, useId } from 'react';

const Select = forwardRef(function Select(
  { label, error, options = [], placeholder = 'Select an option', className = '', ...props },
  ref
) {
  const uniqueId = useId();
  const selectId = props.id || `select-${uniqueId}`;
  const errorId = `${selectId}-error`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-surface-200">
          {label}
        </label>
      )}

      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        className={`
          w-full px-4 py-2.5 rounded-xl text-sm appearance-none
          bg-surface-800 border text-surface-100
          transition-colors duration-200 cursor-pointer
          focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400
          ${error
            ? 'border-red-500 focus:ring-red-400/50 focus:border-red-400'
            : 'border-surface-700 hover:border-surface-500'
          }
        `}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && (
        <p id={errorId} className="text-xs text-red-400 flex items-center gap-1" role="alert">
          <span aria-hidden="true">•</span> {error}
        </p>
      )}
    </div>
  );
});

export default Select;

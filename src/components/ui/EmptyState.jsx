/**
 * EmptyState Component — Friendly placeholder for empty views
 * 
 * WHY: Showing a blank page when there's no data is poor UX.
 * This component provides a friendly illustration, message,
 * and call-to-action, guiding users toward the next step.
 */
import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in ${className}`}>
      {/* Icon with decorative ring */}
      {Icon && (
        <div className="mb-6 p-4 rounded-full bg-surface-800 border border-surface-700">
          <Icon className="w-10 h-10 text-surface-400" />
        </div>
      )}

      {/* Message */}
      <h3 className="text-lg font-semibold text-surface-200 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-surface-400 max-w-sm mb-6">{description}</p>
      )}

      {/* Call-to-action */}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

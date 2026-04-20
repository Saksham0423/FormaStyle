/**
 * Spinner Component — Loading indicator
 * 
 * WHY: A reusable loading spinner used in Suspense fallbacks,
 * async operations, and button loading states. Provides visual
 * feedback that something is happening, improving perceived performance.
 */
import { Loader2 } from 'lucide-react';

const sizeMap = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-10 h-10',
  xl: 'w-16 h-16',
};

export default function Spinner({ size = 'md', className = '', label = 'Loading...' }) {
  return (
    <div className={`flex items-center justify-center ${className}`} role="status" aria-label={label}>
      <Loader2 className={`${sizeMap[size]} animate-spin text-primary-400`} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

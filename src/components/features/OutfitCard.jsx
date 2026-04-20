/**
 * OutfitCard — Display card for a single outfit recommendation
 * 
 * WHY: Separated from OutfitRecommendations for:
 * 1. Single responsibility — handles only one outfit's display
 * 2. Reusability — could be used in a saved outfits page later
 * 3. Performance — React can skip re-rendering unchanged cards
 */
import { Sparkles, Save } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { capitalize } from '../../utils/formatters';
import { getCompatibilityLabel } from '../../utils/outfitEngine';

export default function OutfitCard({ outfit, onSave }) {
  const { label: compatLabel, color: compatColor } = getCompatibilityLabel(outfit.score);

  return (
    <Card hover className="animate-slide-up group" padding="none">
      {/* Header */}
      <div className="p-5 pb-0">
        <div className="flex items-start justify-between relative z-10">
          <div>
            <h3 className="text-base font-display font-bold text-surface-50 flex items-center gap-2 group-hover:text-primary-400 transition-colors">
              <Sparkles className="w-4 h-4 text-accent-400 animate-pulse-soft" />
              {outfit.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="primary">{capitalize(outfit.occasion)}</Badge>
              <span className={`text-xs font-semibold ${compatColor}`}>
                {outfit.score}% — {compatLabel}
              </span>
            </div>
          </div>

          {onSave && (
            <button
              onClick={() => onSave(outfit)}
              className="p-2 rounded-xl text-surface-400 hover:text-accent-400 hover:bg-surface-800 transition-colors"
              aria-label={`Save outfit: ${outfit.name}`}
            >
              <Save className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Items in outfit */}
      <div className="p-5 space-y-2 relative z-10 transition-transform duration-500 group-hover:-translate-y-1">
        <p className="text-xs text-surface-500 uppercase tracking-widest font-bold font-sans">
          Items in this outfit
        </p>
        <div className="space-y-2">
          {outfit.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-surface-900 border border-surface-800 group-hover:border-surface-700 transition-colors"
            >
              {/* Mini icon */}
              <div className="w-10 h-10 rounded-lg bg-surface-800 flex items-center justify-center flex-shrink-0">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <span className="text-lg">
                    {item.category === 'top' ? '👕' : item.category === 'bottom' ? '👖' : item.category === 'dress' ? '👗' : item.category === 'outerwear' ? '🧥' : item.category === 'footwear' ? '👟' : '💍'}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-surface-100 truncate">{item.name}</p>
                <p className="text-xs text-surface-500">{capitalize(item.category)}</p>
              </div>
              <span className={`text-xs font-bold ${getCompatibilityLabel(item.compatScore).color}`}>
                {item.compatScore}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Style notes — Interactive Reveal on Hover */}
      <div className="px-5 pb-5 overflow-hidden">
        <div className="p-4 rounded-xl bg-gradient-to-br from-primary-900/40 to-surface-900 border border-primary-500/20 transform translate-y-2 opacity-80 group-hover:translate-y-0 group-hover:opacity-100 group-hover:border-primary-400/50 transition-all duration-500 ease-out hover:shadow-glow-primary">
          <p className="text-xs text-primary-300 uppercase tracking-widest font-bold mb-2">
            Why this works
          </p>
          <ul className="space-y-2">
            {outfit.styleNotes.map((note, index) => (
              <li key={index} className="text-sm text-surface-200 flex items-start gap-2">
                <span className="text-primary-400 mt-0.5 flex-shrink-0 animate-pulse-soft">•</span>
                <span className="leading-snug">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

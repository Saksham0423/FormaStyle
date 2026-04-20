/**
 * WardrobeGrid — Responsive grid display of clothing items
 * 
 * WHY: Separated from WardrobePage to keep components focused.
 * WardrobeGrid handles only rendering; WardrobePage handles
 * layout, filters, and CRUD modal orchestration.
 * 
 * Supports grid and list view toggle for user preference.
 */
import { Shirt, Edit3, Trash2 } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { capitalize } from '../../utils/formatters';

const seasonColors = {
  spring: 'success',
  summer: 'accent',
  fall: 'warning',
  winter: 'info',
  all: 'default',
};

const categoryIcons = {
  top: '👕',
  bottom: '👖',
  dress: '👗',
  outerwear: '🧥',
  footwear: '👟',
  accessory: '💍',
};

export default function WardrobeGrid({
  items,
  viewMode = 'grid',
  onEdit,
  onDelete,
}) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-2">
        {items.map((item) => (
          <WardrobeListItem
            key={item.id}
            item={item}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((item) => (
        <WardrobeGridItem
          key={item.id}
          item={item}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

// ─── Grid View Card ───
function WardrobeGridItem({ item, onEdit, onDelete }) {
  return (
    <Card hover glow padding="none" className="group overflow-hidden">
      {/* Image placeholder */}
      <div className="relative aspect-[3/4] bg-surface-800 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center text-surface-600">
            <span className="text-4xl mb-2">{categoryIcons[item.category] || '👔'}</span>
            <Shirt className="w-8 h-8 opacity-30" />
          </div>
        )}

        {/* Hover actions overlay */}
        <div className="absolute inset-0 bg-surface-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
          <button
            onClick={() => onEdit(item)}
            className="p-3 rounded-full bg-surface-800/90 text-surface-100 hover:bg-primary-500 hover:text-white transition-all duration-150 transform-gpu hover:scale-110 shadow-lg"
            aria-label={`Edit ${item.name}`}
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-3 rounded-full bg-surface-800/90 text-surface-100 hover:bg-error hover:text-white transition-all duration-150 transform-gpu hover:scale-110 shadow-lg"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Item info */}
      <div className="p-4">
        <h3 className="font-medium text-surface-100 text-sm truncate">{item.name}</h3>
        <p className="text-xs text-surface-400 mt-0.5">{capitalize(item.category)}</p>

        <div className="flex flex-wrap gap-1.5 mt-3">
          <Badge variant={seasonColors[item.season] || 'default'}>
            {capitalize(item.season)}
          </Badge>
          <Badge variant="primary">{capitalize(item.occasion)}</Badge>
        </div>
      </div>
    </Card>
  );
}

// ─── List View Row ───
function WardrobeListItem({ item, onEdit, onDelete }) {
  return (
    <div className="glass rounded-xl p-4 flex items-center gap-4 group hover:border-surface-600 transition-colors">
      {/* Mini thumbnail */}
      <div className="w-12 h-12 rounded-lg bg-surface-800 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-lg">{categoryIcons[item.category] || '👔'}</span>
        )}
      </div>

      {/* Item info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-surface-100 text-sm truncate">{item.name}</h3>
        <div className="flex gap-1.5 mt-1">
          <Badge variant={seasonColors[item.season] || 'default'}>
            {capitalize(item.season)}
          </Badge>
          <Badge variant="primary">{capitalize(item.occasion)}</Badge>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(item)}
          className="p-2 rounded-lg text-surface-400 hover:text-primary-400 hover:bg-surface-800 transition-colors"
          aria-label={`Edit ${item.name}`}
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="p-2 rounded-lg text-surface-400 hover:text-red-400 hover:bg-surface-800 transition-colors"
          aria-label={`Delete ${item.name}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

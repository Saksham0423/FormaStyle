/**
 * WardrobeItemForm — Add/Edit form for wardrobe clothing items
 * 
 * WHY: Separated from WardrobePage for single responsibility.
 * Handles controlled inputs, tags management, and validation.
 * Used inside a Modal for both creating and editing items.
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import {
  CLOTHING_CATEGORIES,
  SEASONS,
  OCCASIONS,
} from '../../utils/constants';
import { validateWardrobeItem } from '../../utils/validation';

export default function WardrobeItemForm({
  initialData = null,
  onSubmit,
  onCancel,
  isLoading = false,
}) {
  const isEditMode = Boolean(initialData);

  // WHY useRef: Auto-focus the name input when form opens.
  // useRef gives us direct DOM access without re-renders.
  const nameInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    category: initialData?.category || '',
    tags: initialData?.tags || [],
    season: initialData?.season || 'all',
    occasion: initialData?.occasion || 'casual',
    imageUrl: initialData?.imageUrl || '',
    notes: initialData?.notes || '',
  });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  // Focus name input on mount
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  // WHY useCallback: Stable reference for the onChange handlers.
  const handleChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    setErrors((prev) => {
      if (prev[field]) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return prev;
    });
  }, []);

  // Tag management
  const handleAddTag = useCallback(() => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tag],
      }));
      setTagInput('');
    }
  }, [tagInput, formData.tags]);

  const handleRemoveTag = useCallback((tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  }, []);

  const handleTagKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddTag();
      }
    },
    [handleAddTag]
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateWardrobeItem(formData);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      await onSubmit(formData);
    },
    [formData, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <Input
        ref={nameInputRef}
        label="Item Name"
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
        error={errors.name}
        placeholder="e.g. Navy Blazer"
      />

      {/* Category & Season row */}
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Category"
          options={CLOTHING_CATEGORIES}
          value={formData.category}
          onChange={(e) => handleChange('category', e.target.value)}
          error={errors.category}
        />
        <Select
          label="Season"
          options={SEASONS}
          value={formData.season}
          onChange={(e) => handleChange('season', e.target.value)}
        />
      </div>

      {/* Occasion */}
      <Select
        label="Occasion"
        options={OCCASIONS}
        value={formData.occasion}
        onChange={(e) => handleChange('occasion', e.target.value)}
      />

      {/* Tags */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-surface-200">Tags</label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Add a tag and press Enter"
            className="flex-1"
          />
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleAddTag}
            icon={Plus}
            aria-label="Add tag"
          />
        </div>
        {formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-primary-600/20 text-primary-300 border border-primary-600/30"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-red-400 transition-colors"
                  aria-label={`Remove tag ${tag}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Image URL */}
      <Input
        label="Image URL (optional)"
        value={formData.imageUrl}
        onChange={(e) => handleChange('imageUrl', e.target.value)}
        placeholder="https://example.com/image.jpg"
        helpText="Paste a direct link to an image of this item"
      />

      {/* Notes */}
      <div className="space-y-1.5">
        <label htmlFor="item-notes" className="block text-sm font-medium text-surface-200">
          Notes (optional)
        </label>
        <textarea
          id="item-notes"
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Any special notes about this item..."
          rows={3}
          className="w-full px-4 py-2.5 rounded-xl text-sm bg-surface-800 border border-surface-700 text-surface-100 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-colors duration-200 resize-none hover:border-surface-500"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
          className="flex-1"
        >
          {isEditMode ? 'Save Changes' : 'Add Item'}
        </Button>
      </div>
    </form>
  );
}

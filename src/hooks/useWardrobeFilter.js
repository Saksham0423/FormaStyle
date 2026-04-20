/**
 * useWardrobeFilter Hook — Memoized wardrobe filtering & sorting
 * 
 * WHY: Filtering/sorting wardrobe items is an expensive operation
 * when the wardrobe grows large. useMemo ensures we only recompute
 * when the items array or filter criteria actually change — not on
 * every render.
 * 
 * useCallback is used for filter setters to prevent child components
 * (filter dropdowns, search input) from re-rendering unnecessarily.
 */
import { useState, useMemo, useCallback, useContext } from 'react';
import { WardrobeContext } from '../context/WardrobeContext';

export default function useWardrobeFilter() {
  const context = useContext(WardrobeContext);

  if (!context) {
    throw new Error(
      'useWardrobeFilter must be used within a WardrobeProvider.'
    );
  }

  const { items } = context;

  // Filter state
  const [filters, setFilters] = useState({
    category: '',
    season: '',
    occasion: '',
    search: '',
  });

  // Sort state
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'name'

  // WHY useMemo: This is the core optimization. Without it, filtering
  // would run on every render — even unrelated state changes (like modal open).
  // useMemo caches the result and only recomputes when items or filters change.
  const filteredItems = useMemo(() => {
    let result = [...items];

    // Apply category filter
    if (filters.category) {
      result = result.filter((item) => item.category === filters.category);
    }

    // Apply season filter
    if (filters.season) {
      result = result.filter(
        (item) => item.season === filters.season || item.season === 'all'
      );
    }

    // Apply occasion filter
    if (filters.occasion) {
      result = result.filter((item) => item.occasion === filters.occasion);
    }

    // Apply search filter (name and tags)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(searchLower) ||
          (item.tags && item.tags.some((tag) => tag.toLowerCase().includes(searchLower)))
      );
    }

    // Apply sorting
    switch (sortBy) {
      case 'oldest':
        result.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateA - dateB;
        });
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        result.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateB - dateA;
        });
        break;
    }

    return result;
  }, [items, filters, sortBy]);

  // WHY useCallback: Filter setters are passed to dropdown components.
  // Stable references prevent those components from re-rendering.
  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ category: '', season: '', occasion: '', search: '' });
    setSortBy('newest');
  }, []);

  // Count of active filters (for UI indicator)
  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter((v) => v !== '').length;
  }, [filters]);

  return {
    filteredItems,
    filters,
    sortBy,
    setFilter,
    setSortBy,
    clearFilters,
    activeFilterCount,
    totalCount: items.length,
    filteredCount: filteredItems.length,
  };
}

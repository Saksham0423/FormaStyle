/**
 * Wardrobe Context — Wardrobe Items State Management
 * 
 * WHY: Wardrobe items are used in the Wardrobe page, Dashboard,
 * and Outfit Recommendations. Context centralizes the data and
 * CRUD operations so all views stay in sync.
 * 
 * Provides: items array, CRUD methods, loading/error states.
 */
import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import {
  addWardrobeItem,
  getWardrobeItems,
  updateWardrobeItem,
  deleteWardrobeItem,
} from '../services/wardrobeService';
import useAuth from '../hooks/useAuth';

export const WardrobeContext = createContext(null);

export function WardrobeProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch wardrobe items when user changes
  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }

    const fetchItems = async () => {
      setLoading(true);
      setError(null);
      try {
        const wardrobeItems = await getWardrobeItems(user.uid);
        setItems(wardrobeItems);
      } catch (err) {
        console.error('Failed to fetch wardrobe items:', err);
        setError('Failed to load your wardrobe. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [user]);

  // WHY useCallback for all CRUD handlers:
  // These are passed as props to child components (WardrobeGrid, WardrobeItemForm).
  // Without memoization, every state change would create new function references,
  // causing all children to re-render even if their props haven't changed.

  const addItem = useCallback(
    async (itemData) => {
      if (!user) return;
      setLoading(true);
      try {
        const newId = await addWardrobeItem(user.uid, itemData);
        // Optimistic update: add item to local state immediately
        const newItem = {
          id: newId,
          ...itemData,
          createdAt: new Date(),
        };
        setItems((prev) => [newItem, ...prev]);
        return newId;
      } catch (err) {
        console.error('Failed to add wardrobe item:', err);
        setError('Failed to add item. Please try again.');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const editItem = useCallback(
    async (itemId, updates) => {
      if (!user) return;
      try {
        await updateWardrobeItem(user.uid, itemId, updates);
        // Update local state to keep UI in sync
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId ? { ...item, ...updates } : item
          )
        );
      } catch (err) {
        console.error('Failed to update wardrobe item:', err);
        setError('Failed to update item. Please try again.');
        throw err;
      }
    },
    [user]
  );

  const removeItem = useCallback(
    async (itemId) => {
      if (!user) return;
      try {
        await deleteWardrobeItem(user.uid, itemId);
        // Remove from local state immediately (optimistic delete)
        setItems((prev) => prev.filter((item) => item.id !== itemId));
      } catch (err) {
        console.error('Failed to delete wardrobe item:', err);
        setError('Failed to delete item. Please try again.');
        throw err;
      }
    },
    [user]
  );

  const clearError = useCallback(() => setError(null), []);

  // WHY useMemo: Prevents all context consumers from re-rendering
  // unless the values they depend on actually change.
  const value = useMemo(
    () => ({
      items,
      loading,
      error,
      addItem,
      editItem,
      removeItem,
      clearError,
    }),
    [items, loading, error, addItem, editItem, removeItem, clearError]
  );

  return (
    <WardrobeContext.Provider value={value}>
      {children}
    </WardrobeContext.Provider>
  );
}

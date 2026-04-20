/**
 * useProfileSync Hook — Debounced auto-save for profile data
 * 
 * WHY: During onboarding, we want changes to auto-save to Firestore
 * without firing a network request on every keystroke. This hook
 * debounces saves using useRef to persist the timer across renders.
 * 
 * PATTERN: useRef for the debounce timer because:
 * 1. setTimeout IDs are not render-related state
 * 2. Storing them in state would cause unnecessary re-renders
 * 3. useRef persists the value across renders without triggering updates
 */
import { useContext, useRef, useCallback } from 'react';
import { StyleContext } from '../context/StyleContext';

export default function useProfileSync() {
  const context = useContext(StyleContext);

  if (!context) {
    throw new Error(
      'useProfileSync must be used within a StyleProvider. ' +
        'Wrap your component tree with <StyleProvider>.'
    );
  }

  const { profile, updateProfile, saveProfile, loading, hasProfile } = context;

  // WHY useRef: The debounce timer ID needs to persist across renders
  // but should NOT trigger re-renders when it changes.
  const debounceTimerRef = useRef(null);

  // WHY useCallback: This function is passed to form input onChange handlers.
  // Memoizing ensures child components don't re-render unnecessarily.
  const updateAndAutoSave = useCallback(
    (updates, delay = 2000) => {
      // Immediately update local state for responsive UI
      updateProfile(updates);

      // Clear previous timer (debounce pattern)
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer to save after delay
      debounceTimerRef.current = setTimeout(async () => {
        try {
          await saveProfile({ ...profile, ...updates });
        } catch (err) {
          console.error('Auto-save failed:', err);
        }
      }, delay);
    },
    [updateProfile, saveProfile, profile]
  );

  // Immediate save (for explicit "Save" button clicks)
  const saveNow = useCallback(async () => {
    // Clear any pending debounced save
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    await saveProfile();
  }, [saveProfile]);

  return {
    profile,
    loading,
    hasProfile,
    updateProfile,
    updateAndAutoSave,
    saveNow,
  };
}

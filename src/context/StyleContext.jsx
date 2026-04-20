/**
 * Style Context — Body Profile State Management
 * 
 * WHY: The body profile is needed across multiple pages (onboarding,
 * dashboard, outfit recommendations). Context avoids fetching it
 * separately in each component and keeps profile data in sync.
 * 
 * Stores: bodyShape, measurements, undertone, lifestyle, preferences
 * Syncs with Firestore via profileService.
 */
import { createContext, useState, useCallback, useMemo, useEffect } from 'react';
import { getBodyProfile, saveBodyProfile } from '../services/profileService';
import useAuth from '../hooks/useAuth';

export const StyleContext = createContext(null);

// Default profile shape — ensures controlled components always have defined values
const DEFAULT_PROFILE = {
  bodyShape: '',
  shoulderWidth: '',
  bustChest: '',
  waist: '',
  hips: '',
  height: '',
  skinUndertone: '',
  lifestyle: '',
  preferences: { colors: [], avoidPatterns: [] },
};

export function StyleProvider({ children }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  // Load profile from Firestore when user changes (login/logout)
  useEffect(() => {
    if (!user) {
      setProfile(DEFAULT_PROFILE);
      setHasProfile(false);
      return;
    }

    const loadProfile = async () => {
      setLoading(true);
      try {
        const data = await getBodyProfile(user.uid);
        if (data) {
          setProfile({ ...DEFAULT_PROFILE, ...data });
          setHasProfile(true);
        } else {
          setProfile(DEFAULT_PROFILE);
          setHasProfile(false);
        }
      } catch (err) {
        console.error('Failed to load body profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  // WHY useCallback: updateProfile is called frequently from form handlers.
  // Memoizing it prevents ProfileForm from re-rendering unnecessarily.
  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  // Save profile to Firestore
  const saveProfile = useCallback(
    async (data = null) => {
      if (!user) return;
      setLoading(true);
      try {
        const dataToSave = data || profile;
        await saveBodyProfile(user.uid, dataToSave);
        setHasProfile(true);
      } catch (err) {
        console.error('Failed to save body profile:', err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, profile]
  );

  // WHY useMemo: Prevents context consumers from re-rendering
  // unless the actual data they depend on changes.
  const value = useMemo(
    () => ({
      profile,
      loading,
      hasProfile,
      updateProfile,
      saveProfile,
    }),
    [profile, loading, hasProfile, updateProfile, saveProfile]
  );

  return (
    <StyleContext.Provider value={value}>
      {children}
    </StyleContext.Provider>
  );
}

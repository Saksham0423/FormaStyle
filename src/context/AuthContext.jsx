/**
 * Authentication Context
 * 
 * WHY Context API: Auth state (current user, loading, errors) is needed
 * across many components — Navbar, ProtectedRoute, Dashboard, etc.
 * Context API avoids "prop drilling" the user object through every level.
 * 
 * This context wraps the entire app and provides:
 * - user: current Firebase user or null
 * - loading: true while auth state is being resolved
 * - login/signup/logout: async action functions
 * 
 * Uses onAuthStateChanged to persist sessions across page reloads.
 * Firebase stores the auth token in IndexedDB, and this listener
 * re-hydrates the user on mount.
 */
import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { signUp, signIn, signOutUser, onAuthChange, updateUserDisplayName } from '../services/authService';
import { createUserDoc } from '../services/profileService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until first auth check
  const [error, setError] = useState(null);

  // Listen for auth state changes on mount.
  // WHY useEffect with cleanup: onAuthChange returns an unsubscribe function.
  // We MUST clean it up to prevent memory leaks when AuthProvider unmounts.
  useEffect(() => {
    const unsubscribe = onAuthChange((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // WHY useCallback: These functions are passed through context value.
  // Without memoization, every component consuming AuthContext would
  // re-render on any auth state change, even if they only use login().
  const login = useCallback(async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const result = await signIn(email, password);
      return result.user;
    } catch (err) {
      const message = getAuthErrorMessage(err.code);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    setError(null);
    setLoading(true);
    try {
      const result = await signUp(email, password);

      // Update Firebase Auth profile with display name
      if (displayName) {
        await updateUserDisplayName(result.user, displayName);
      }

      // Create a user document in Firestore for additional data
      await createUserDoc(result.user.uid, {
        email,
        displayName: displayName || '',
      });

      return result.user;
    } catch (err) {
      const message = getAuthErrorMessage(err.code);
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    try {
      await signOutUser();
    } catch (err) {
      setError('Failed to sign out. Please try again.');
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // WHY useMemo: The context value object is recreated on every render.
  // useMemo ensures it only changes when its dependencies change,
  // preventing unnecessary re-renders of all context consumers.
  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      login,
      signup,
      logout,
      clearError,
    }),
    [user, loading, error, login, signup, logout, clearError]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Map Firebase auth error codes to user-friendly messages.
 * WHY: Firebase error codes are technical and unhelpful for end users.
 */
function getAuthErrorMessage(code) {
  const messages = {
    'auth/email-already-in-use': 'This email is already registered. Try logging in.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/weak-password': 'Password should be at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/invalid-credential': 'Invalid email or password. Please check and try again.',
  };
  return messages[code] || 'An unexpected error occurred. Please try again.';
}

/**
 * Authentication Service
 * 
 * WHY: Separates Firebase Auth logic from UI components (separation of concerns).
 * Components call these functions without knowing Firebase internals.
 * This makes testing easier and allows swapping auth providers in the future.
 * 
 * Uses Firebase v9+ modular syntax for optimal tree-shaking.
 * 
 * DEMO MODE: When Firebase is not configured, functions throw descriptive
 * errors so the UI can show appropriate messages.
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebaseApp';

/**
 * Guard that throws if Firebase is not configured.
 * Provides a clear message instead of cryptic null-pointer errors.
 */
const requireFirebase = () => {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured. Please create a .env file with your Firebase credentials. ' +
      'See .env.example for the required variables.'
    );
  }
};

/**
 * Register a new user with email and password.
 * @param {string} email - User's email address
 * @param {string} password - User's chosen password
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signUp = async (email, password) => {
  requireFirebase();
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential;
};

/**
 * Sign in an existing user.
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signIn = async (email, password) => {
  requireFirebase();
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential;
};

/**
 * Sign out the currently authenticated user.
 * @returns {Promise<void>}
 */
export const signOutUser = async () => {
  requireFirebase();
  await signOut(auth);
};

/**
 * Subscribe to authentication state changes.
 * WHY: Firebase persists auth state in IndexedDB by default.
 * This listener fires on page load with the persisted user,
 * enabling seamless session persistence without tokens or cookies.
 * 
 * @param {function} callback - Called with user object or null
 * @returns {function} Unsubscribe function to clean up the listener
 */
export const onAuthChange = (callback) => {
  if (!isFirebaseConfigured || !auth) {
    // In demo mode, immediately report no user and return a no-op unsubscribe
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

/**
 * Update the user's display name in Firebase Auth profile.
 * @param {import('firebase/auth').User} user - Firebase user object
 * @param {string} displayName - New display name
 * @returns {Promise<void>}
 */
export const updateUserDisplayName = async (user, displayName) => {
  requireFirebase();
  await updateProfile(user, { displayName });
};

/**
 * Firebase Application Configuration
 * 
 * WHY: Centralizes Firebase initialization using the v9+ modular SDK.
 * This modular approach enables tree-shaking, meaning only the Firebase
 * code we actually use gets bundled — reducing final bundle size.
 * 
 * All Firebase service instances (auth, db) are initialized here once
 * and exported for use throughout the application.
 * 
 * GRACEFUL FALLBACK: If Firebase config is missing (no .env file),
 * the app still renders with mock-safe exports. This allows UI development
 * and testing without a live Firebase project.
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase config loaded from environment variables for security.
// These values are safe to expose client-side (Firebase uses security rules, not secret keys).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if Firebase is properly configured
const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'your_api_key_here' &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== 'your_project_id_here'
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  // Initialize Firebase — this must happen before any service is used
  app = initializeApp(firebaseConfig);

  // Export initialized service instances
  // WHY: By exporting these directly, any module can import the exact
  // service it needs without re-initializing Firebase.
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  console.warn(
    '⚠️ Firebase is not configured. Create a .env file from .env.example with your Firebase credentials.\n' +
    'The app will run in demo mode without backend functionality.'
  );
}

export { auth, db, isFirebaseConfigured };
export default app;

/**
 * useAuth Hook — Convenient accessor for AuthContext
 * 
 * WHY custom hook: Provides a cleaner API than useContext(AuthContext)
 * in every component. Also adds a safety check — if a component tries
 * to use auth outside the provider, it throws a descriptive error
 * instead of silently returning undefined (which would cause cryptic bugs).
 */
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider. ' +
        'Wrap your component tree with <AuthProvider> in main.jsx.'
    );
  }

  return context;
}

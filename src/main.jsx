/**
 * main.jsx — Application entry point
 * 
 * WHY Provider ordering matters:
 * 1. ToastProvider — outermost, so any component can show toasts
 * 2. AuthProvider — provides user context to all children
 * 3. StyleProvider — depends on AuthContext (reads user.uid)
 * 4. WardrobeProvider — depends on AuthContext (reads user.uid)
 * 
 * StyleProvider and WardrobeProvider MUST be inside AuthProvider
 * because they call useAuth() to get the current user's UID
 * for Firestore queries.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { StyleProvider } from './context/StyleContext.jsx';
import { WardrobeProvider } from './context/WardrobeContext.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <StyleProvider>
          <WardrobeProvider>
            <App />
          </WardrobeProvider>
        </StyleProvider>
      </AuthProvider>
    </ToastProvider>
  </StrictMode>
);

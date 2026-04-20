# FormaStyle — Body-Aware Personal Styling Engine

A production-ready React application that generates personalized style blueprints based on user body type, proportions, and lifestyle. Includes a digital wardrobe manager and smart outfit pairing engine.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Build Tool | Vite 6.x |
| UI Framework | React 18+ |
| Routing | React Router DOM v6 |
| Styling | Tailwind CSS v4 (Vite plugin) |
| Icons | Lucide React |
| State Management | React Context API + Custom Hooks |
| Backend | Firebase v9+ (Auth + Firestore) |
| Performance | React.lazy, Suspense, useMemo, useCallback, useRef |

## 📁 Architecture

```
src/
├── assets/                # Static assets
├── components/
│   ├── ui/                # Reusable primitives (Button, Input, Modal, Card, etc.)
│   └── features/          # Feature-specific (ProfileForm, WardrobeGrid, OutfitCard)
├── context/               # React Context providers (Auth, Style, Wardrobe)
├── hooks/                 # Custom hooks (useAuth, useProfileSync, useWardrobeFilter)
├── pages/                 # Route-level components (Dashboard, Wardrobe, Login, etc.)
├── services/              # Firebase initialization + CRUD service functions
├── utils/                 # Constants, validation, formatters, outfit engine
├── App.jsx                # Router + lazy loading + protected routes
└── main.jsx               # Entry point + provider tree
```

### Key Architectural Decisions

- **Separation of Concerns**: Services handle Firebase, hooks handle logic, components handle UI
- **Context API**: Used for auth, body profile, and wardrobe state (avoids prop drilling)
- **Lazy Loading**: All pages are code-split via `React.lazy` for smaller initial bundles
- **Optimistic Updates**: Wardrobe CRUD updates local state immediately, then syncs with Firestore
- **Debounced Auto-Save**: Profile form auto-saves to Firestore with debounce to reduce writes

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Firebase project with Authentication and Firestore enabled

### Setup

1. **Clone and install**:
   ```bash
   npm install
   ```

2. **Configure Firebase**:
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable **Email/Password** authentication
   - Create a **Firestore Database**
   - Copy your Firebase config values
   - Create a `.env` file from the template:
     ```bash
     cp .env.example .env
     ```
   - Fill in your Firebase credentials in `.env`

3. **Deploy Firestore Security Rules**:
   - Copy the contents of `firestore.rules` to your Firebase Console → Firestore → Rules

4. **Start development server**:
   ```bash
   npm run dev
   ```

## 🔒 Security

- Firebase Security Rules ensure users can only access their own data
- Auth tokens are managed by Firebase SDK (stored in IndexedDB)
- Environment variables are used for Firebase config (safe for client-side)
- No sensitive data is stored client-side beyond what Firebase manages

## ⚡ Performance Optimizations

| Technique | Where Used | Purpose |
|---|---|---|
| `React.lazy` + `Suspense` | App.jsx, DashboardPage | Code-splitting for faster initial load |
| `useMemo` | useWardrobeFilter, OutfitRecommendations | Avoid expensive recomputations |
| `useCallback` | All CRUD handlers, form handlers | Stable references prevent child re-renders |
| `useRef` | WardrobePage, Modal, useProfileSync | DOM access & timer persistence without re-renders |
| Optimistic updates | WardrobeContext | Instant UI feedback before server confirms |
| Debounced saves | useProfileSync | Reduce Firestore writes during typing |

## 📄 License

Built for academic purposes — End-Term Project.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Vite dev server
npm run build     # production build (target es2015)
npm run lint      # eslint .
npm run preview   # serve the built bundle
```

There is no test runner configured. The README is the unmodified Vite template; the package name (`market-toll-terms-conditions`) is a leftover and doesn't describe the app.

## Architecture

Markettoll web client: a React 18 + Vite SPA (plain JSX, no TypeScript) styled with Tailwind. It serves both marketplace users (`client` role: products, services, jobs, cart, chat, boosts, subscriptions) and affiliates (`influencer` role: `/affiliate`, wallet, personal info).

- **Entry/providers**: `src/main.jsx` nests `BrowserRouter` → `AuthContextProvider` → `AddProductProvider` → `CartProductContextProvider` → `SearchedProductProvider` → `App`. All global state lives in `src/context/` (React context, no Redux).
- **Auth**: there is no token refresh or cookie flow in practice. The logged-in user (including `token` and `role`) is read synchronously from `localStorage["user"]` in `authContext.jsx`, which also fetches `/users/profile` and writes online/offline presence to Firestore (`status/{userId}`) on tab visibility changes. API calls are made directly with `axios` and an explicit `Authorization: Bearer ${user?.token}` header inside components.
- **Routing** (`src/routes/AppRoutes.jsx`): public pages are wrapped in `<Layout page={...}>` (Navbar + Footer + admin chat button). Protected pages are wrapped in `RoleProtectedRoute`, which enforces a per-role **allowlist of path patterns** (`allowedPathsForRoles`). **Adding a new protected route requires adding its path to that allowlist** or it silently redirects (`/` for clients, `/affiliate` for influencers). Any path containing `services` bypasses the check.
- **Backend config**: `src/api/api.js` holds `BASE_URL` (`https://backend.markettoll.com/api/v1`, with dev/tunnel alternatives commented out) and the Stripe publishable key. Switch environments by editing/commenting lines there; there are no `.env` files.
- **Firebase** (`src/firebase/`): Firestore powers chat (`components/Chat`, `ChatV2`; `pages/chat/ChatV2`) and presence; FCM token handling is in `getFcmToken.js`. `firebase.js` re-exports the Firestore helpers used across the app.
- **Source layout**: `src/pages/<area>/` are route-level screens that mostly compose feature components from `src/components/<Area>/`; shared UI is in `src/components/Global/`; static option lists in `src/constants/`. Static images are served from `public/`.
- Legal pages (`Policies/`) are public and rendered without `Layout`.

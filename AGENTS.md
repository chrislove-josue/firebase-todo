# AGENTS.md

## Project overview

React + Vite todo app using Firebase Auth and Firestore. Plain JSX — no TypeScript. Firebase project: `auth-68eda`.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm run lint` — runs **Oxlint** (not ESLint). Config at `.oxlintrc.json`
- `npm run preview` — preview production build
- `npx firebase emulators:start` — starts all configured emulators (Auth :9099, Firestore :8080, App Hosting :5002, etc.)

No test framework or typecheck is configured.

## Structure

- `src/main.jsx` — React entry, mounts `<App />`
- `src/App.jsx` — root component, routes between `<Login>` and `<TodoList>` based on auth state
- `src/components/` — `Login.jsx`, `TodoList.jsx`
- `src/context/AuthContext.jsx` — auth context provider
- `src/firebase.js` — Firebase init, exports `auth` and `db`
- `src/Apps.jsx` — unused Vite template boilerplate (do not import)

## Gotchas

- `npm run lint` uses **Oxlint**, not ESLint. Do not add ESLint config.
- Firebase config is hardcoded in `src/firebase.js` (no env vars).
- No `.env` files — secrets are not loaded from environment.
- `firebase copy.json` exists in root (appears to be a duplicate/backup of `firebase.json`).
- Firebase agent skills are installed (see `skills-lock.json` and `.agents/skills/`). Use them for Firebase-specific tasks.

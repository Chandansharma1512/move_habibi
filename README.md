# Move Habibi

UAE automotive marketplace — **Every ride has a next.**

Single Expo (React Native) codebase for **web + iOS + Android**, consuming the existing Move Habibi API.

## Stack

- Expo SDK 58 + Expo Router
- React Native Web
- TypeScript
- TanStack Query
- i18next (EN / AR + RTL)
- JWT auth (`expo-secure-store` on native, `localStorage` on web)

## Prerequisites

- Node.js 20+ (22 recommended)
- npm
- For iOS: macOS + Xcode (or Expo Go)
- For Android: Android Studio / emulator (or Expo Go)

## Environment

Copy `.env.example` to `.env` (optional):

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | API base URL (no trailing slash) | `https://poised-hotpink-octopus-82.hostingersite.com/api/v1` |

Never put API docs Basic-auth credentials in the app or git.

## Run

```bash
npm install

# Web (SPA mode — app.json web.output = "single")
npm run web
# or: npx expo start --web
# Open the URL Expo prints (usually http://localhost:8081). Hard-refresh after config changes.

# iOS / Android (dev server + Expo Go / simulator)
npm start
npm run ios
npm run android
```

Web opens at `http://localhost:3000` by default (`npm run web`). The staging API CORS allowlist currently includes `http://localhost:3000` (not 8081).

## App routes (locale-prefixed)

| Path | Purpose |
|---|---|
| `/en`, `/ar` | Home |
| `/[locale]/cars` | Browse + filters |
| `/[locale]/cars/[slug]` | Vehicle detail |
| `/[locale]/sell/...` | Sell wizard (details → photos → preview → payment → success) |
| `/[locale]/dealers` | Dealer directory |
| `/[locale]/wanted` | Wanted board |
| `/[locale]/auth/login\|register` | Auth |
| `/[locale]/account/*` | Account, favorites, listings, settings |
| `/[locale]/about\|contact\|faqs\|terms\|privacy` | CMS stubs |

Bottom tabs (native / narrow web): Home · Browse · Sell · Messages · Account.

## API notes

- Envelope: `{ success, message, data }` (+ `errors` on failure)
- Auth: `Authorization: Bearer <JWT>`
- Private listing fee: AED 59 / 30 days; payment uses **mock** `POST /vehicles/payments/{paymentId}/complete` until a real gateway is chosen
- If `GET /health` reports `database.connected: false`, list/detail screens show a friendly unavailable banner and retry — the app shell still boots

## Project layout

```
app/                 # Expo Router screens
src/api/             # API modules (no ad-hoc URLs in UI)
src/components/      # Shared UI
src/features/        # Feature helpers (sell wizard)
src/i18n/            # EN + AR copy
src/providers/       # Auth + React Query
src/theme/           # Design tokens (charcoal / sand / teal)
```

## Out of scope (this foundation PR)

Full admin polish, real payment gateway, final branding assets, complete Arabic copy, Wanted business rules.

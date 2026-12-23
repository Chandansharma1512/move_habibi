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

- **Node.js ≥ 22.13** (Expo SDK 58). Declared in `package.json` `engines` and `.nvmrc` (`22`).
- npm (ships with Node)
- For iOS: **macOS** + Xcode (or Expo Go / a development build). Local iOS simulator work is Mac-only.
- For Android: Android Studio / emulator (or Expo Go / a development build)
- Web: any platform with Node ≥ 22.13 (`npm run web`)

If `node -v` is below 22.13, upgrade before `npm install` / `npx expo start` — older Node often fails Metro or Expo CLI on SDK 58. On Mac with nvm: `nvm install` (reads `.nvmrc`) then `nvm use`.

## Environment

Copy `.env.example` to `.env` (optional):

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | API base URL (no trailing slash) | `https://poised-hotpink-octopus-82.hostingersite.com/api/v1` |
| `EXPO_PUBLIC_SITE_URL` | Public web origin for canonical / hreflang / Open Graph (no trailing slash) | Browser `origin` on web; unset on native |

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

Production web export:

```bash
npx expo export -p web          # root host (output in dist/)
npm run export:web:pages        # GitHub Pages project path /move_habibi
```

GitHub Pages also needs SPA fallback (`404.html`, written by the Pages export) and `.nojekyll` so `/_expo` assets are served.

Typecheck:

```bash
npx tsc --noEmit
```

## App routes (locale-prefixed)

| Path | Purpose |
|---|---|
| `/en`, `/ar` | Home — hero search → `/cars` with query params |
| `/[locale]/cars` | Browse — advanced filters, Private/Dealer, sort, load more |
| `/[locale]/cars/[slug]` | Vehicle detail — gallery, specs, favorite, chat, report |
| `/[locale]/dealers` | Dealer directory (+ search / pagination) |
| `/[locale]/dealers/[slug]` | Dealer profile + inventory |
| `/[locale]/wanted` | Wanted board |
| `/[locale]/wanted/new` | Create wanted post (auth) |
| `/[locale]/sell/...` | Sell wizard: details → photos (4–15) → preview → payment (mock) → success |
| `/[locale]/account/listings` | My Listings — status filters, edit drafts, renew |
| `/[locale]/dealer/packages` | Dealer packages + mock subscribe |
| `/[locale]/dealer/subscription` | Current dealer subscription |
| `/[locale]/auth/login\|register` | Auth |
| `/[locale]/account/*` | Account, favorites, listings, settings |
| `/[locale]/about\|contact\|faqs\|terms\|privacy` | CMS stubs |

Bottom tabs (native / narrow web): Home · Browse · Sell · Messages · Account.

## Browse query params

Deep-link friendly filters map to `GET /vehicles`:

`q`, `make_id`, `model_id`, `emirate`, `city`, `year_min`, `year_max`, `price_min`, `price_max`, `mileage_min`, `mileage_max`, `transmission`, `fuel_type`, `body_type`, `colour`, `listing_type`, `sort`, `page`, `limit`.

Example: `/en/cars?listing_type=dealer&emirate=Dubai&sort=price_asc`

## API notes

- Envelope: `{ success, message, data }` (+ `errors` on failure)
- Auth: `Authorization: Bearer <JWT>`
- Private listing fee: AED 59 / 30 days; payment uses **mock** `POST /vehicles/payments/{paymentId}/complete` until a real gateway is chosen
- If `GET /health` reports `database.connected: false`, list/detail screens show a friendly unavailable banner and retry — the app shell still boots. No parallel mock backend is used.

## Project layout

```
app/                 # Expo Router screens
src/api/             # API modules (no ad-hoc URLs in UI)
src/components/      # Shared UI (filters, tiles, states)
src/features/        # Feature helpers (sell wizard)
src/i18n/            # EN + AR copy
src/providers/       # Auth + React Query
src/theme/           # Design tokens (charcoal / sand / teal)
src/utils/           # Formatters + browse filter helpers
```

## Sell wizard

Private flow: **Details → Photos (4–15, watermark server-side) → Preview → Payment (AED 59 / 30 days, mock complete) → Success**. Draft id persists in AsyncStorage so sellers can resume from My Listings. Dealer `listing_type` branches payment to subscription when endpoints respond.

## Web SEO notes

The app ships as a web SPA (`app.json` → `web.output: "single"`). Route screens set document title, description, Open Graph, and `hreflang` (`en` / `ar`) via `expo-router/head` (`SeoHead`). Set `EXPO_PUBLIC_SITE_URL` in production so canonical and alternate links are absolute. Full static prerender / sitemap can land when the web host switches off SPA mode.

## Out of scope (later phases)

Real payment gateway, final branding assets, dealer entitlement matrix, Wanted business rules (interim placeholders in UI).

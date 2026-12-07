# CodeLab VTYS — Mobile

Expo Router client for the CodeLab monorepo. It mirrors `apps/web` routes and calls the same Next.js API.

## Setup

```bash
# From repo root
npm install
cp apps/mobile/.env.example apps/mobile/.env
```

Point `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_APP_URL` at your running web app (`npm run dev -w web`).

## Run

```bash
npm run dev:mobile
# or
npm run start -w mobile
```

Scan the QR code with Expo Go, or press `a` / `i` for Android / iOS simulators.

## Content sync

After web lesson or exercise content changes:

```bash
npm run content:sync -w mobile
```

This runs `content:catalog` on web, copies `generated-catalog.json` to `assets/catalog.json`, and refreshes `assets/data/exercises.json`, `exams.json`, and `sample-databases.json`.

## Typecheck & tests

```bash
npm run typecheck -w mobile
npm run test -w mobile
```

See [FEATURE_MAP.md](./FEATURE_MAP.md) for web route → screen mapping.

## Troubleshooting

### Cannot reach API / endless loading

1. Confirm `apps/web` is running (`npm run dev -w web`) and loads in a desktop browser.
2. Set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`:
   - **Android Emulator:** `http://10.0.2.2:3000` (not `localhost`)
   - **iOS Simulator:** `http://localhost:3000`
   - **Physical device:** `http://<your-PC-LAN-IP>:3000` — same Wi‑Fi as the phone; allow inbound TCP 3000 in Windows Firewall.
3. Restart Expo after env changes: `npx expo start -c`.
4. On **Home** or **More**, tap the API online/offline chip to re-check `/api/health`.

### WebView lessons or Try-it blank

`EXPO_PUBLIC_APP_URL` must be reachable from the device (same rules as the API URL).

### Rate limit (429) on SQL, DB Lab, or AI tutor

The API sends `Retry-After` / `retryAfterSec`. Error banners include the wait time when available.

## Authentication and progress

Mobile uses the same server session model as `apps/web`:

| Layer | Storage | Used for |
| --- | --- | --- |
| Guest | `AsyncStorage` `codelab_session` (UUID) | Sent as `Cookie: codelab_session=…` on every API call; anonymous lesson progress |
| Signed-in | `codelab_auth_token` + `codelab_auth_user` | HMAC token from `POST /api/auth/mobile`; sent as `Authorization: Bearer …` and `x-codelab-session` |

**Sign-in flow**

1. User opens **More → Sign in** (`EXPO_PUBLIC_FF_SIGNIN`; on by default in `__DEV__` when unset).
2. App calls `POST {EXPO_PUBLIC_API_URL}/api/auth/mobile` with `{ email, password }` (same `AUTH_DEMO_*` as web NextAuth).
3. Web returns `{ user: { id, email, name }, sessionToken }` where `sessionToken` is `base64url(payload).hmac` signed with `AUTH_SECRET` (30-day TTL).
4. Mobile stores user + token; `apiFetch` still sends the guest `codelab_session` cookie but progress routes key off the authenticated `user.id` when the bearer token is valid.

**Progress merge**

- Before sign-in, completions are stored under the anonymous session UUID.
- After sign-in, new completions attach to the demo user id (`email` for the demo account). Existing guest progress is not auto-merged (same as web: login switches the progress key).
- Sign out: call `clearAuthSession()` from `@/lib/session` (guest UUID is kept).

**Server requirements**

- `AUTH_SECRET` must be set on the web app (see repo root `.env.example`). Without it, `/api/auth/mobile` returns 503 and tokens are not issued.
- Rate limiting uses the shared `guardApiRequest` middleware on `/api/auth/mobile`.

**Sign-up (demo profile)**

1. **More → Sign up** — enter a display name (used on certificates).
2. App calls `POST /api/auth/mobile/register` when the API is up; otherwise saves a **local-only** profile (`setLocalProfile`).
3. Web signup remains demo-only; mobile register mirrors that (no real password accounts).

## Offline SQL

- Online: `POST /api/sql/run` (Postgres/SQLite sandbox on the server).
- Offline: `expo-sqlite` in `lib/local-sqlite.ts` using the **last cached `seedSql`** (`readCachedSeedSql` in `offline-cache`).
- Failed API runs queue in AsyncStorage and show a warning banner in `SqlRunner`.
- `sql.js` is **not** bundled (heavy for Expo Go); use expo-sqlite for on-device SELECT demos.

## Deep links

App scheme: **`codelab`** (`app.json`). Examples:

- `codelab://tutorials/sql/select`
- `codelab://certificates/verify/YOUR-CODE`
- `codelab://tryit/my-snippet-id`

Tutorial paths under `app/tutorials/...` redirect into the tab navigator to match web URLs.

## Observability (optional)

- Set `EXPO_PUBLIC_SENTRY_DSN` in `.env` for production/EAS builds.
- Install `@sentry/react-native` in the mobile workspace when you need crash reporting (not required for Expo Go).
- If the package is missing, `lib/observability.ts` stays a no-op outside dev console logs.

## Design

- **Figma:** [CodeLab VTYS Mobile](https://www.figma.com/design/mLVTTZRCPANFJMFTA9R3oz) — Home, Tutorials, DB Lab, Certificates, AI Tutor phone frames
- **21st.dev refs** (structure adapted to React Native; free `get_component` quota exhausted for full source):
  - [Bottom Nav Bar](https://21st.dev/r/arunachalam/bottom-nav-bar) — floating pill tabs
  - [Lesson Path](https://21st.dev/r/ham7a311/lesson-path) — track lesson nodes
  - [Course Design Cards](https://21st.dev/r/kristen17/course-design-cards) — track cards
  - [AI Assistant Interface](https://21st.dev/r/rafa-porto/ai-assistant-interface) — tutor sheet

Accent: CodeLab green `#04AA6D` on slate surfaces (not purple-on-white).
# Web → Mobile feature map

| Web route | Mobile screen |
| --- | --- |
| `/` | `app/(tabs)/index.tsx` |
| `/tutorials` | `app/(tabs)/tutorials/index.tsx` |
| `/tutorials/[track]` | `app/(tabs)/tutorials/[track]/index.tsx` |
| `/tutorials/[track]/[slug]` | `app/(tabs)/tutorials/[track]/[slug].tsx` |
| `/db-lab` | `app/(tabs)/lab/index.tsx` |
| SQL playground (web try-it/sql) | `app/(tabs)/lab/sql-playground.tsx` |
| `/tryit` | `app/tryit/index.tsx` — **native** HTML/CSS/JS playground; lesson deep-link & complex cases → WebView; SQL tracks → `lab/sql-playground` |
| `/tryit/[id]` | `app/tryit/[id].tsx` — native editor via `GET /api/snippets/[id]`; WebView fallback on load error |
| `/exercises` | `app/exercises/index.tsx` |
| `/exercises/[id]` | `app/exercises/[id].tsx` |
| `/references` | `app/references/index.tsx` |
| `/references/sql` | `app/references/sql/index.tsx` |
| `/references/sql/[id]` | `app/references/sql/[id].tsx` |
| `/certificates` | `app/(tabs)/certificates/index.tsx` |
| `/certificates/exam/[track]` | `app/certificates/exam/[track].tsx` |
| `/certificates/verify/[code]` | `app/certificates/verify/[code].tsx` |
| `/signin` | `app/signin.tsx` |
| `/signup` | `app/signup.tsx` |
| `/spaces` | `app/spaces.tsx` |
| `/upgrade` | `app/upgrade.tsx` |
| `/legal/[slug]` | `app/legal/[slug].tsx` |
| `/coming-soon/[slug]` | `app/coming-soon/[slug].tsx` |

## APIs used

| Endpoint | Mobile usage | Maturity |
| --- | --- | --- |
| `/api/progress` | Home continue card, lesson complete, track progress; **cached offline** via `fetchProgressResilient` | Stable |
| `/api/sql/run` | Lab, lesson SQL blocks, sql-assert exercises | Stable |
| `/api/exercises` | Exercise list (no answer keys) | Stable |
| `/api/exercises/[id]/grade` | Server-side exercise grading | Stable |
| `/api/ai/tutor` | Lesson AI tutor sheet; **last thread cached** in AsyncStorage | Stable |
| `/api/certificates` | Certificate exams (POST) | Stable |
| `/api/certificates/exam/[track]` | Exam questions (no answer keys) | Stable |
| `/api/certificates/[code]` | Native verify + PDF fields (GET) | Stable |
| `/api/db/generate` | DB Lab wizard | Stable |
| `/api/db/schemas` | Lab save/load on DB Lab tab | Stable |
| `/api/health` | Home / More connectivity chip (`useApiHealth`) | Stable |
| `/api/auth/mobile` | Native sign-in; Bearer on `apiFetch` when signed in | Stable |
| `/api/snippets` | Try-it save (`POST`); snippet load on `/tryit` and `/tryit/[id]` (`GET`) via `apiFetch` | Stable |

## Platform helpers (`apps/mobile/lib`)

| Module | Purpose |
| --- | --- |
| `config.ts` | `EXPO_PUBLIC_API_URL` / emulator & LAN notes |
| `api-errors.ts` | 429 + `Retry-After` / `retryAfterSec` parsing (exported via `api.ts`) |
| `offline-cache.ts` | Progress + tutor AsyncStorage cache |
| `observability.ts` | Expo Go–safe logging shim (Sentry via EAS later) |
| `exam-public.ts` | Strip answer keys from local exam JSON (tests / fallback) |

## Local assets

- `assets/catalog.json` — copied from `apps/web/src/lib/lessons/generated-catalog.json`
- `assets/data/exercises.json` — public exercise snapshot (offline fallback; no answer keys)
- `assets/data/sql-reference.json` — SQL function reference
- `assets/data/sample-databases.json` — DB Lab samples (when present)

Certificate exams load from **`/api/certificates/exam/[track]`** (not bundled `exams.json` in production flow).
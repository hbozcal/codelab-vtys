# Mobile client maturity (CodeLab VTYS)

Expo app under `apps/mobile`, consuming the same Next.js API as `apps/web`.

## Before → after (integration pass)

| Area | Before | After |
| --- | --- | --- |
| Certificate exams | Bundled or opaque JSON could include answer keys | Questions load from `GET /api/certificates/exam/[track]`; `toPublicExam` / `exam-public` strip `correct`; synced `assets/data/exams.json` has no answer keys |
| Exercise grading | Client held answer keys in bundled JSON | `GET /api/exercises` (public payload); `POST /api/exercises/[id]/grade` uses `gradeExercise` server-side; bundled `exercises.json` has no keys |
| sql-assert exercises | Unclear row shape from API | `SqlRunner` maps `/api/sql/run` matrix → objects; `gradeExercise` compares via `sql-api-rows` |
| Progress / tutor | Online-only failures | Offline cache (`offline-cache`), resilient progress fetch, 429 messaging (`api-errors`) |
| Auth | Guest session cookie only | `POST /api/auth/mobile` → `setAuthSession`; `apiFetch` sends `Authorization: Bearer` + `x-codelab-session` on all API calls when signed in |
| DB Lab | Generate only | Save/load wired to `/api/db/schemas` on Lab tab |
| Content | Stale catalog | `npm run content:sync -w mobile` copies catalog, exercises, public exams snapshot, sample DBs |
| Quality | Ad-hoc | `tsc --noEmit`, Vitest (api-errors, exam-public, grader, sql rows, apiFetch auth) |

## Shipped (platform pass)

| Area | What shipped |
| --- | --- |
| **Try-it / snippets** | Native HTML/CSS/JS playground + preview; `POST/GET /api/snippets`; SQL → lab; lesson `tryIt` from catalog (280 starters) |
| **API error i18n** | `tApiError` + `errors.*` keys (auth, rate limit, network, exam, …) |
| **Exam offline read** | Public exam JSON cached per track; stale banner when API down |
| **Offline SQL** | `runSql` → **expo-sqlite** fallback; cached `seedSql`; offline queue + `SqlRunner` banner; playground samples |
| **Deep linking** | Scheme `codelab`; `app/tutorials/...` redirects; `certificates/verify`, `tryit`, exam paths align with web |
| **Observability** | `EXPO_PUBLIC_SENTRY_DSN`; dynamic `@sentry/react-native` (optional package) |
| **Signup** | Native form; `POST /api/auth/mobile/register`; `setLocalProfile` fallback; certificate name from session |
| **Docs** | README: Sentry, deep links, offline SQL |

## Commands

```bash
npm run typecheck -w mobile
npm run test -w mobile
npm run content:sync -w mobile   # after web content changes
npm run dev:mobile               # from repo root
```

Set `EXPO_PUBLIC_API_URL` (see `lib/config.ts`) so a device/emulator reaches `apps/web`.

### Deep links

| URL | Screen |
| --- | --- |
| `codelab://tutorials/sql/select` | Lesson (via tab redirect) |
| `codelab://certificates/verify/CODE` | Verify |
| `codelab://tryit/[id]` | Try-it WebView |

## Intentional gaps (honest)

| Gap | Why |
| --- | --- |
| **OAuth / real accounts** | Demo register + demo sign-in only; no Google/Apple/etc. |
| **Exercise grade offline** | Keys not on device; `POST .../grade` needs network (public list still cacheable) |
| **Certificate submit offline** | POST `/api/certificates` needs API; cached exam JSON is read-only |
| **Offline SQL ≠ Postgres** | Device SQLite demos ≠ server sandbox |
| **Lesson MDX parity** | Summary markdown + Full WebView; interactive MDX components not native |
| **Spaces / upgrade** | Placeholder (same as web flags) |
| **Sentry in Expo Go** | Optional; install `@sentry/react-native` for EAS builds |

## Related docs

- [`FEATURE_MAP.md`](./FEATURE_MAP.md) — route ↔ API matrix
- [`README.md`](./README.md) — env, session keys, deep links, Sentry
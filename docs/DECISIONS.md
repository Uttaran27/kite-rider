# Architecture decisions

Record important choices and deviations from `PROJECT_PLAN.md` here.

## D001 — React Navigation instead of Expo Router

**Date:** 2026-11-16  
**Decision:** Use React Navigation (bottom tabs + native stack), not Expo Router.  
**Why:** Matches `PROJECT_PLAN.md` and is common in React Native interviews. Expo Router remains an option later; it is built on React Navigation.  
**Impact:** Routes are declared in `src/navigation/`, not as files under `src/app/`.

## D002 — Mock auth and mock deliveries in Phase 1

**Date:** 2026-11-16  
**Decision:** Login and delivery status changes use in-memory mock services until Phase 2–4.  
**Why:** Build and validate the full UI shell before the NestJS API exists.  
**Impact:** Auth was replaced in Phase 3 (`authApi.ts` + JWT). Deliveries stay mock until Phase 4.

## D003 — expo-symbols for icons

**Date:** 2026-11-16  
**Decision:** Use `expo-symbols` (`SymbolView`) for tab and header icons.  
**Why:** Expo SDK 58 docs mark `@expo/vector-icons` as deprecated; `expo-symbols` is included in Expo Go.  
**Impact:** Icons need per-platform names (`ios` / `android` / `web`).

## D004 — DeliveriesContext for Phase 1 status updates

**Date:** 2026-11-19  
**Decision:** Keep mock delivery list in React context so list and details stay in sync when accepting or advancing status.  
**Why:** Mutating a static array would not re-render screens.  
**Impact:** Replaced by API + Redux/RTK Query (or equivalent) in later phases.

## D005 — NestJS API in the same monorepo as the UI

**Date:** 2026-11-19  
**Decision:** Keep NestJS API and Expo UI in one repo.  
**Why:** Matches `PROJECT_PLAN.md` monorepo idea; easier portfolio demo.  
**Impact:** Originally `apps/api` + `apps/mobile`; later renamed for clarity (see D008). Global HTTP prefix is `/api/v1`.

## D006 — Demo seed credentials match Phase 1 mobile mocks (superseded by D018)

**Date:** 2026-11-19  
**Decision:** Seed rider used `rider@demo.test` / `9000000001` / `password123`, and delivery codes mirrored `mockDeliveries.ts`.  
**Why:** Same credentials and sample jobs when wiring the mobile app to the API in Phase 3.  
**Impact:** Run `npm run seed` in `backend` after Mongo is up. Customer handover OTP for seeded deliveries is `1234` (stored hashed). The single hard-coded login was replaced in D018.

## D007 — Swagger UI for local API testing

**Date:** 2026-11-19  
**Decision:** Expose OpenAPI docs at `/docs` via `@nestjs/swagger`.  
**Why:** `PROJECT_PLAN.md` Phase 2 includes Swagger; browsers cannot POST login from the address bar.  
**Impact:** Open `http://localhost:3000/docs`. Use Authorize with the JWT from `/auth/login`.

## D008 — Top-level `ui/` and `backend/` folders

**Date:** 2026-11-19  
**Decision:** Use `ui/` (Expo) and `backend/` (NestJS) at the repo root instead of `apps/mobile` and `apps/api`.  
**Why:** Easier to see the two halves of the project at a glance when revisiting later.  
**Impact:** Run UI from `ui/`, API from `backend/`. Shared notes stay in `docs/`.

## D009 — Phase 3 auth uses Axios + SecureStore (web fallback)

**Date:** 2026-11-19  
**Decision:** Mobile login calls Nest `POST /auth/login`; JWT stored via Expo SecureStore on native and `localStorage` on web.  
**Why:** Matches `PROJECT_PLAN.md` Phase 3; SecureStore is unavailable on web, and we still need browser testing.  
**Impact:** Set `EXPO_PUBLIC_API_URL` in `ui/.env`. Restart Expo after changing it.

## D010 — Delivery OTP required before DELIVERED

**Date:** 2026-11-19  
**Decision:** If a delivery has `otpHash`, PATCH to `DELIVERED` is blocked until `POST /verify-otp` succeeds (`otpVerifiedAt`).  
**Why:** Matches plan OTP step; demo OTP for seeded open jobs is `1234`.  
**Impact:** UI shows OTP field at `ARRIVED_AT_DROPOFF` when `requiresOtp` is true.

## D011 — Earnings rows created when a delivery is DELIVERED

**Date:** 2026-11-19  
**Decision:** Persist `earnings_records` with PENDING/APPROVED/PAID; create a PENDING row when status becomes DELIVERED.  
**Why:** Matches `PROJECT_PLAN.md` earnings model and Phase 5 dashboard/history.  
**Impact:** `GET /earnings/summary` and `/earnings/history`. Seed creates demo APPROVED/PAID rows for older delivered jobs.

## D012 — Foreground location only; web map via OpenStreetMap

**Date:** 2026-11-19  
**Decision:** Track GPS only in the foreground during active deliveries; native uses `react-native-maps`, web uses an OSM embed.  
**Why:** Matches Phase 6 rules (no background tracking); web cannot use the native map module cleanly.  
**Impact:** `POST /riders/me/location`. Deny permission shows a message and does not crash.

## D013 — Local disk proof uploads + local assignment notifications

**Date:** 2026-11-19  
**Decision:** Store proof photos under `backend/uploads` (served at `/uploads`) and use Expo local notifications for new assignments (no Expo push credentials required).  
**Why:** Portfolio-friendly Phase 7 without S3/FCM setup; still demonstrates upload validation and deep-link taps.  
**Impact:** `POST /deliveries/:id/proof` (multipart). Mark delivered requires OTP (if any) + proof. Notifications omit customer PII.

## D014 — Clear OTP verify flag on re-seed and on arrive-at-dropoff

**Date:** 2026-11-19  
**Decision:** `$unset otpVerifiedAt` (and proof URL) during seed; also clear `otpVerifiedAt` when status becomes `ARRIVED_AT_DROPOFF`.  
**Why:** Re-seeding used to reset status but leave an old verify timestamp, so the UI showed “OTP verified” with no input.  
**Impact:** Fresh drop-off always requires entering the demo OTP again.

## D015 — Phase 8: pure delivery rules + Vitest; mongoose enums as strings

**Date:** 2026-11-19  
**Decision:** Extract transition/OTP/proof gates into `delivery-rules.ts` for unit tests; cover auth + protected list endpoints with Nest e2e; add UI Vitest for status helpers. Declare schema enums as `type: String` + `Object.values(...)`.  
**Why:** Rules are easier to test without Mongo; Vitest transforms TS enums differently than `tsc`, which broke Mongoose schema registration under e2e.  
**Impact:** `npm test` / `npm run test:e2e` in `backend`, `npm test` in `ui`. Manual device/video/APK remain optional checklist items in the root README.

## D016 — Online = everything; offline = history; alerts via notifications

**Date:** 2026-11-19  
**Decision:** **ONLINE** Deliveries shows available + active + history (LIVE red dot). **OFFLINE** shows past history only. Upcoming ASSIGNED jobs still load for local notifications (poll ~45s) even while offline; accept remains ONLINE-only.  
**Why:** Rider wants full visibility on duty, history-only off duty, and upcoming work announced through notifications.  
**Impact:** `fetchDeliveriesForDutyMode` returns `upcomingForAlerts`; `/deliveries/available` no longer empties when offline.

## D017 — Earnings “today” uses Asia/Kolkata calendar date

**Date:** 2026-11-20  
**Decision:** Store and compare `earnedOn` as `YYYY-MM-DD` in `Asia/Kolkata`, not UTC `toISOString()` date.  
**Why:** Completing a delivery just after IST midnight was stored as the previous UTC day, so Home/Earnings showed 0 deliveries and ₹0 today.  
**Impact:** `calendarDateIso()` in `backend/src/common/calendar-date.ts`; seed + summary share it.

## D018 — Real accounts: sign-up, login, password reset; two seeded riders

**Date:** 2026-12-06  
**Decision:** Removed the hard-coded demo login from the app. Riders sign up (name, email, mobile, password), log in with **email or phone** (phone login and phone sign-up were later removed, see D019), and reset a forgotten password with a 6-digit code. The seed creates two named riders, Rohan Sharma and Priya Nair, with different credentials and their own data.  
**Why:** The app showed one baked-in credential; for a demo it should behave like a real product and show more than one rider.  
**Details:**
- Passwords: 8-72 chars, at least one letter and one number; bcrypt-hashed.
- Reset code: crypto-random, bcrypt-hashed, 10 min TTL, max 5 attempts counted atomically; forgot-password always returns the same generic message (no account enumeration); a successful reset sets `passwordChangedAt` so older JWTs are rejected.
- No SMS/email provider exists, so when `NODE_ENV` is not `production` the API returns (and logs) `devResetCode` and the app shows it in a Demo box. Production never exposes it.
- New riders start OFFLINE and PENDING verification; `riderCode` is `RDR-<max+1>`. They get 3 ASSIGNED starter deliveries (`DLV-S<suffix>-<n>`), disable with `DEMO_STARTER_JOBS=false`.
- Customer handover OTP stays `1234` for demo deliveries (it is the customer's code, not a login).  
**Impact:** Old `rider@demo.test` login no longer works after `npm run seed`. Known gap: no login rate limiting.

## D019 — Email-only accounts for now; phone login and SMS rejected

**Date:** 2026-12-06  
**Decision:** Riders sign up and log in with **email and password** only. Phone numbers are no longer collected at sign-up, phone login with a code is removed, and the MSG91 SMS integration is removed. Password reset codes are shown in demo mode outside production.  
**Why:** No free SMS service works for real Indian numbers without DLT registration (a paid step), so phone login could not be delivered for free. Email is the one contact channel every rider already has.  
**Impact:** `riders.phone` is optional and no longer unique (existing seeded riders keep theirs). `npm run seed` drops the old unique phone index. `POST /auth/login`, `/auth/forgot-password` and `/auth/reset-password` take an email in `identifier`. Phone-based sign-in can be revisited later with an SMS provider; email codes are the free option if real delivery is needed sooner.

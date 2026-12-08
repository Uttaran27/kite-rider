# Kite Rider

Portfolio **delivery-rider** app: Expo (React Native) UI + NestJS API + MongoDB.

Demo data and credentials are **non-production** test fixtures only.

## Project structure

```text
Kite-rider-project/
├── ui/                 ← Expo / React Native client
├── backend/            ← NestJS API + MongoDB
├── docs/               ← Architecture decisions
├── package.json        ← root scripts (start:dev, seed, web)
├── PROJECT_PLAN.md
└── README.md
```

| Folder     | Role                                         |
| ---------- | -------------------------------------------- |
| `ui/`      | Screens, navigation, API client              |
| `backend/` | Auth, deliveries, earnings, uploads, Swagger |
| `docs/`    | `DECISIONS.md` (why we chose X over Y)       |

## Prerequisites

- Node.js 20+
- MongoDB running locally (default `mongodb://127.0.0.1:27017/kite_rider`)

## Environment

### Backend — `backend/.env` (do not commit)

Copy from `backend/.env.example`:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kite_rider
JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_ACCESS_EXPIRES_IN=15m
```

### UI — `ui/.env` (do not commit)

Copy from `ui/.env.example`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
```

On a **physical phone**, use your PC LAN IP instead of `localhost`, then restart Expo.

## Quick start

Install each app once. After that, `npm run start:dev` from the project root starts the API in `backend/`.

### 1. Install

```bash
cd backend
npm install
cd ../ui
npm install
cd ..
```

### 2. Backend

```bash
npm run seed
npm run start:dev
```

- API: http://localhost:3000/api/v1  
- Health: http://localhost:3000/api/v1/health  
- Swagger: http://localhost:3000/docs  
- Uploads: http://localhost:3000/uploads/

The same two commands work inside `backend/` if you prefer to run them there.

### 3. UI

In a second terminal, from the project root:

```bash
npm run web
```

That opens Expo in the browser. `npm start` (or `npx expo start` inside `ui/`) shows the QR code for Expo Go. Use the same Wi‑Fi, or `--tunnel` if the phone cannot reach your PC. On a physical phone, `EXPO_PUBLIC_API_URL` must be your PC's LAN IP, not `localhost`.

## Accounts

There are no credentials baked into the app. Riders **create their own account** with an email and password, then **log in** with that email and password. They can also **reset a forgotten password**. Phone numbers are not used for sign-up or login yet.

### Create your own (the real flow)

1. On the login screen tap **Create a new account** → enter name, email and password (8+ chars, a letter and a number).
2. You are returned to login with your email filled in → log in.
3. A new rider starts **offline** with a **Pending** verification badge on the Profile screen. The badge is only a label for now: nothing blocks a pending rider, and no admin step turns it to Verified yet. New riders also get 3 starter demo deliveries so there is something to try.
4. **Forgot password?** → enter your email → a 6-digit code (valid 10 min, 5 tries) → choose a new password. Old sessions are signed out after a reset.

> No email or SMS provider is connected, so outside production the API returns the reset code and the app shows it in a "Demo mode" box. With NODE_ENV=production the code is never returned. Set DEMO_STARTER_JOBS=false to skip starter deliveries for new sign-ups.

### Two seeded riders (for demos)

| Rider        | Rohan Sharma (Delhi)         | Priya Nair (Bengaluru)       |
| ------------ | ---------------------------- | ---------------------------- |
| Email        | `rohan.sharma@rider.test`    | `priya.nair@rider.test`      |
| Password     | `Rohan@1234` (demo default)  | `Priya@5678` (demo default)  |
| Rider code   | `RDR-1001`                   | `RDR-1002`                   |
| Starts       | Online, jobs ready to accept | Offline, delivery history    |

Each seeded rider has their own deliveries and earnings. The customer handover OTP for every delivery is `1234` (this is the customer's code, not a login).

If you change a seeded rider's password with **Forgot password**, the new password is kept on later re-seeds. The demo default above applies only to a fresh database or a reset (see below).

### Re-seeding

Run the seed from the project root (or from `backend/`):

```bash
npm run seed
```

Run it when:

- You set up the project for the first time, or after wiping the database.
- The seeded jobs are in a messy state after testing and you want them back at the start.

Be aware that a re-seed puts the **seeded jobs** (not your own new jobs) back to their starting status, and rewrites their earnings. Riders' **passwords are kept** by default.

To also put both riders back to the demo passwords above (and clear any reset codes), set `SEED_RESET_PASSWORDS=true` for that run:

```powershell
$env:SEED_RESET_PASSWORDS = 'true'; npm run seed; Remove-Item Env:SEED_RESET_PASSWORDS
```

## Core demo flow

1. Create an account (or log in as Rohan / Priya)
2. **Go online** (LIVE — shows **everything**: available, active, history). **Go offline** → **past history** only; upcoming jobs alert via **notifications** (go online to accept). Earnings still work.
3. Open an available / active delivery
4. Progress statuses → arrive at drop-off
5. Enter OTP `1234`
6. Upload proof of delivery (JPEG/PNG/WebP)
7. Mark delivered → check the **Earnings** tab and Home totals
8. Open the **Chart** tab to see earnings per day for the last 7, 14, or 30 days. Green is higher than the day before, red is lower, blue is unchanged, and grey is no earnings. Tap a day to see that day's amount; tap anywhere else on the screen to close it. The chart refreshes when you return to the tab, and every 30 seconds while you are online.
9. Check the **Settings** screen: it shows the same red **Live** banner as the other tabs while you are online.

## Tests

### Backend

```bash
cd backend
npm test                 # unit tests (transitions, OTP/proof gates, reset codes, daily earnings series)
npm run test:e2e         # needs MongoDB; creates its own test rider, no seed needed
```

### UI

```bash
cd ui
npm test                 # status transitions, auth form rules, chart scaling
npx tsc --noEmit         # type check
```

## Manual quality checklist (Phase 8)

- [ ] Physical Android / Expo Go against LAN API URL  
- [ ] Slow or offline network shows useful errors (login / deliveries)  
- [ ] Kill and reopen app while logged in (session restore)  
- [ ] Active delivery survives refresh; OTP not skipped after re-seed  
- [ ] Chart and Earnings update after completing a delivery while online  
- [ ] Optional: short screen recording of the happy path  
- [ ] Optional: `eas build` / preview APK when you want a shareable binary  

## Useful paths

| Area              | Location                                      |
| ----------------- | --------------------------------------------- |
| Auth / JWT        | `backend/src/auth/`                           |
| Deliveries        | `backend/src/deliveries/`                     |
| Earnings          | `backend/src/earnings/`                       |
| Earnings chart    | `backend/src/earnings/daily-series.ts`, `ui/src/features/earnings/EarningsChartScreen.tsx` |
| Seed              | `backend/src/seed/seed.ts`                    |
| Mobile API client | `ui/src/services/api/`                        |
| Delivery UI       | `ui/src/features/deliveries/`                 |
| Decisions log     | `docs/DECISIONS.md`                           |

## Notes

- Proof photos are stored under `backend/uploads/` (gitignored).  
- Web uses OpenStreetMap for maps; native uses `react-native-maps`.  
- Assignment notifications are local/device-only (no-op on web).  
- Live updates: the Deliveries tab checks for new assignments every 45 seconds; the Chart tab refreshes every 30 seconds while you are online.  
- The MongoDB database name is `kite_rider`.  
- This is a **learning / portfolio** MVP, not a production courier system.

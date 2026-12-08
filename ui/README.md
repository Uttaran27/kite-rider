# Kite Rider — UI

Expo (React Native + TypeScript) client for riders.

## Run

```bash
npm install
npx expo start
```

Add `--web` for browser, or scan the QR code with Expo Go on the same Wi‑Fi.

## Main folders

```text
src/
  features/     Screens by area (auth, deliveries, earnings…)
  navigation/   Tabs + stack
  components/   Shared UI
  theme/        Colours, spacing, typography
  types/        Shared TypeScript types
```

### Auth (Phase 3)

Login talks to `../backend` using `EXPO_PUBLIC_API_URL` in `.env` (see `.env.example`).

1. Start backend: `cd ../backend && npm run start:dev`
2. Start UI: `npx expo start --web`
3. Tap **Create a new account**, or log in as a seeded rider (e.g. `rohan.sharma@rider.test` / `Rohan@1234`; see the root README for both riders)
4. **Forgot password?** resets via a 6-digit code (shown in a "Demo mode" box when the API is not in production)

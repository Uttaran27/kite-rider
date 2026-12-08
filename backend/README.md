# Kite Rider — Backend

NestJS API + MongoDB for the rider portfolio app.

## Run

```bash
npm install
npm run seed
npm run start:dev
```

- Health: http://localhost:3000/api/v1/health  
- Swagger: http://localhost:3000/docs  
- Seeded riders: `rohan.sharma@rider.test` / `Rohan@1234` and `priya.nair@rider.test` / `Priya@5678`
- Auth endpoints: `POST /auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/me`

Copy `.env.example` to `.env` if you need a fresh env file.

## Main folders

```text
src/
  auth/         Login + JWT guard
  riders/       Profile + availability
  deliveries/   Delivery schemas (APIs next)
  seed/         Demo rider + deliveries
  main.ts       App bootstrap + Swagger
```

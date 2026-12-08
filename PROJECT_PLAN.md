# Kite Rider --- React Native Project Plan

> **Purpose:** Build a portfolio-quality delivery-partner mobile
> application inspired by the operational needs of Zorrro Deliveries
> Pvt. Ltd.\
> **Important:** This is an independent learning/portfolio project, not
> an official Zorrro product. Do not use company branding, internal
> data, APIs, or customer information without permission.

## 1. Project overview

**Project name:** Kite Rider\
**Application type:** Delivery partner / rider mobile app\
**Primary platform:** Android first\
**Frontend:** Expo + React Native + TypeScript\
**Backend:** NestJS + MongoDB\
**State management:** Redux Toolkit\
**Navigation:** React Navigation\
**API client:** Axios

### Main objective

Create a mobile application through which a delivery rider can:

-   Sign in and manage their profile.
-   Set their availability to online or offline.
-   View and accept delivery assignments.
-   See pickup and drop-off details.
-   Update delivery progress.
-   Verify delivery using a customer OTP.
-   Submit proof of delivery.
-   View delivery history and earnings.
-   Share location during an active delivery, with clear permission and
    privacy handling.

### MVP definition

The first usable version is complete when a test rider can log in, see
seeded deliveries, accept one, progress it through the delivery
lifecycle, complete OTP verification, submit proof of delivery, and see
the completed delivery in history.

Do not start with every advanced feature. Build and test the MVP first.

------------------------------------------------------------------------

## 2. Scope and feature priorities

### P0 --- MVP (must build)

1.  Authentication
    -   Login using email/phone and password for the development
        version.
    -   JWT access-token handling.
    -   Persist login state securely.
    -   Logout.
    -   Show clear validation and API error messages.
2.  Rider profile
    -   View name, phone, rider ID and verification status.
    -   Edit only basic permitted profile fields.
3.  Availability
    -   Online/offline toggle.
    -   Persist availability through the backend.
4.  Dashboard
    -   Today's completed deliveries.
    -   Active delivery count.
    -   Today's earnings (seeded/demo calculation initially).
    -   Current availability.
5.  Delivery list
    -   Available assignments.
    -   Active assignment.
    -   Completed delivery history.
6.  Delivery details
    -   Pickup and drop-off information.
    -   Customer contact details using mock data initially.
    -   Delivery instructions.
    -   Current status and allowed next action.
7.  Delivery lifecycle
    -   `ASSIGNED`
    -   `ACCEPTED`
    -   `ARRIVED_AT_PICKUP`
    -   `PICKED_UP`
    -   `ARRIVED_AT_DROPOFF`
    -   `DELIVERED`
    -   `FAILED`
8.  OTP verification
    -   Enter customer OTP to complete delivery.
    -   Validate OTP on the backend.
    -   Never store or expose the real OTP in client logs.
9.  Delivery history
    -   List completed and failed deliveries.
    -   Show date, status and earnings.
10. Basic testing

-   Test login, availability, accepting an assignment and completing a
    delivery.

### P1 --- Next iteration

-   GPS permission and current-location display.
-   Map with pickup/drop-off markers.
-   Periodic location updates during an active delivery.
-   Camera/image picker for proof-of-delivery photo.
-   Push notifications for new assignments and status changes.
-   Better earnings summary (daily/weekly/monthly).
-   Offline/error states and retry handling.
-   Rider document upload and verification status.

### P2 --- Advanced / optional

-   WebSocket-based real-time updates.
-   Supervisor role and supervisor dashboard.
-   Hub attendance and shift/roster features.
-   Delivery assignment by supervisor.
-   Route optimization.
-   Analytics and operational reports.

------------------------------------------------------------------------

## 3. User roles

### Rider

Can: - Sign in and view own profile. - Change own availability. - View
eligible delivery assignments. - Accept or reject an assignment where
permitted. - Update the status of their assigned delivery. - Submit OTP
and proof of delivery. - View own history and earnings.

Cannot: - View other riders' private information. - Change delivery
prices or earnings. - Complete a delivery assigned to another rider. -
Bypass server-side status or OTP validation.

### Supervisor (future scope)

Can: - View riders assigned to their hub. - View rider availability and
delivery status. - Assign or reassign deliveries. - Review exceptions
and failed deliveries.

Keep supervisor functionality out of the first MVP unless the rider flow
is already stable.

------------------------------------------------------------------------

## 4. Recommended technology stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Mobile app                          Expo + React Native

  Language                            TypeScript

  Navigation                          React Navigation

  State management                    Redux Toolkit

  Server state / API caching          RTK Query (or Axios with Redux
                                      thunks; choose one approach
                                      consistently)

  Forms                               React Hook Form

  Validation                          Zod

  Backend                             NestJS

  Database                            MongoDB + Mongoose

  Authentication                      JWT

  Secure token storage                Expo SecureStore

  Maps                                `react-native-maps` (verify current
                                      Expo compatibility before
                                      installation)

  Location                            `expo-location`

  Camera / media                      `expo-image-picker`

  Notifications                       `expo-notifications`

  API documentation                   Swagger

  Testing                             Jest / React Native Testing
                                      Library; NestJS tests

  Version control                     Git
  -----------------------------------------------------------------------

**Important:** Use Expo-compatible packages and follow the current Expo
documentation. Avoid adding native dependencies until the basic Expo app
runs successfully.

------------------------------------------------------------------------

## 5. Repository structure

A simple monorepo keeps the mobile app and API together while allowing
them to be developed independently.

``` text
kite-rider/
├── apps/
│   ├── mobile/
│   │   ├── app.json
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── app/
│   │       ├── navigation/
│   │       ├── components/
│   │       ├── features/
│   │       │   ├── auth/
│   │       │   ├── dashboard/
│   │       │   ├── deliveries/
│   │       │   ├── earnings/
│   │       │   ├── location/
│   │       │   └── profile/
│   │       ├── services/
│   │       ├── store/
│   │       ├── hooks/
│   │       ├── theme/
│   │       ├── types/
│   │       └── utils/
│   └── api/
│       ├── src/
│       │   ├── auth/
│       │   ├── riders/
│       │   ├── deliveries/
│       │   ├── earnings/
│       │   ├── location/
│       │   ├── common/
│       │   ├── config/
│       │   └── main.ts
│       ├── test/
│       └── package.json
├── docs/
│   ├── API.md
│   ├── DATABASE.md
│   └── DECISIONS.md
├── .gitignore
└── README.md
```

If a monorepo feels unfamiliar, create `kite-rider-mobile` and
`kite-rider-api` as separate folders/repositories. Do not let
repository setup block learning.

------------------------------------------------------------------------

## 6. Mobile application screens

### Authentication

-   Splash / loading screen.
-   Login screen.
-   Optional registration/onboarding screen (can be deferred).
-   Session-expired handling.

### Main app

Use bottom-tab navigation for: - Home - Deliveries - Earnings - Profile

### Screen details

#### Home dashboard

-   Greeting and rider name.
-   Online/offline switch.
-   Today's completed deliveries.
-   Today's earnings.
-   Active delivery card.
-   Quick link to available assignments.

#### Deliveries

-   Tabs or filters: Available, Active, History.
-   Loading, empty, error and retry states.
-   Pull-to-refresh.
-   Delivery status badge.

#### Delivery details

-   Assignment ID.
-   Pickup address and instructions.
-   Drop-off address and instructions.
-   Customer name/contact (mock data initially).
-   Earnings estimate.
-   Accept/reject controls for eligible assignments.
-   Status progression button.
-   OTP entry when required.
-   Proof-of-delivery upload where enabled.

#### Earnings

-   Today's total.
-   Weekly/monthly summary (can be basic initially).
-   Delivery-wise earnings list.
-   Clearly label demo calculations until backed by real payout data.

#### Profile

-   Rider details.
-   Verification status.
-   App settings.
-   Logout.

### UI/UX standards

-   Consistent spacing, typography and colours.
-   Reusable buttons, inputs, cards, badges and loading indicators.
-   Support small Android screens.
-   Use accessible labels and adequate touch targets.
-   Handle keyboard overlap on forms.
-   Never rely on colour alone to communicate delivery status.
-   Include loading, empty, error and success states for every
    API-driven screen.

------------------------------------------------------------------------

## 7. Backend modules and API contract

Prefix all routes with `/api/v1`.

### Auth

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  POST                    `/auth/login`           Authenticate rider

  POST                    `/auth/refresh`         Refresh access token,
                                                  if refresh flow is
                                                  implemented

  POST                    `/auth/logout`          Revoke/clear refresh
                                                  session, if implemented

  GET                     `/auth/me`              Return authenticated
                                                  rider
  -----------------------------------------------------------------------

### Riders

  Method   Endpoint                    Purpose
  -------- --------------------------- -------------------------------
  GET      `/riders/me`                Get rider profile
  PATCH    `/riders/me`                Update allowed profile fields
  PATCH    `/riders/me/availability`   Change online/offline status

### Deliveries

  ------------------------------------------------------------------------------
  Method                  Endpoint                       Purpose
  ----------------------- ------------------------------ -----------------------
  GET                     `/deliveries/available`        List assignments
                                                         available to rider

  GET                     `/deliveries/active`           Get rider's active
                                                         delivery

  GET                     `/deliveries/history`          Get paginated delivery
                                                         history

  GET                     `/deliveries/:id`              Get delivery details

  POST                    `/deliveries/:id/accept`       Accept assignment

  POST                    `/deliveries/:id/reject`       Reject assignment, if
                                                         supported

  PATCH                   `/deliveries/:id/status`       Progress delivery
                                                         status

  POST                    `/deliveries/:id/verify-otp`   Verify customer OTP

  POST                    `/deliveries/:id/proof`        Submit
                                                         proof-of-delivery
                                                         metadata/photo
                                                         reference
  ------------------------------------------------------------------------------

### Location

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  POST                    `/riders/me/location`   Submit rider
                                                  coordinates during
                                                  active delivery

  -----------------------------------------------------------------------

### Earnings

  Method   Endpoint              Purpose
  -------- --------------------- --------------------------------
  GET      `/earnings/summary`   Get earnings summary
  GET      `/earnings/history`   Get paginated earnings history

### API rules

-   Validate every request with DTOs.
-   Use authentication guards for rider-only routes.
-   Check ownership of every delivery on the server.
-   Enforce legal delivery status transitions on the server.
-   Make accept operations atomic so two riders cannot accept the same
    assignment.
-   Return consistent error shapes and appropriate HTTP status codes.
-   Add pagination to history endpoints.
-   Document endpoints with Swagger.
-   Never trust an amount, rider ID, delivery status or OTP supplied by
    the client without server validation.

Example response shape:

``` json
{
  "success": true,
  "message": "Delivery retrieved successfully",
  "data": {}
}
```

Example error shape:

``` json
{
  "success": false,
  "message": "You are not assigned to this delivery",
  "statusCode": 403
}
```

------------------------------------------------------------------------

## 8. Initial data models

These are starting points; refine them as implementation decisions are
made.

### Rider

``` ts
{
  _id: ObjectId;
  riderCode: string;
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  availability: "ONLINE" | "OFFLINE";
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  createdAt: Date;
  updatedAt: Date;
}
```

### Delivery

``` ts
{
  _id: ObjectId;
  deliveryCode: string;
  riderId?: ObjectId;
  status:
    | "ASSIGNED"
    | "ACCEPTED"
    | "ARRIVED_AT_PICKUP"
    | "PICKED_UP"
    | "ARRIVED_AT_DROPOFF"
    | "DELIVERED"
    | "FAILED";
  pickup: {
    address: string;
    latitude?: number;
    longitude?: number;
    instructions?: string;
  };
  dropoff: {
    address: string;
    latitude?: number;
    longitude?: number;
    instructions?: string;
  };
  customer: {
    name: string;
    phone?: string;
  };
  otpHash?: string;
  earningsAmount: number;
  failureReason?: string;
  proofOfDeliveryUrl?: string;
  acceptedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### LocationUpdate

``` ts
{
  _id: ObjectId;
  riderId: ObjectId;
  deliveryId: ObjectId;
  latitude: number;
  longitude: number;
  recordedAt: Date;
}
```

### EarningsRecord

``` ts
{
  _id: ObjectId;
  riderId: ObjectId;
  deliveryId: ObjectId;
  amount: number;
  status: "PENDING" | "APPROVED" | "PAID";
  createdAt: Date;
}
```

**Security note:** Store password hashes, never plain-text passwords.
Store a hash of the delivery OTP and compare securely. Do not log OTPs,
passwords, access tokens or sensitive customer data.

------------------------------------------------------------------------

## 9. Delivery workflow and business rules

Expected happy path:

``` text
ASSIGNED
   ↓ rider accepts
ACCEPTED
   ↓ rider reaches pickup
ARRIVED_AT_PICKUP
   ↓ parcel collected
PICKED_UP
   ↓ rider reaches customer
ARRIVED_AT_DROPOFF
   ↓ valid customer OTP
DELIVERED
```

Exception path:

``` text
ACCEPTED / PICKED_UP / ARRIVED_AT_DROPOFF
   ↓ delivery cannot be completed
FAILED
   ↓
Reason is required and recorded
```

Rules: - Only the assigned rider can progress a delivery. - A rider
cannot skip required statuses. - A delivery cannot be accepted by
multiple riders. - A completed delivery cannot be edited back to an
active state. - OTP verification is required before `DELIVERED`. - A
failed delivery requires a reason. - Location tracking runs only with
appropriate permission and an active delivery, and stops when the
delivery ends. - The backend is the source of truth for status and
earnings.

------------------------------------------------------------------------

## 10. Step-by-step implementation plan

This is a suggested sequence, not a promise that every phase takes
exactly the same number of days. Spend longer on fundamentals when
needed.

### Phase 0 --- Setup and React Native fundamentals

**Tasks** - Install/check Node.js and a package manager. - Create an
Expo TypeScript app. - Run it on an Android device using Expo Go where
supported. - Learn core components: `View`, `Text`, `Image`,
`TextInput`, `Pressable`, `ScrollView`, `FlatList`, `SafeAreaView`. -
Learn Flexbox and `StyleSheet`. - Practise `useState`, `useEffect`,
props and custom hooks. - Add React Navigation. - Create a simple screen
and navigate between two screens.

**Acceptance criteria** - App launches on Android. - No TypeScript
errors. - Can navigate between placeholder Home, Deliveries and Profile
screens.

### Phase 1 --- UI shell and navigation

**Tasks** - Create the folder structure. - Add theme constants and
reusable UI components. - Build Login, Home, Deliveries, Delivery
Details, Earnings and Profile screens using mock data. - Add loading,
empty and error UI states. - Configure bottom-tab and stack navigation.

**Acceptance criteria** - All screens are navigable. - Layout works on a
small Android screen. - No dead buttons or unexplained placeholder
controls.

### Phase 2 --- Backend foundation

**Tasks** - Create NestJS API. - Connect MongoDB through environment
variables. - Create Rider and Delivery schemas. - Seed one demo rider
and several demo deliveries. - Implement login and JWT guard. -
Implement `/auth/me`, rider profile and availability APIs. - Add Swagger
documentation.

**Acceptance criteria** - APIs can be tested independently. - Passwords
are hashed. - Protected routes reject unauthenticated requests. - `.env`
is not committed.

### Phase 3 --- Mobile authentication and API integration

**Tasks** - Configure environment-specific API base URL. - Create a
shared Axios client. - Add request/response error handling. - Implement
login form validation. - Store tokens using Expo SecureStore. - Restore
the session when the app restarts. - Implement logout and session-expiry
handling.

**Acceptance criteria** - Rider can log in against the local API. - App
can reload and restore a valid session. - Invalid credentials show a
useful error. - Secrets are not stored in source code or logs.

### Phase 4 --- Delivery management

**Tasks** - Fetch available, active and historical deliveries. -
Implement delivery detail view. - Implement accept/reject actions. -
Implement status progression. - Add server-side transition validation. -
Add OTP verification. - Refresh relevant screens after mutations.

**Acceptance criteria** - Rider can complete the seeded delivery
lifecycle. - Invalid transitions are rejected by the backend. - Another
rider cannot access or modify the delivery. - A delivery cannot be
accepted twice.

### Phase 5 --- Dashboard and earnings

**Tasks** - Build dashboard from backend data. - Calculate/display
completed delivery count. - Display earnings returned by the API. - Add
earnings history and pagination. - Distinguish pending, approved and
paid amounts.

**Acceptance criteria** - Dashboard values match backend data. - Empty
history is handled. - Currency and date formatting are consistent.

### Phase 6 --- GPS and maps

**Tasks** - Request foreground location permission with a clear
explanation. - Display current location on a map. - Display pickup and
drop-off markers. - Submit location updates during an active delivery at
a sensible interval. - Handle denied permission, disabled GPS and
network failures. - Stop tracking when the delivery ends.

**Acceptance criteria** - Permission denial does not crash the app. -
Location updates are linked to the active rider and delivery. - Tracking
does not run unnecessarily in the background. - Do not implement
background tracking unless it is genuinely required and permissions,
platform rules and privacy disclosures are handled.

### Phase 7 --- Proof of delivery and notifications

**Tasks** - Add image selection/capture. - Upload image to a
backend-supported storage service. - Save the resulting file reference
against the delivery. - Configure push notification flow for new
assignments. - Handle notification permission denial. - Deep-link a
notification to the relevant delivery.

**Acceptance criteria** - Upload errors can be retried. - Image
size/type is validated. - Notifications do not expose sensitive customer
information.

### Phase 8 --- Quality, testing and documentation

**Tasks** - Test on a physical Android device. - Test slow/no internet
and API failures. - Test app restart during an active delivery. - Add
unit tests for status transitions and OTP validation. - Add API
integration tests. - Add basic mobile component tests. - Write README
with setup, environment variables, screenshots and demo credentials. -
Record a short demonstration video. - Build an Android preview/release
build when the MVP is stable.

**Acceptance criteria** - Core rider journey works end-to-end. - No
known critical crash in the demo flow. - README allows another developer
to run the app and API. - Demo data and credentials are clearly
identified as non-production.

------------------------------------------------------------------------

## 11. Environment variables

Example API `.env` (use local values; never commit this file):

``` env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kite_rider
JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_ACCESS_EXPIRES_IN=15m
```

Example mobile environment configuration:

``` env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:3000/api/v1
```

Notes: - On a physical Android phone, `localhost` points to the phone,
not your development computer. Use the computer's reachable LAN IP on
the same network, or a suitable development tunnel. - Do not put private
secrets in `EXPO_PUBLIC_` variables; they are bundled into the client. -
Configure CORS and network access for local development. - Use separate
development and production configurations.

------------------------------------------------------------------------

## 12. Git milestones

Suggested commits:

1.  `chore: initialize expo typescript app`
2.  `feat: add navigation and app theme`
3.  `feat: build rider authentication screens`
4.  `feat: build rider dashboard and delivery screens`
5.  `chore: initialize nestjs api`
6.  `feat: add rider authentication endpoints`
7.  `feat: add delivery models and seed data`
8.  `feat: integrate mobile authentication`
9.  `feat: implement delivery assignment workflow`
10. `feat: add otp delivery verification`
11. `feat: add rider earnings and history`
12. `feat: add location tracking and map`
13. `feat: add proof of delivery`
14. `test: add core workflow tests`
15. `docs: add setup guide and project screenshots`

Commit working increments; do not wait until the entire project is
finished.

------------------------------------------------------------------------

## 13. Definition of done

The project is ready for a portfolio/interview demo when:

-   [ ] Expo React Native app runs on Android.
-   [ ] TypeScript is used throughout the mobile app.
-   [ ] Login and logout work with the NestJS API.
-   [ ] Rider session is restored securely.
-   [ ] Rider can switch availability.
-   [ ] Rider can see available and active deliveries.
-   [ ] Rider can accept an available delivery.
-   [ ] Delivery statuses follow the defined sequence.
-   [ ] Customer OTP is validated on the backend.
-   [ ] Completed delivery appears in history.
-   [ ] Earnings are fetched from the backend.
-   [ ] Loading, empty and error states are implemented.
-   [ ] Core backend rules have tests.
-   [ ] README includes setup and screenshots.
-   [ ] Demo uses mock/test data only.

GPS, push notifications, proof-of-delivery storage and supervisor
functionality are valuable extensions, but they are not required to call
the first MVP complete.

------------------------------------------------------------------------

## 14. How to work with Cursor

Use Cursor as a coding assistant, but keep the implementation
incremental.

### Initial Cursor instruction

Paste this into Cursor Chat after opening the project folder:

> Read `PROJECT_PLAN.md` completely. We are building the Kite Rider
> portfolio project described in this plan. I am experienced in
> JavaScript, TypeScript, web frontend development, NestJS and MongoDB,
> but I am new to React Native. Teach me React Native concepts as we
> implement them.
>
> Work in small, verifiable steps. Do not generate the entire
> application at once. First inspect the existing files and tell me what
> is already present. Then propose the smallest next implementation
> step.
>
> Before editing, explain which files you will create or modify and why.
> Follow the architecture and acceptance criteria in `PROJECT_PLAN.md`.
> Use TypeScript, Expo-compatible dependencies and clean reusable
> components. Do not invent APIs or silently change the plan. If a
> decision is unclear, ask me.
>
> After each step, provide the exact terminal commands to run, explain
> how to test the result, and wait for me to confirm that it works
> before proceeding. Never claim that code has been tested unless it has
> actually been run.

### Rules for each coding session

1.  Start by telling Cursor which phase and task you are working on.
2.  Ask it to inspect relevant files before changing them.
3.  Request complete code for the specific files being implemented, not
    unrelated rewrites.
4.  Run the app or API after each meaningful change.
5.  Share terminal errors or screenshots with Cursor and fix them before
    moving on.
6.  Update this plan's checkboxes as tasks are completed.
7.  Keep a `DECISIONS.md` file for architecture decisions and
    deviations.
8.  Do not paste real API keys, passwords, customer details or company
    data into prompts.

### First task to give Cursor

> Start Phase 0. Check whether Node.js and the package manager are
> available, then guide me through creating a new Expo React Native
> TypeScript application. Explain every command before I run it. Do not
> build the dashboard or backend yet. First make sure the blank
> application launches successfully on my Android phone.

------------------------------------------------------------------------

## 15. Learning checklist --- React Native concepts

Learn each concept when it first appears in the project:

-   [ ] React Native vs React for the web.
-   [ ] `View`, `Text`, `TextInput`, `Pressable` and `Image`.
-   [ ] `ScrollView` vs `FlatList`.
-   [ ] Flexbox and `StyleSheet`.
-   [ ] Props, state and component composition.
-   [ ] `useState` and `useEffect`.
-   [ ] Custom hooks.
-   [ ] Navigation stacks and bottom tabs.
-   [ ] Forms and validation.
-   [ ] Redux Toolkit and async state.
-   [ ] REST API integration and token handling.
-   [ ] Permissions and device APIs.
-   [ ] Android debugging and build process.
-   [ ] Mobile testing and performance basics.

## Final guidance

Build the project in this order:

**React Native fundamentals → UI and navigation → NestJS API →
authentication → delivery workflow → earnings → GPS/maps → proof of
delivery → testing.**

The goal is not merely to produce attractive screens. The goal is to
understand and demonstrate a complete mobile application workflow, while
being able to explain the code and technical decisions in a React Native
interview.

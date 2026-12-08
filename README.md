# SwiftParcel

SwiftParcel is a parcel booking and tracking application. Customers can book and track deliveries; agents can manage hubs and advance parcel statuses. The project includes a React/Vite frontend and an Express/MongoDB API.

## Requirements

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection string

## Run locally

### Backend

From the repository root:

```powershell
cd backend
npm ci
```

Copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET` to a local secret. Configure `MONGO_URI` if you are not using the default local database. Do not commit `.env` files.

With MongoDB running, seed the hubs and start the API:

```powershell
npm run seed
npm start
```

The API listens on port `5000` by default. `PORT` can override it.

### Frontend

In a second terminal:

```powershell
cd frontend
npm ci
```

Copy `frontend/.env.example` to `frontend/.env` if you need to change the API URL. Its default is `http://localhost:5000/api/v1`. Start the Vite development server:

```powershell
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Accounts and roles

Register through the application or `POST /api/v1/auth/register`; new accounts have the `customer` role. For local demos that require an agent, change the test account's `role` to `agent` in the MongoDB `Customer` collection, then sign in again at `/agent-login`. Do not promote accounts this way in a production database.

## API overview

All routes are under `/api/v1`. Login returns a bearer token; send it in the `Authorization` header for protected routes.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a customer account |
| `POST` | `/auth/login` | Public | Sign in and receive a token |
| `GET` | `/hubs` | Public | List hubs; response includes `X-Cache` |
| `PATCH` | `/hubs/:id` | Agent | Toggle a hub's operational state |
| `POST` | `/parcels` | Customer | Book a parcel |
| `GET` | `/parcels/my` | Customer | List the signed-in customer's parcels |
| `GET` | `/parcels` | Agent | List parcels for the agent dashboard |
| `PATCH` | `/parcels/:id/cancel` | Authenticated owner | Cancel a parcel while it is booked |
| `PATCH` | `/parcels/:id/status` | Agent | Advance a parcel by one delivery status |

Booking validates the destination, weight, service type, and operational origin hub. The server calculates the charge and returns the created parcel with HTTP `201`. Duplicate email registration returns `409`; invalid input returns `400`.

## Postman collections

Import either collection from `backend/postman/`:

- [SwiftParcel.postman_collection.json](backend/postman/SwiftParcel.postman_collection.json) covers registration, login, booking, authorization, validation, and parcel lifecycle requests. Set `baseUrl` and the agent's `agentEmail` and `agentPassword`; run requests in order.
- [Task5.postman_collection.json](backend/postman/Task5.postman_collection.json) checks hub-cache `MISS`/`HIT` behavior and creates a test booking. Set `baseUrl`, `agentEmail`, `agentPassword`, `customerEmail`, and `customerPassword` in the active Postman environment.

Use a local or dedicated test database when running these collections: requests can create bookings and toggle a hub. The hub cache is in memory with a 60-second TTL. An agent hub update invalidates the cached list.

## Implementation notes

- Mongoose models define customers, hubs, and parcels; `npm run seed` upserts seven Gujarat hubs.
- Parcel bookings are saved before the API emits `parcel-booked`. A listener simulates a two-second notification asynchronously, so the booking response does not wait for it.
- The frontend includes customer booking/history views and an agent dashboard. The `AgentPanel` route is lazy-loaded and emitted as a separate production bundle chunk.
- The hub cache is process-local. With multiple API instances, use a shared cache such as Redis to share values and invalidations. In-process notification events are not durable; a message queue is more appropriate if delivery must survive restarts.

## Build and preview

From `frontend`:

```powershell
npm run build
npm run preview
```

The production build lists an `AgentPanel-<hash>.js` asset separately. To demonstrate route loading, open the preview in Chrome, enable **Disable cache** in DevTools **Network**, select **Slow 3G**, load the login page, then sign in as an agent and open the agent route. The AgentPanel chunk should be requested when that route loads.

## Verification and evidence

- [Task 4 database verification](report/task-4-database.md) records observed validation, pricing, ownership, status-transition, and duplicate-registration behavior.
- [Live API evidence](report/live-evidence.md) includes sample booking responses, cache headers, server logs, and a saved parcel document.
- [Build output](report/screenshots/build.png), [login network capture](report/screenshots/network-login.png), and [agent network capture](report/screenshots/network-agent.png) document the earlier production-build comparison. Those network captures used 3G throttling; select Slow 3G when recording a new demonstration.

The recorded bundle-size comparison was:

| AgentPanel import | Main JS (kB) | Main JS gzip (kB) |
| --- | ---: | ---: |
| Static | 272.37 | 86.42 |
| Lazy | 272.54 | 86.65 |

In that comparison, lazy loading deferred a separate 1.15 kB AgentPanel chunk; the main bundle was 0.17 kB larger. These are measurements from that build, not guaranteed sizes for later builds.

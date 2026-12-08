# itue301-exam-24DCE008-A

## Task 4 database folders

| Backend location | Responsibility |
| --- | --- |
| `config/db.js` | Connects Mongoose using `MONGO_URI` from `backend/.env`. |
| `models/` | Defines Customer, Hub and Parcel fields, references, timestamps and indexes. |
| `scripts/seedHubs.js` | Seeds three hubs with `npm run seed` from `backend/`. |
| `controllers/parcelController.js` | Calculates charges, lists customer bookings and applies status changes. |
| `middleware/` | Validates incoming bookings and translates database errors into HTTP responses. |

See the [Task 4 verification report](report/task-4-database.md) for observed API responses.

## Task 3 API

From `backend`, run `npm ci`, configure `.env` using `.env.example`, start MongoDB, then run `npm run seed` and `npm start`. To provision an agent, register a customer and set that account’s role to `agent` in the MongoDB `Customer` collection. Log in again to receive the agent JWT.

**Richardson Maturity Model — Level 2**

The API exposes resources such as hubs and parcels through distinct URLs and uses GET, POST and PATCH for their operations.
HTTP status codes communicate outcomes such as 201 for creation, 403 for denied access and 409 for duplicate registration.

Import [the Task 3 collection](backend/postman/SwiftParcel.postman_collection.json) into Postman. Use a test database with an operational hub, set `baseUrl`, `agentEmail` and `agentPassword`, and run the requests in order. The collection creates customer bookings and toggles a hub twice.

## SwiftParcel frontend

From `frontend`, install dependencies with `npm ci`, copy `.env.example` to `.env`, and run `npm run dev`. Set `VITE_API_URL` to the Express API base URL, including `/api/v1`. Login, booking and parcel history require the API and its MongoDB connection.

## Task 2 performance

Both measurements use the same frontend and Vite production settings. Only the AgentPanel import changed between builds.

| AgentPanel import | Main JS (kB) | Main JS gzip (kB) |
| --- | ---: | ---: |
| Static | 272.37 | 86.42 |
| Lazy | 272.54 | 86.65 |

Lazy loading deferred the 1.15 kB agent chunk. The main bundle grew by 0.17 kB in this build, so the measured benefit is route-specific loading. Parcel filtering and cancellation also avoid repeat list requests. [Production build output](report/screenshots/build.png)

Chrome recorded the production login and agent routes with 3G throttling. The login page loaded the main script and stylesheet. Opening the agent route with a local test session requested the AgentPanel script. This browser check exercised route loading independently of backend authentication. [Login network capture](report/screenshots/network-login.png) · [Agent network capture](report/screenshots/network-agent.png)

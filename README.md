# itue301-exam-24DCE008-A

## Task 5 — Hub cache and booking notifications

### Hub response times

The API caches the hub list under `hubs:all` for 60 seconds. An agent update deletes that key. In the local Postman collection run using Newman, the first GET after each update returned `X-Cache: MISS` and showed the new hub status. The next GET returned `X-Cache: HIT`.

| GET /api/v1/hubs | Run 1 | Run 2 | Run 3 | Average |
| --- | ---: | ---: | ---: | ---: |
| MISS | 10 ms | 6 ms | 6 ms | 7.33 ms |
| HIT | 4 ms | 3 ms | 4 ms | 3.67 ms |

Serving the cached list avoided a MongoDB read and took about half as long on average in this local run.

To repeat the measurement, import the [Task 5 collection](backend/postman/Task5.postman_collection.json) into Postman. Use a freshly started test API with an operational hub. Set `baseUrl`, `agentEmail`, `agentPassword`, `customerEmail` and `customerPassword`, then run the collection in order. It toggles one hub twice and books one test parcel.

### Booking notification

After saving the parcel, the API emits `parcel-booked` with its tracking ID, destination city and customer email. The shared listener starts a two-second simulated SMS and catches notification errors. The server logged the HTTP 201 response in 23.2 ms while the notification was still pending.

```text
[NOTIFY] start 2026-12-08T09:05:24.566Z SP-c949b423-44ec-44db-9540-65a5751798c1
[POST] [/api/v1/parcels] [201] [23.2 ms]
[NOTIFY] done 2026-12-08T09:05:26.582Z SP-c949b423-44ec-44db-9540-65a5751798c1
```

### Scaling to three API instances

- Each instance has its own hub cache, so an update on one can leave the other two serving stale data.
- A shared Redis cache gives all instances the same key to read and invalidate.
- An in-process event reaches only local listeners and can disappear on restart. A durable queue such as RabbitMQ lets a worker acknowledge a notification after processing it.
- Keeping cached data and pending jobs outside the API processes lets the load balancer send each request to any stateless instance.

## Task 4 database folders

| Backend location | Responsibility |
| --- | --- |
| `config/db.js` | Connects Mongoose using `MONGO_URI` from `backend/.env`. |
| `models/` | Defines Customer, Hub and Parcel fields, references, timestamps and indexes. |
| `scripts/seedHubs.js` | Seeds seven Gujarat hubs with `npm run seed` from `backend/`. |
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

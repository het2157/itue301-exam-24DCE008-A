# itue301-exam-24DCE008-A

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

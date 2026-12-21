# VolunteerMatch AI

Volunteer matching frontend and its Node.js API.

## Run locally

Run `run.bat` to start the API on port 4000 and Vite on port 5173. Vite proxies `/api` requests to the API during local development. Alternatively, run `npm run server` and `npm run dev` in separate terminals.

The API creates `server/data/db.json` and its signing secret on first start. Demo accounts:

- Volunteer: `aarav.sharma@example.in` / `volunteer123`
- NGO coordinator: `coordinator@pehchaanstreetschool.org` / `ngo123`

## Deploy separately

Deploy the Node API as a persistent service and deploy the Vite app as a static site. Configure `VITE_API_URL` to the backend's public origin when building the frontend (for example, `https://api.example.com`). The backend must allow browser CORS requests from the frontend origin. Set a stable `AUTH_SECRET` on the backend so signed-in sessions remain valid across restarts. The backend stores app data in a local JSON file, so deploy it on a host with persistent storage.

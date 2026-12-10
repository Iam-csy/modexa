# Modexa

An AI model explorer and API cost simulator. Browse models, compare them side by side, and estimate what a workload will cost.

- **Client:** React (Vite), Tailwind CSS, React Router, Context API, Axios, Recharts, Lucide icons
- **Server:** Node.js, Express, MongoDB with Mongoose, express-validator, express-rate-limit

```
modexa/
  client/   React app (deploy to Vercel)
  server/   Express API (deploy to Render)
  docs/     CODE_WALKTHROUGH.md explains every part of the code
```

Nothing is hard-coded: the API address, database string and allowed origins all come from environment variables, and all model and provider data lives in MongoDB (loaded from `server/seed/data/*.json`).

---

## 1. Run it locally

You need Node.js 18 or newer and a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works, or a local MongoDB).

### Server

```bash
cd server
npm install
cp .env.example .env        # then open .env and set MONGO_URI
npm run seed                # fills the database (wipes existing models/providers first)
npm run dev                 # http://localhost:5000
```

Check it works: open http://localhost:5000/api/health and http://localhost:5000/api/models.

### Client

```bash
cd client
npm install
cp .env.example .env        # the defaults are fine for local development
npm run dev                 # http://localhost:5173
```

In development the client calls `/api/...` and Vite forwards it to `http://localhost:5000`, so `VITE_API_URL` can stay empty.

### Tests

```bash
cd server
npm test                    # unit tests for the cost formulas
```

---

## 2. Deploy

Deploy in this order: database, then server, then client, then one small CORS fix.

### Step 1: MongoDB Atlas

1. Create a free cluster, then a database user (username and password).
2. **Network Access** > add `0.0.0.0/0` (Render's IPs change, so this is the simplest option).
3. **Connect** > Drivers > copy the connection string. Put your password in it and add the database name:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/modelscope?retryWrites=true&w=majority`
   (If the password has special characters like `@`, URL-encode them.)
4. Seed the database once from your own computer: put this string in `server/.env` as `MONGO_URI`, then run `npm run seed` inside `server/`.

### Step 2: Server on Render

1. Push this repo to GitHub.
2. Render > **New** > **Web Service** > pick the repo.
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Environment variables:
   | Name | Value |
   |---|---|
   | `MONGO_URI` | your Atlas string |
   | `NODE_ENV` | `production` |
   | `CLIENT_URL` | leave empty for now, fill in at Step 4 |
5. Deploy, then open `https://YOUR-API.onrender.com/api/health`. It should say the API is running.

The free Render plan sleeps after inactivity, so the first request after a break can take about 30 seconds. The client waits for it.

### Step 3: Client on Vercel

1. Vercel > **Add New Project** > pick the same repo.
2. **Root Directory:** `client`. The framework is detected as Vite.
3. Environment variable: `VITE_API_URL` = `https://YOUR-API.onrender.com/api` (must end with `/api`).
4. Deploy. `client/vercel.json` already makes page refreshes on routes like `/models` work.

### Step 4: Allow the client in CORS

Back in Render, set `CLIENT_URL` to your Vercel address (no trailing slash), for example `https://modexa.vercel.app`. You can list several, separated by commas. Render redeploys automatically.

### If something fails

| Symptom | Cause |
|---|---|
| "Cannot reach the server" on the site | `VITE_API_URL` is missing or wrong. Fix it in Vercel and **redeploy** (Vite reads it at build time). |
| Browser console shows a CORS error | `CLIENT_URL` on Render doesn't exactly match your Vercel URL. |
| Server logs "MongoDB connection failed" | Wrong password in the string, or Atlas Network Access doesn't allow Render. |
| Pages are empty, API works | You haven't run `npm run seed` against the Atlas database. |
| Compare page says model not found after re-seeding | Re-seeding creates new ids. Press "Clear comparison" and add models again. |

---

## 3. About the data

Prices are **USD per 1M tokens**, copied from each provider's own pricing page. The interface displays amounts with the ₹ symbol as requested; it does not convert the underlying USD values to INR. Every model stores its `pricingSourceUrl` and `lastVerifiedAt`, and both are shown in the app.

Please read before you present this:

- **Anthropic and OpenAI** prices were read from their official pricing pages on 8-9 Dec 2026.
- **Gemini 3.6 Flash** is on an introductory price that ends 31 Dec 2026 (it doubles on 1 Jan 2027). I could only confirm it through third-party price trackers, because the copy of Google's page available was older. The model's pricing note says so.
- **Gemini 3.1 Pro Preview** was last confirmed on a copy of Google's page dated 2 Jun 2026, so its `lastVerifiedAt` is that date. Re-check it.
- **Context window** is only filled in when the source states it. Otherwise the app shows "Not published". It is not guessed.
- **Capabilities** are the features listed on the pricing pages (batch, prompt caching, fast mode and so on). They are not benchmark claims.
- `officialModelUrl` points to each provider's model documentation index. Open the three links once before you deploy.
- Prices change often. Run the seed again after updating the JSON, and update `lastVerifiedAt`.

### Updating prices

1. Edit `server/seed/data/models.json` (price, `lastVerifiedAt`, `pricingNote`).
2. Run `npm run seed` in `server/` (it needs `MONGO_URI` pointing at the database you want to update).

### Adding a model or provider

Add an object to `models.json` (or `providers.json`), keeping the same fields, then seed again. A model's `providerSlug` must match a provider's `slug`.

---

## 4. Cost formulas

All maths is in `server/services/costCalculator.js`.

```
Input cost per request  = (input tokens  / 1,000,000) x input price
Output cost per request = (output tokens / 1,000,000) x output price
Cost per request        = input cost + output cost
Total requests          = requests per day x number of days
Total cost              = cost per request x total requests
Daily cost              = cost per request x requests per day
Monthly cost            = daily cost x 30
Yearly cost             = daily cost x 365
```

These are estimates. They use list prices and leave out batch/caching discounts, fast-mode premiums, long-prompt tiers, taxes and free tiers.

---

## 5. API reference

All responses look like `{ "success": true, "message": "...", "data": ... }`. Errors return `{ "success": false, "message": "..." }` with the right status code (400 invalid input, 404 not found, 429 rate limited).

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/models` | List models. Query: `search`, `provider` (slug or id), `capability`, `sort` (`name`, `inputPrice`, `outputPrice`), `order`, `page`, `limit` |
| GET | `/api/models/capabilities` | All capability names (for the filter) |
| GET | `/api/models/compare?ids=a,b` | 2 to 4 models by id |
| GET | `/api/models/:id` | One model (also counts a view) |
| GET | `/api/providers` | Providers with their models |
| GET | `/api/providers/:id` | One provider with full model data |
| POST | `/api/simulator/calculate` | Body: `modelId`, `inputTokens`, `outputTokens`, `requestsPerDay`, `days` |
| POST | `/api/simulator/compare` | Same body but `modelIds` (2 to 4); cheapest first |
| GET | `/api/analytics/overview` | Totals, averages, recently added, most viewed |
| GET | `/api/analytics/pricing` | Prices of every model (for the chart) |

Two small additions beyond the brief: `GET /api/models/capabilities` (fills the filter dropdown) and a `views` counter on each model (powers "Most viewed" on the dashboard, since there is no other real popularity data).

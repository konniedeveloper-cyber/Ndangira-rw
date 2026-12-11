# Ndangira

Ndangira helps people find trusted local services across Rwanda. The starter experience includes searchable business listings, city and category filters, saved places, directions, a business submission form, and an interactive Google Map when a Maps JavaScript API key is configured.

## Run locally

Requirements: Node.js 20.9 or later and pnpm.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Without a MongoDB connection, the app displays sample listings. To publish real listings, copy `.env.example` to `.env.local` and set `MONGODB_URI` to your MongoDB connection string. The API creates a `businesses` collection and a geospatial index when it connects.

For the live, interactive Google map, create a Google Maps Platform API key with the Maps JavaScript API enabled and set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local`. Without this key, Ndangira displays a local map preview with pins and provides Google Maps directions links.

```bash
pnpm lint
pnpm build
pnpm start
```

The business API is available at `GET /api/businesses` and `POST /api/businesses`. New listings need a business name, category, city, neighbourhood, description, phone, hours, price, and longitude/latitude coordinates in Rwanda.

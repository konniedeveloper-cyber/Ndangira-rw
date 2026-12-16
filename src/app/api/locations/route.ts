import { NextResponse } from "next/server";

type LocationResult = {
  label: string;
  coordinate: { lat: number; lng: number };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRwandaCoordinate(latitude: number, longitude: number) {
  return (
    latitude >= -2.9 &&
    latitude <= -1 &&
    longitude >= 28.8 &&
    longitude <= 30.9
  );
}

let lastSearchAt = 0;
const searchCache = new Map<string, { expiresAt: number; results: LocationResult[] }>();

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 3 || query.length > 100) {
    return NextResponse.json(
      { error: "Enter a location with at least 3 characters.", code: "INVALID_QUERY" },
      { status: 400 },
    );
  }

  const cacheKey = query.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ locations: cached.results });
  }

  const now = Date.now();
  if (now - lastSearchAt < 1000) {
    return NextResponse.json(
      { error: "Wait a moment before searching again.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": "1" } },
    );
  }
  lastSearchAt = now;

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("countrycodes", "rw");
  url.searchParams.set("limit", "5");
  url.searchParams.set("q", query);

  try {
    const response = await fetch(url, {
      headers: {
        "Accept-Language": "en",
        "User-Agent": "Ndangira-rwanda/0.1 (https://github.com/konniedeveloper-cyber/Ndangira-rwanda)",
      },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("OpenStreetMap location search failed.", response.status);
      return NextResponse.json(
        { error: "Location search is unavailable.", code: "SEARCH_UNAVAILABLE" },
        { status: 502 },
      );
    }

    const payload: unknown = await response.json();
    const results = Array.isArray(payload) ? payload : [];
    const locations = results.flatMap((result) => {
      if (!isRecord(result)) return [];
      const latitude = typeof result.lat === "string" ? Number(result.lat) : NaN;
      const longitude = typeof result.lon === "string" ? Number(result.lon) : NaN;
      const label =
        typeof result.display_name === "string" ? result.display_name.trim() : "";
      if (
        !label ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        !isRwandaCoordinate(latitude, longitude)
      ) {
        return [];
      }

      return [{ label, coordinate: { lat: latitude, lng: longitude } }];
    });

    searchCache.set(cacheKey, { expiresAt: Date.now() + 86400000, results: locations });
    if (searchCache.size > 1000) {
      const firstKey = searchCache.keys().next().value;
      if (firstKey) searchCache.delete(firstKey);
    }

    return NextResponse.json({ locations });
  } catch (error) {
    console.error("OpenStreetMap location search request failed.", error);
    return NextResponse.json(
      { error: "Location search is unavailable.", code: "SEARCH_UNAVAILABLE" },
      { status: 503 },
    );
  }
}

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type DragEvent as ReactDragEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import type * as Leaflet from "leaflet";
import {
  businessAvatars,
  businessCategories,
  type Business,
  type BusinessAvatarId,
  type BusinessCategory,
  type City,
} from "@/lib/businesses";
import {
  assetCategories,
  assetCategoryEmojis,
  type AssetCategory,
  type AssetListing,
} from "@/lib/assets";
import { translations, type Language } from "@/lib/translations";
import styles from "./page.module.css";

type CityFilter = City | "All Rwanda";
type Navigation = "explore" | "saved";
type DiscoveryMode = "businesses" | "assets";
type ListingFormKind = "business" | "asset";
type Theme = "light" | "dark";
type MapBaseMap = "streets" | "terrain";
type AuthMode = "login" | "signup";
type AccountType = "personal" | "business";
type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  accountType: AccountType;
  businessAvatarId?: BusinessAvatarId;
  otherBusinessType?: string;
};
type Coordinate = { lat: number; lng: number };
type LocationSuggestion = { label: string; coordinate: Coordinate };

const nearbyRadiusKm = 25;
const mapBaseMaps: Record<MapBaseMap, { url: string; options: Leaflet.TileLayerOptions }> = {
  streets: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    },
  },
  terrain: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    options: {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      className: styles.greenTerrainTiles,
    },
  },
};

function subscribeToPreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("ndangira-preferences-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("ndangira-preferences-change", callback);
  };
}

function getLanguagePreference(): Language {
  return window.localStorage.getItem("ndangira-language") === "rw" ? "rw" : "en";
}

function getThemePreference(): Theme {
  return window.localStorage.getItem("ndangira-theme") === "dark" ? "dark" : "light";
}

const cityCenters = {
  "All Rwanda": { center: { lat: -1.94, lng: 29.87 }, zoom: 8 },
  Kigali: { center: { lat: -1.9441, lng: 30.0619 }, zoom: 13 },
  Musanze: { center: { lat: -1.4998, lng: 29.6341 }, zoom: 13 },
  Huye: { center: { lat: -2.5967, lng: 29.7394 }, zoom: 13 },
};

function fileMatchesAccept(file: File, accept: string) {
  const fileName = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();
  return accept.split(",").some((acceptedType) => {
    const type = acceptedType.trim().toLowerCase();
    if (type.startsWith(".")) return fileName.endsWith(type);
    if (type.endsWith("/*")) return mimeType.startsWith(type.slice(0, -1));
    return mimeType === type;
  });
}

function FileDropField({
  name,
  label,
  hint,
  accept,
  required = false,
  dropPrompt,
  invalidFileMessage,
}: {
  name: string;
  label: string;
  hint: string;
  accept: string;
  required?: boolean;
  dropPrompt: string;
  invalidFileMessage: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [dropError, setDropError] = useState("");

  function handleDrop(event: ReactDragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files.item(0);
    if (!file) return;
    if (!fileMatchesAccept(file, accept)) {
      setDropError(invalidFileMessage);
      return;
    }

    const input = inputRef.current;
    if (!input) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    setFileName(file.name);
    setDropError("");
  }

  return (
    <label
      className={`${styles.fileDropZone} ${isDragging ? styles.fileDropZoneActive : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <span className={styles.fileDropTitle}>{label}</span>
      <span className={styles.fileDropPrompt} aria-live="polite">
        {fileName || dropPrompt}
      </span>
      <input
        ref={inputRef}
        className={styles.fileDropInput}
        name={name}
        type="file"
        accept={accept}
        required={required}
        onChange={(event) => {
          setFileName(event.currentTarget.files?.[0]?.name ?? "");
          setDropError("");
        }}
      />
      {dropError && <span className={styles.fileDropError} role="alert">{dropError}</span>}
      <span className={styles.fileDropHint}>{hint}</span>
    </label>
  );
}

function cityCenterFor(city: string) {
  return Object.prototype.hasOwnProperty.call(cityCenters, city)
    ? cityCenters[city as keyof typeof cityCenters]
    : undefined;
}

function Icon({
  name,
  size = 18,
}: {
  name:
    | "search"
    | "pin"
    | "pushpin"
    | "bookmark"
    | "locate"
    | "layers"
    | "arrow"
    | "plus"
    | "close"
    | "trash"
    | "coffee"
    | "bed"
    | "food"
    | "sparkles"
    | "bag"
    | "tag"
    | "clock"
    | "star"
    | "phone"
    | "location"
    | "moon"
    | "sun"
    | "user"
    | "logout";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "search":
      return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></svg>;
    case "pin":
      return <svg {...common}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
    case "pushpin":
      return <svg {...common} viewBox="0 0 16 16" fill="currentColor" stroke="none"><path d="M9.828.722a.5.5 0 0 1 .354.146l4.95 4.95a.5.5 0 0 1-.354.854h-1.232l-.9 2.71a1.5 1.5 0 0 1-.94.94l-2.71.9v1.232a.5.5 0 0 1-.854.354l-4.95-4.95a.5.5 0 0 1 .146-.807l2.487-.994a2 2 0 0 0 1.092-1.092l.994-2.487a.5.5 0 0 1 .807-.146Z" /><path d="m6.5 8.5-4.146 4.147a.5.5 0 0 1-.708-.708L5.793 7.793l.707.707Z" /></svg>;
    case "locate":
      return <svg {...common}><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="1.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>;
    case "layers":
      return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "bookmark":
      return <svg {...common}><path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-4-6 4V4.75Z" /></svg>;
    case "arrow":
      return <svg {...common}><path d="M5 12h14M13 5l7 7-7 7" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "close":
      return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
    case "trash":
      return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
    case "coffee":
      return <svg {...common}><path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8ZM17 10h2a2 2 0 1 1 0 4h-2M7 3v2M12 3v2" /></svg>;
    case "bed":
      return <svg {...common}><path d="M3 19V6M3 16h18v3M21 19V11a2 2 0 0 0-2-2h-6v7M3 12h5a2 2 0 0 1 2 2v2" /></svg>;
    case "food":
      return <svg {...common}><path d="M3 10h18l-2 10H5L3 10ZM2 7h20M8 4h.01M12 4h.01M16 4h.01" /></svg>;
    case "sparkles":
      return <svg {...common}><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM19 15l1 2.5 2.5 1-2.5 1L19 22l-1-2.5-2.5-1 2.5-1 1-2.5Z" /></svg>;
    case "bag":
      return <svg {...common}><path d="M5 8h14l1 12H4L5 8ZM9 8a3 3 0 0 1 6 0" /></svg>;
    case "tag":
      return <svg {...common}><path d="m20 13-7 7-11-11V2h7l11 11Z" /><circle cx="6.5" cy="6.5" r="1" /></svg>;
    case "clock":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "star":
      return <svg {...common}><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg>;
    case "phone":
      return <svg {...common}><path d="M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 3a13 13 0 0 1-5-5l3-2-2-5Z" /></svg>;
    case "location":
      return <svg {...common}><path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" /><circle cx="12" cy="9" r="2.3" /></svg>;
    case "moon":
      return <svg {...common}><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z" /></svg>;
    case "sun":
      return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>;
    case "user":
      return <svg {...common}><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>;
    case "logout":
      return <svg {...common}><path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>;
  }
}

function BrandMark() {
  return (
    <span className={styles.brandMark} aria-hidden="true">
      <Image src="/logo.png" alt="" width={29} height={29} />
    </span>
  );
}

function pinPosition(
  business: Pick<Business, "latitude" | "longitude">,
  city: CityFilter,
  origin?: Coordinate,
) {
  const cityCenter = cityCenterFor(city) ?? cityCenters["All Rwanda"];
  const bounds = origin
    ? {
        west: origin.lng - 0.3,
        east: origin.lng + 0.3,
        south: origin.lat - 0.25,
        north: origin.lat + 0.25,
      }
    : city === "All Rwanda"
    ? { west: 29.35, east: 30.35, south: -2.72, north: -1.35 }
    : {
        west: cityCenter.center.lng - 0.12,
        east: cityCenter.center.lng + 0.12,
        south: cityCenter.center.lat - 0.1,
        north: cityCenter.center.lat + 0.1,
      };
  const left = ((business.longitude - bounds.west) / (bounds.east - bounds.west)) * 100;
  const top = ((bounds.north - business.latitude) / (bounds.north - bounds.south)) * 100;

  return {
    left: `${Math.min(91, Math.max(8, left))}%`,
    top: `${Math.min(84, Math.max(13, top))}%`,
  };
}

function coordinatePosition(coordinate: Coordinate, city: CityFilter, origin?: Coordinate) {
  const cityCenter = cityCenterFor(city) ?? cityCenters["All Rwanda"];
  const bounds = origin
    ? {
        west: origin.lng - 0.3,
        east: origin.lng + 0.3,
        south: origin.lat - 0.25,
        north: origin.lat + 0.25,
      }
    : city === "All Rwanda"
    ? { west: 29.35, east: 30.35, south: -2.72, north: -1.35 }
    : {
        west: cityCenter.center.lng - 0.12,
        east: cityCenter.center.lng + 0.12,
        south: cityCenter.center.lat - 0.1,
        north: cityCenter.center.lat + 0.1,
      };
  const left = ((coordinate.lng - bounds.west) / (bounds.east - bounds.west)) * 100;
  const top = ((bounds.north - coordinate.lat) / (bounds.north - bounds.south)) * 100;
  return {
    left: `${Math.min(91, Math.max(8, left))}%`,
    top: `${Math.min(84, Math.max(13, top))}%`,
  };
}

function cityName(city: CityFilter, language: Language) {
  return city === "All Rwanda" ? translations[language].allRwanda : city;
}

function getBusinessAvatar(avatarId?: BusinessAvatarId) {
  return businessAvatars.find((avatar) => avatar.id === avatarId) ?? businessAvatars[0];
}

function isBusinessCategory(value: string): value is BusinessCategory {
  return businessCategories.some((category) => category === value);
}

function isAssetCategory(value: string): value is AssetCategory {
  return assetCategories.some((category) => category === value);
}

function BusinessAvatarPicker({
  selectedId,
  onSelect,
  label,
  labels,
}: {
  selectedId: BusinessAvatarId;
  onSelect: (id: BusinessAvatarId) => void;
  label: string;
  labels: Record<BusinessAvatarId, string>;
}) {
  return (
    <div className={styles.businessAvatarPicker}>
      <p>{label}</p>
      <div className={styles.businessAvatarGrid}>
        {businessAvatars.map((avatar) => (
          <button
            key={avatar.id}
            className={`${styles.businessAvatarChoice} ${
              selectedId === avatar.id ? styles.businessAvatarChoiceSelected : ""
            }`}
            type="button"
            aria-pressed={selectedId === avatar.id}
            onClick={() => onSelect(avatar.id)}
          >
            <span
              className={styles.businessAvatarPreview}
              style={{ backgroundColor: avatar.background }}
              aria-hidden="true"
            >
              {avatar.emoji}
            </span>
            <span>{labels[avatar.id]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function distanceInKm(origin: Coordinate, destination: Coordinate) {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDistance = toRadians(destination.lat - origin.lat);
  const longitudeDistance = toRadians(destination.lng - origin.lng);
  const latitudeOrigin = toRadians(origin.lat);
  const latitudeDestination = toRadians(destination.lat);
  const value =
    Math.sin(latitudeDistance / 2) ** 2 +
    Math.cos(latitudeOrigin) *
      Math.cos(latitudeDestination) *
      Math.sin(longitudeDistance / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function isRwandaCoordinate(coordinate: Coordinate) {
  return (
    coordinate.lat >= -2.9 &&
    coordinate.lat <= -1 &&
    coordinate.lng >= 28.8 &&
    coordinate.lng <= 30.9
  );
}

export function Explorer() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [assets, setAssets] = useState<AssetListing[]>([]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<BusinessCategory | "All">("All");
  const [activeAssetCategory, setActiveAssetCategory] = useState<AssetCategory | "All">("All");
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>("Restaurant");
  const [assetCategory, setAssetCategory] = useState<AssetCategory>("Motorcycle");
  const [discoveryMode, setDiscoveryMode] = useState<DiscoveryMode>("businesses");
  const [selectedCity, setSelectedCity] = useState<CityFilter>("All Rwanda");
  const [navigation, setNavigation] = useState<Navigation>("explore");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [apiError, setApiError] = useState("");
  const [assetApiError, setAssetApiError] = useState("");
  const [isBusinessesLoading, setIsBusinessesLoading] = useState(true);
  const [isAssetsLoading, setIsAssetsLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [deletingBusinessId, setDeletingBusinessId] = useState("");
  const [isListingOpen, setIsListingOpen] = useState(false);
  const [listingFormKind, setListingFormKind] = useState<ListingFormKind>("business");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [businessPin, setBusinessPin] = useState<Coordinate | null>(null);
  const [businessPinAccuracy, setBusinessPinAccuracy] = useState<number | null>(null);
  const [businessAvatarId, setBusinessAvatarId] = useState<BusinessAvatarId>("ecommerce");
  const [businessPinError, setBusinessPinError] = useState<
    "required" | "outside-rwanda" | null
  >(null);
  const [businessPinLocationStatus, setBusinessPinLocationStatus] = useState<
    "idle" | "requesting" | "denied" | "unavailable" | "outside-rwanda"
  >("idle");
  const [businessPickerMapReady, setBusinessPickerMapReady] = useState(false);
  const [businessPickerMapError, setBusinessPickerMapError] = useState(false);
  const businessPinRequestId = useRef(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authAccountType, setAuthAccountType] = useState<AccountType>("personal");
  const [authBusinessAvatarId, setAuthBusinessAvatarId] =
    useState<BusinessAvatarId>("ecommerce");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [mapBaseMap, setMapBaseMap] = useState<MapBaseMap>("streets");
  const [locationStatus, setLocationStatus] = useState<
    "prompt" | "requesting" | "granted" | "denied" | "unavailable"
  >("prompt");
  const [userLocation, setUserLocation] = useState<Coordinate | null>(null);
  const [selectedLocationLabel, setSelectedLocationLabel] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>([]);
  const [isLocationSearching, setIsLocationSearching] = useState(false);
  const [locationSearchError, setLocationSearchError] = useState<
    "failed" | "no-results" | "rate-limited" | null
  >(null);
  const [previewZoom, setPreviewZoom] = useState(1);
  const locationSearchRequestId = useRef(0);
  const language = useSyncExternalStore(
    subscribeToPreferences,
    getLanguagePreference,
    (): Language => "en",
  );
  const theme = useSyncExternalStore(
    subscribeToPreferences,
    getThemePreference,
    (): Theme => "light",
  );
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Leaflet.Map | null>(null);
  const baseMapLayer = useRef<Leaflet.TileLayer | null>(null);
  const leafletModule = useRef<typeof import("leaflet") | null>(null);
  const markerClusterGroupFactory = useRef<
    ((options?: Leaflet.MarkerClusterGroupOptions) => Leaflet.MarkerClusterGroup) | null
  >(null);
  const markers = useRef<Leaflet.Layer[]>([]);
  const businessPickerMapElement = useRef<HTMLDivElement>(null);
  const businessPickerMapInstance = useRef<Leaflet.Map | null>(null);
  const businessPinMarker = useRef<Leaflet.Marker | null>(null);
  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me")
      .then(async (response) => {
        const data = (await response.json()) as { user?: AuthUser | null; error?: string };
        if (!response.ok) {
          throw new Error(data.error ?? "AUTH_UNAVAILABLE");
        }
        if (active) setAuthUser(data.user ?? null);
      })
      .catch((error: unknown) => {
        console.error("Could not check the current account.", error);
        if (active) setNotice("AUTH_UNAVAILABLE");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch("/api/businesses")
      .then(async (response) => {
        const data = (await response.json()) as {
          businesses?: Business[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? "Business listings could not be loaded.");
        }
        if (active && Array.isArray(data.businesses)) {
          setBusinesses(data.businesses);
          setSelectedId(data.businesses[0]?.id ?? "");
        }
      })
      .catch((error: unknown) => {
        console.error("Could not refresh business listings.", error);
        if (active) {
          setApiError(
            error instanceof Error ? error.message : "Business listings could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsBusinessesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch("/api/assets")
      .then(async (response) => {
        const data = (await response.json()) as {
          assets?: AssetListing[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? "Asset listings could not be loaded.");
        }
        if (active && Array.isArray(data.assets)) {
          setAssets(data.assets);
          setSelectedAssetId(data.assets[0]?.id ?? "");
        }
      })
      .catch((error: unknown) => {
        console.error("Could not refresh asset listings.", error);
        if (active) {
          setAssetApiError(
            error instanceof Error ? error.message : "Asset listings could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsAssetsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!active) return;
        const coordinate = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(coordinate);
        setLocationStatus("granted");
        setSelectedLocationLabel("");
        setLocationQuery("");
        setLocationSuggestions([]);
        setSelectedCity("All Rwanda");
      },
      (error) => {
        if (!active) return;
        setLocationStatus(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    let initializedMap: Leaflet.Map | null = null;
    import("leaflet")
      .then(async (importedLeaflet) => {
        const browserWindow = window as Window & { L?: typeof import("leaflet") };
        const leaflet: typeof import("leaflet") =
          browserWindow.L ??
          (Object.assign({}, importedLeaflet) as typeof import("leaflet"));
        browserWindow.L = leaflet;
        await import("leaflet.markercluster");
        if (!active || !mapElement.current) return;
        const map = leaflet.map(mapElement.current, {
          zoomControl: false,
          attributionControl: true,
        });
        map.setView(
          [cityCenters["All Rwanda"].center.lat, cityCenters["All Rwanda"].center.lng],
          cityCenters["All Rwanda"].zoom,
        );
        leafletModule.current = leaflet;
        markerClusterGroupFactory.current = leaflet.markerClusterGroup;
        initializedMap = map;
        mapInstance.current = map;
        map.whenReady(() => {
          if (active) setMapReady(true);
        });
      })
      .catch((error: unknown) => {
        console.error("OpenStreetMap could not be initialized.", error);
        if (active) setMapError(true);
      });

    return () => {
      active = false;
      initializedMap?.remove();
      if (mapInstance.current === initializedMap) {
        mapInstance.current = null;
        baseMapLayer.current = null;
        leafletModule.current = null;
        markerClusterGroupFactory.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstance.current;
    const leaflet = leafletModule.current;
    if (!mapReady || !map || !leaflet) return;

    baseMapLayer.current?.remove();
    const source = mapBaseMaps[mapBaseMap];
    baseMapLayer.current = leaflet.tileLayer(source.url, source.options).addTo(map);
  }, [mapBaseMap, mapReady]);

  useEffect(() => {
    if (!isListingOpen) return;

    let active = true;
    let initializedMap: Leaflet.Map | null = null;
    import("leaflet")
      .then((leaflet) => {
        if (!active || !businessPickerMapElement.current) return;
        const map = leaflet.map(businessPickerMapElement.current, {
          zoomControl: true,
          attributionControl: true,
        });
        leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);
        map.setView(
          [cityCenters.Kigali.center.lat, cityCenters.Kigali.center.lng],
          cityCenters.Kigali.zoom,
        );
        map.on("click", (event) => {
          businessPinRequestId.current += 1;
          const coordinate = { lat: event.latlng.lat, lng: event.latlng.lng };
          setBusinessPin(coordinate);
          setBusinessPinAccuracy(null);
          setBusinessPinError(isRwandaCoordinate(coordinate) ? null : "outside-rwanda");
          setBusinessPinLocationStatus("idle");
        });
        leafletModule.current = leaflet;
        initializedMap = map;
        businessPickerMapInstance.current = map;
        map.whenReady(() => {
          if (active) setBusinessPickerMapReady(true);
        });
      })
      .catch((error: unknown) => {
        console.error("Listing location map could not be initialized.", error);
        if (active) setBusinessPickerMapError(true);
      });

    return () => {
      active = false;
      initializedMap?.remove();
      if (businessPickerMapInstance.current === initializedMap) {
        businessPickerMapInstance.current = null;
        businessPinMarker.current = null;
      }
    };
  }, [isListingOpen]);

  useEffect(() => {
    const map = businessPickerMapInstance.current;
    const leaflet = leafletModule.current;
    if (!isListingOpen || !businessPickerMapReady || !map || !leaflet) return;

    if (!businessPin) {
      businessPinMarker.current?.remove();
      businessPinMarker.current = null;
      return;
    }

    const position: Leaflet.LatLngExpression = [businessPin.lat, businessPin.lng];
    if (businessPinMarker.current) {
      businessPinMarker.current.setLatLng(position);
    } else {
      const markerGlyph = listingFormKind === "asset" ? "A" : "B";
      const markerTitle =
        listingFormKind === "asset" ? t.assetLocationTitle : t.businessLocationTitle;
      const icon = leaflet.divIcon({
        className: styles.osmMarkerWrapper,
        html: `<span class="${styles.osmBusinessMarker}"><span class="${styles.osmMarkerGlyph}">${markerGlyph}</span></span>`,
        iconSize: [36, 36],
        iconAnchor: [18, 34],
      });
      const marker = leaflet
        .marker(position, { icon, title: markerTitle, draggable: true })
        .addTo(map);
      marker.on("dragend", () => {
        const coordinate = marker.getLatLng();
        const selected = { lat: coordinate.lat, lng: coordinate.lng };
        businessPinRequestId.current += 1;
        setBusinessPin(selected);
        setBusinessPinAccuracy(null);
        setBusinessPinError(isRwandaCoordinate(selected) ? null : "outside-rwanda");
        setBusinessPinLocationStatus("idle");
      });
      businessPinMarker.current = marker;
    }

    if (businessPinAccuracy !== null) {
      map.setView(position, 16);
    } else {
      map.panTo(position);
    }
  }, [
    businessPin,
    businessPinAccuracy,
    businessPickerMapReady,
    isListingOpen,
    listingFormKind,
    t.assetLocationTitle,
    t.businessLocationTitle,
  ]);

  const filteredBusinesses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = businesses.filter((business) => {
      const matchesCity = selectedCity === "All Rwanda" || business.city === selectedCity;
      const matchesCategory =
        activeCategory === "All" || business.category === activeCategory;
      const matchesSaved = navigation !== "saved" || savedIds.includes(business.id);
      const matchesQuery =
        !normalizedQuery ||
        `${business.name} ${business.category} ${business.customCategory ?? ""} ${business.city} ${business.neighborhood ?? ""} ${business.description}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCity && matchesCategory && matchesSaved && matchesQuery;
    });
    if (!userLocation) return matches;
    return matches
      .map((business) => ({
        business,
        distance: distanceInKm(userLocation, {
          lat: business.latitude,
          lng: business.longitude,
        }),
      }))
      .filter(({ distance }) => distance <= nearbyRadiusKm)
      .sort((first, second) => first.distance - second.distance)
      .map(({ business }) => business);
  }, [activeCategory, businesses, navigation, query, savedIds, selectedCity, userLocation]);

  const filteredAssets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = assets.filter((asset) => {
      const matchesCity = selectedCity === "All Rwanda" || asset.city === selectedCity;
      const matchesCategory =
        activeAssetCategory === "All" || asset.category === activeAssetCategory;
      const matchesSaved =
        navigation !== "saved" || savedIds.includes(`asset:${asset.id}`);
      const matchesQuery =
        !normalizedQuery ||
        `${asset.title} ${asset.category} ${asset.customCategory ?? ""} ${asset.city} ${asset.description}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCity && matchesCategory && matchesSaved && matchesQuery;
    });
    if (!userLocation) return matches;
    return matches
      .map((asset) => ({
        asset,
        distance: distanceInKm(userLocation, {
          lat: asset.latitude,
          lng: asset.longitude,
        }),
      }))
      .filter(({ distance }) => distance <= nearbyRadiusKm)
      .sort((first, second) => first.distance - second.distance)
      .map(({ asset }) => asset);
  }, [
    activeAssetCategory,
    assets,
    navigation,
    query,
    savedIds,
    selectedCity,
    userLocation,
  ]);

  const availableCities = useMemo(
    () => [...new Set([
      ...businesses.map((business) => business.city.trim()),
      ...assets.map((asset) => asset.city.trim()),
    ].filter(Boolean))]
      .sort((first, second) => first.localeCompare(second)),
    [assets, businesses],
  );
  const directoryStats = useMemo(
    () => ({
      businesses: businesses.length,
      cities: new Set(
        businesses.map((business) => business.city.trim().toLowerCase()).filter(Boolean),
      ).size,
      categories: new Set(
        businesses.map((business) =>
          business.category === "Other"
            ? business.customCategory?.trim().toLowerCase() || "other"
            : business.category,
        ),
      ).size,
    }),
    [businesses],
  );

  const selectedBusiness =
    filteredBusinesses.find((business) => business.id === selectedId) ??
    filteredBusinesses[0] ??
    null;
  const selectedAsset =
    filteredAssets.find((asset) => asset.id === selectedAssetId) ??
    filteredAssets[0] ??
    null;
  const activeListingCount =
    discoveryMode === "businesses" ? filteredBusinesses.length : filteredAssets.length;
  const isActiveListingsLoading =
    discoveryMode === "businesses" ? isBusinessesLoading : isAssetsLoading;
  const activeListingsError =
    discoveryMode === "businesses" ? apiError : assetApiError;
  const listingLocationTitle =
    listingFormKind === "asset" ? t.assetLocationTitle : t.businessLocationTitle;
  const listingLocationHint =
    listingFormKind === "asset" ? t.assetLocationHint : t.businessLocationHint;
  const listingLocationRequired =
    listingFormKind === "asset" ? t.assetLocationRequired : t.businessLocationRequired;
  const listingLocationOutsideRwanda =
    listingFormKind === "asset"
      ? t.assetLocationOutsideRwanda
      : t.businessLocationOutsideRwanda;
  const listingLocationAccuracy =
    listingFormKind === "asset" ? t.assetLocationAccuracy : t.businessLocationAccuracy;
  const selectedBusinessAvatar = selectedBusiness
    ? getBusinessAvatar(selectedBusiness.businessAvatarId)
    : null;
  const resultsAreaName = userLocation
    ? selectedLocationLabel || t.nearby
    : cityName(selectedCity, language);
  const mapLabels: Record<string, [string, string, string, string]> = {
    Kigali: ["KACYIRU", "KIMIHURURA", "KIYOVU", "REMERA"],
    Musanze: ["KINIGI", "MUSANZE", "BURERA", "VOLCANOES"],
    Huye: ["NGOMA", "HUYE", "KIBEHO", "NYANZA"],
    "All Rwanda": ["MUSANZE", "KIGALI", "HUYE", "RWANDA"],
  };
  const selectedMapLabels = mapLabels[selectedCity] ?? mapLabels["All Rwanda"];

  useEffect(() => {
    const map = mapInstance.current;
    const leaflet = leafletModule.current;
    const markerClusterGroup = markerClusterGroupFactory.current;
    if (!mapReady || !map || !leaflet || !markerClusterGroup) return;

    markers.current.forEach((marker) => marker.remove());
    const clusterGroup = markerClusterGroup({
      animate: false,
      iconCreateFunction: (cluster) =>
        leaflet.divIcon({
          className: styles.osmMarkerWrapper,
          html: `<span class="${styles.businessClusterMarker}" title="${cluster.getChildCount()} ${discoveryMode === "businesses" ? t.localPlaces : t.assetListings}">${cluster.getChildCount()}</span>`,
          iconSize: [42, 42],
          iconAnchor: [21, 21],
        }),
      maxClusterRadius: 56,
      showCoverageOnHover: false,
      spiderLegPolylineOptions: { color: "#176c55", opacity: 0.7, weight: 2 },
    });
    const placeMarkers = discoveryMode === "businesses"
      ? filteredBusinesses.map((business) => {
          const selectedClass =
            selectedBusiness?.id === business.id ? styles.businessAvatarMarkerSelected : "";
          const avatar = getBusinessAvatar(business.businessAvatarId);
          const icon = leaflet.divIcon({
            className: styles.osmMarkerWrapper,
            html: `<span class="${styles.businessAvatarMarker} ${selectedClass}" style="background-color:${avatar.background}">${avatar.emoji}</span>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          });
          const marker = leaflet.marker([business.latitude, business.longitude], {
            icon,
            title: business.name,
            alt: `Select ${business.name} on the map`,
          });
          const popup = document.createElement("div");
          popup.className = styles.businessMapPopup;
          const popupAvatar = document.createElement("span");
          popupAvatar.className = styles.businessMapPopupAvatar;
          popupAvatar.style.backgroundColor = avatar.background;
          popupAvatar.textContent = avatar.emoji;
          const popupDetails = document.createElement("span");
          const popupName = document.createElement("strong");
          popupName.textContent = business.name;
          const popupLocation = document.createElement("span");
          const categoryLabel = business.category === "Other"
            ? business.customCategory || t.categories.Other
            : t.categories[business.category];
          popupLocation.textContent = `${categoryLabel} · ${
            business.neighborhood
              ? `${business.neighborhood}, ${business.city}`
              : business.city
          }`;
          popupDetails.append(popupName, popupLocation);
          popup.append(popupAvatar, popupDetails);
          marker.bindPopup(popup);
          marker.on("click", () => setSelectedId(business.id));
          return marker;
        })
      : filteredAssets.map((asset) => {
          const selectedClass =
            selectedAsset?.id === asset.id ? styles.assetMapMarkerSelected : "";
          const emoji = assetCategoryEmojis[asset.category];
          const icon = leaflet.divIcon({
            className: styles.osmMarkerWrapper,
            html: `<span class="${styles.assetMapMarker} ${selectedClass}">${emoji}</span>`,
            iconSize: [38, 38],
            iconAnchor: [19, 19],
          });
          const marker = leaflet.marker([asset.latitude, asset.longitude], {
            icon,
            title: asset.title,
            alt: `Select ${asset.title} on the map`,
          });
          const popup = document.createElement("div");
          popup.className = styles.businessMapPopup;
          const popupAvatar = document.createElement("span");
          popupAvatar.className = styles.businessMapPopupAvatar;
          popupAvatar.textContent = emoji;
          const popupDetails = document.createElement("span");
          const popupName = document.createElement("strong");
          popupName.textContent = asset.title;
          const popupLocation = document.createElement("span");
          popupLocation.textContent = `${
            asset.category === "Other"
              ? asset.customCategory || t.assetCategoryLabels.Other
              : t.assetCategoryLabels[asset.category]
          } · ${asset.city} · ${asset.askingPrice}`;
          popupDetails.append(popupName, popupLocation);
          popup.append(popupAvatar, popupDetails);
          marker.bindPopup(popup);
          marker.on("click", () => setSelectedAssetId(asset.id));
          return marker;
        });
    clusterGroup.addLayers(placeMarkers);
    clusterGroup.addTo(map);
    markers.current = [clusterGroup];

    if (userLocation) {
      const locationIcon = leaflet.divIcon({
        className: styles.osmMarkerWrapper,
        html: `<span class="${styles.userLocationBadge}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.2" /><path d="M5 21a7 7 0 0 1 14 0" /></svg></span>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });
      const locationMarker = leaflet.marker(
        [userLocation.lat, userLocation.lng],
        {
          icon: locationIcon,
          title: t.youAreHere,
          alt: t.youAreHere,
          zIndexOffset: 1000,
        },
      );
      locationMarker.bindTooltip(t.youAreHere, {
        permanent: true,
        direction: "top",
        offset: [0, -18],
        className: styles.userLocationTooltip,
      });
      markers.current.push(locationMarker.addTo(map));
    }
  }, [
    discoveryMode,
    filteredBusinesses,
    filteredAssets,
    mapReady,
    selectedBusiness,
    selectedAsset,
    t.assetCategoryLabels,
    t.assetListings,
    t.categories,
    t.localPlaces,
    t.youAreHere,
    userLocation,
  ]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!mapReady || !map) return;
    if (userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 12);
      return;
    }

    const presetCity = cityCenterFor(selectedCity);
    const matchingBusiness = presetCity
      ? undefined
      : businesses.find((business) => business.city === selectedCity);
    const center = presetCity?.center ??
      (matchingBusiness
        ? { lat: matchingBusiness.latitude, lng: matchingBusiness.longitude }
        : cityCenters["All Rwanda"].center);
    const zoom = presetCity?.zoom ?? (matchingBusiness ? 14 : cityCenters["All Rwanda"].zoom);
    map.setView([center.lat, center.lng], zoom);
  }, [businesses, mapReady, selectedCity, userLocation]);

  function toggleSaved(id: string) {
    setSavedIds((current) =>
      current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id],
    );
  }

  function toggleLanguage() {
    const nextLanguage = language === "en" ? "rw" : "en";
    document.documentElement.lang = nextLanguage;
    window.localStorage.setItem("ndangira-language", nextLanguage);
    window.dispatchEvent(new Event("ndangira-preferences-change"));
  }

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("ndangira-theme", nextTheme);
    window.dispatchEvent(new Event("ndangira-preferences-change"));
  }

  function localizedError(message: string) {
    if (message === "BUSINESS_IMAGE_REQUIRED") return t.businessImageRequired;
    if (message === "BUSINESS_IMAGE_TOO_LARGE") return t.businessImageTooLarge;
    if (message === "INVALID_BUSINESS_IMAGE") return t.businessImageInvalid;
    if (message === "BUSINESS_UPLOAD_TOO_LARGE") return t.businessUploadTooLarge;
    if (message === "ASSET_IMAGE_REQUIRED") return t.assetImageRequired;
    if (message === "ASSET_IMAGE_TOO_LARGE") return t.assetImageTooLarge;
    if (message === "INVALID_ASSET_IMAGE") return t.assetImageInvalid;
    if (message === "ASSET_UPLOAD_TOO_LARGE") return t.assetUploadTooLarge;
    if (message === "PUBLIC_PHONE_CONSENT_REQUIRED") return t.publicPhoneConsentRequired;
    if (message === "RDB_CERTIFICATE_TOO_LARGE") return t.rdbCertificateTooLarge;
    if (message === "INVALID_RDB_CERTIFICATE") return t.rdbCertificateInvalid;
    if (message === "INVALID_BUSINESS_FORM") return t.formValidationError;
    if (message === "BUSINESS_SCHEMA_OUT_OF_DATE") return t.businessSchemaError;
    if (message === "AUTH_REQUIRED") return t.signInToListBusiness;
    if (message === "BUSINESS_NOT_FOUND") return t.businessDeleteNotFound;
    if (message === "BUSINESS_DELETE_UNAVAILABLE") return t.businessDeleteUnavailable;
    if (message === "BUSINESS_DATABASE_UNAVAILABLE") return t.businessDeleteUnavailable;
    if (message === "INVALID_ASSET_FORM" || message === "INVALID_ASSET_DETAILS") {
      return t.formValidationError;
    }
    if (message === "ASSET_SCHEMA_OUT_OF_DATE") return t.assetSchemaError;
    if (message === "ASSET_DATABASE_NOT_CONFIGURED") return t.databaseSetupError;
    if (message === "Asset listing could not be saved. Check the MongoDB connection.") {
      return t.assetListingError;
    }
    if (message === "Asset listings could not be loaded. Check the MongoDB connection.") {
      return t.assetListingsError;
    }
    if (message === "INVALID_SIGNUP" || message === "INVALID_LOGIN_INPUT") {
      return t.authValidationError;
    }
    if (message === "EMAIL_IN_USE") return t.emailInUseError;
    if (message === "INVALID_CREDENTIALS") return t.invalidCredentialsError;
    if (message === "AUTH_UNAVAILABLE") return t.authUnavailableError;
    if (message === "ADMIN_DASHBOARD_UNAVAILABLE") return t.dashboardError;
    if (message === "ADMIN_REQUIRED") return t.dashboardError;
    if (language === "en") return message;
    if (message.includes("MONGODB_URI")) return t.databaseSetupError;
    if (message.includes("required details") || message.includes("valid location")) {
      return t.formValidationError;
    }
    if (message.includes("could not be saved")) return t.listingError;
    if (message.includes("could not be loaded")) return t.listingsError;
    return message;
  }

  function localizedNotice(message: string) {
    if (message === "success") return t.listingSuccess;
    if (message === "ASSET_LISTING_SUCCESS") return t.assetListingSuccess;
    if (message === "LOGIN_SUCCESS") return t.loginSuccess;
    if (message === "SIGNUP_SUCCESS") return t.signupSuccess;
    if (message === "LOGOUT_SUCCESS") return t.logoutSuccess;
    if (message === "BUSINESS_DELETE_SUCCESS") return t.businessDeleteSuccess;
    return localizedError(message);
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAuthSubmitting(true);
    setAuthError("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: authMode === "signup" ? formData.get("name") : undefined,
      email: formData.get("email"),
      password: formData.get("password"),
      accountType: authMode === "signup" ? authAccountType : undefined,
      businessAvatarId:
        authMode === "signup" && authAccountType === "business"
          ? authBusinessAvatarId
          : undefined,
      otherBusinessType:
        authMode === "signup" &&
        authAccountType === "business" &&
        authBusinessAvatarId === "other"
          ? formData.get("otherBusinessType")
          : undefined,
    };

    try {
      const response = await fetch(`/api/auth/${authMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        user?: AuthUser;
        error?: string;
      };
      if (!response.ok || !data.user) {
        throw new Error(data.error ?? "AUTH_UNAVAILABLE");
      }

      setAuthUser(data.user);
      setIsAuthOpen(false);
      setNotice(authMode === "signup" ? "SIGNUP_SUCCESS" : "LOGIN_SUCCESS");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "AUTH_UNAVAILABLE");
    } finally {
      setIsAuthSubmitting(false);
    }
  }

  async function logout() {
    setIsLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "AUTH_UNAVAILABLE");
      }

      setAuthUser(null);
      setAccountMenuOpen(false);
      setNotice("LOGOUT_SUCCESS");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "AUTH_UNAVAILABLE");
    } finally {
      setIsLoggingOut(false);
    }
  }

  function adjustMapZoom(amount: number) {
    const map = mapInstance.current;
    if (map) {
      map.setZoom(map.getZoom() + amount);
      return;
    }

    setPreviewZoom((zoom) => Math.min(1.4, Math.max(0.85, zoom + amount * 0.1)));
  }

  function selectLocation(suggestion: LocationSuggestion) {
    locationSearchRequestId.current += 1;
    setIsLocationSearching(false);
    setLocationQuery(suggestion.label);
    setSelectedLocationLabel(suggestion.label);
    setLocationSuggestions([]);
    setLocationSearchError(null);
    setUserLocation(suggestion.coordinate);
    setLocationStatus("granted");
    setSelectedCity("All Rwanda");
  }

  async function submitLocationSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTerm = locationQuery.trim();
    if (searchTerm.length < 3) {
      locationSearchRequestId.current += 1;
      setIsLocationSearching(false);
      setLocationSearchError("failed");
      return;
    }

    const requestId = ++locationSearchRequestId.current;
    setIsLocationSearching(true);
    setLocationSearchError(null);
    setLocationSuggestions([]);
    try {
      const response = await fetch(`/api/locations?q=${encodeURIComponent(searchTerm)}`);
      const data = (await response.json()) as {
        locations?: LocationSuggestion[];
        code?: string;
      };
      if (requestId !== locationSearchRequestId.current) return;
      if (!response.ok) {
        if (data.code === "RATE_LIMITED") {
          setLocationSearchError("rate-limited");
          return;
        }
        throw new Error(data.code ?? "SEARCH_UNAVAILABLE");
      }

      const locations = data.locations ?? [];
      setLocationSuggestions(locations);
      setLocationSearchError(locations.length === 0 ? "no-results" : null);
    } catch (error) {
      if (requestId !== locationSearchRequestId.current) return;
      console.error("Could not search Rwanda locations.", error);
      setLocationSearchError("failed");
    } finally {
      if (requestId === locationSearchRequestId.current) {
        setIsLocationSearching(false);
      }
    }
  }

  function focusBusiness(business: Business) {
    setSelectedId(business.id);
    mapInstance.current?.setView([business.latitude, business.longitude], 15);
  }

  function focusAsset(asset: AssetListing) {
    setSelectedAssetId(asset.id);
    mapInstance.current?.setView([asset.latitude, asset.longitude], 15);
  }

  function requestLocation() {
    locationSearchRequestId.current += 1;
    setIsLocationSearching(false);
    if (!navigator.geolocation) {
      setLocationStatus("unavailable");
      return;
    }

    setLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinate = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(coordinate);
        setLocationStatus("granted");
        setLocationQuery(t.useMyLocation);
        setSelectedLocationLabel(t.useMyLocation);
        setLocationSuggestions([]);
        setLocationSearchError(null);
        setSelectedCity("All Rwanda");
      },
      (error) => {
        setLocationStatus(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  }

  function toggleLocation() {
    if (!userLocation) {
      requestLocation();
      return;
    }

    locationSearchRequestId.current += 1;
    setIsLocationSearching(false);
    setUserLocation(null);
    setLocationStatus("prompt");
    setSelectedLocationLabel("");
    setLocationQuery("");
    setLocationSuggestions([]);
    setLocationSearchError(null);
    setSelectedCity("All Rwanda");
  }

  function openListingForm(kind: ListingFormKind = "business") {
    if (!authUser) {
      setAuthMode("login");
      setAuthError("AUTH_REQUIRED");
      setIsAuthOpen(true);
      return;
    }

    setListingFormKind(kind);
    setBusinessCategory("Restaurant");
    setAssetCategory("Motorcycle");
    businessPinRequestId.current += 1;
    setBusinessPin(null);
    setBusinessPinAccuracy(null);
    setBusinessPinError(null);
    setBusinessPinLocationStatus("idle");
    setBusinessPickerMapReady(false);
    setBusinessPickerMapError(false);
    setBusinessAvatarId(
      authUser?.accountType === "business" && authUser.businessAvatarId
        ? authUser.businessAvatarId
        : "ecommerce",
    );
    setIsListingOpen(true);
    requestBusinessPinLocation();
  }

  function requestBusinessPinLocation() {
    const requestId = ++businessPinRequestId.current;
    if (!navigator.geolocation) {
      setBusinessPinLocationStatus("unavailable");
      return;
    }

    setBusinessPinLocationStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== businessPinRequestId.current) return;
        const coordinate = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (!isRwandaCoordinate(coordinate)) {
          setBusinessPinError("outside-rwanda");
          setBusinessPinLocationStatus("outside-rwanda");
          return;
        }

        setBusinessPin(coordinate);
        setBusinessPinAccuracy(position.coords.accuracy);
        setBusinessPinError(null);
        setBusinessPinLocationStatus("idle");
        businessPickerMapInstance.current?.setView(
          [coordinate.lat, coordinate.lng],
          16,
        );
      },
      (error) => {
        if (requestId !== businessPinRequestId.current) return;
        setBusinessPinLocationStatus(
          error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }

  function closeListingForm() {
    businessPinRequestId.current += 1;
    setBusinessPinLocationStatus("idle");
    setIsListingOpen(false);
  }

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!businessPin) {
      setBusinessPinError("required");
      return;
    }
    if (!isRwandaCoordinate(businessPin)) {
      setBusinessPinError("outside-rwanda");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    const formData = new FormData(event.currentTarget);
    formData.set("businessAvatarId", businessAvatarId);
    formData.set("latitude", businessPin.lat.toString());
    formData.set("longitude", businessPin.lng.toString());

    try {
      const response = await fetch("/api/businesses", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { business?: Business; error?: string };
      if (!response.ok || !data.business) {
        throw new Error(data.error ?? "Your listing could not be saved.");
      }

      setBusinesses((current) => [data.business!, ...current]);
      setSelectedCity(data.business.city);
      setActiveCategory("All");
      setNavigation("explore");
      setQuery("");
      setSelectedId(data.business.id);
      closeListingForm();
      setNotice("success");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Your listing could not be saved.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteBusiness(business: Business) {
    if (!window.confirm(t.confirmDeleteBusiness.replace("{name}", business.name))) return;

    setDeletingBusinessId(business.id);
    setNotice("");
    try {
      const response = await fetch(`/api/businesses/${business.id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "BUSINESS_DELETE_UNAVAILABLE");
      }

      setBusinesses((current) => current.filter((entry) => entry.id !== business.id));
      setSelectedId((current) => (current === business.id ? "" : current));
      setNotice("BUSINESS_DELETE_SUCCESS");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "BUSINESS_DELETE_UNAVAILABLE");
    } finally {
      setDeletingBusinessId("");
    }
  }

  async function submitAssetListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!businessPin) {
      setBusinessPinError("required");
      return;
    }
    if (!isRwandaCoordinate(businessPin)) {
      setBusinessPinError("outside-rwanda");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    const formData = new FormData(event.currentTarget);
    formData.set("latitude", businessPin.lat.toString());
    formData.set("longitude", businessPin.lng.toString());

    try {
      const response = await fetch("/api/assets", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { asset?: AssetListing; error?: string };
      if (!response.ok || !data.asset) {
        throw new Error(data.error ?? "Your asset listing could not be saved.");
      }

      setAssets((current) => [data.asset!, ...current]);
      setSelectedCity(data.asset.city);
      setDiscoveryMode("assets");
      setActiveAssetCategory("All");
      setNavigation("explore");
      setQuery("");
      setSelectedAssetId(data.asset.id);
      closeListingForm();
      setNotice("ASSET_LISTING_SUCCESS");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Your asset listing could not be saved.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={`${styles.appShell} ${theme === "dark" ? styles.darkTheme : ""}`}>
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href="/" aria-label="Ndangira home">
          <BrandMark />
          <span>
            <strong>NDANGIRA</strong>
            <small>{t.brandTagline}</small>
          </span>
        </Link>

        <div className={styles.sidebarSection}>
          <p className={styles.sideLabel}>{t.discover}</p>
          <button
            className={`${styles.navItem} ${navigation === "explore" ? styles.navActive : ""}`}
            onClick={() => setNavigation("explore")}
          >
            <Icon name="location" />
            <span>{t.explorePlaces}</span>
            <span className={styles.navArrow}>⌘</span>
          </button>
          <button
            className={`${styles.navItem} ${navigation === "saved" ? styles.navActive : ""}`}
            onClick={() => setNavigation("saved")}
          >
            <Icon name="bookmark" />
            <span>{t.savedPlaces}</span>
            {savedIds.length > 0 && <span className={styles.savedCount}>{savedIds.length}</span>}
          </button>
        </div>

        <div className={styles.sidebarSection}>
          <p className={styles.sideLabel}>{t.exploreByCity}</p>
          {(["Kigali", "Musanze", "Huye", "All Rwanda"] as CityFilter[]).map((city) => (
            <button
              key={city}
              className={`${styles.cityItem} ${selectedCity === city ? styles.cityActive : ""}`}
              onClick={() => setSelectedCity(city)}
            >
              <span className={styles.cityDot} />
              <span>{cityName(city, language)}</span>
              {city === "All Rwanda" && <span className={styles.countryFlag}>RW</span>}
            </button>
          ))}
        </div>

        <div className={styles.sidebarCard}>
          <span className={styles.sidebarCardIcon}><Icon name="sparkles" size={17} /></span>
          <p>{t.addPlaceTip}</p>
          <span>{t.tipSubtitle}</span>
          <button onClick={() => openListingForm("business")}>
            {t.addAPlace} <Icon name="arrow" size={15} />
          </button>
          <div className={styles.sidebarCardDecor} aria-hidden="true">✳</div>
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.onlineDot} />
          {t.madeForRwanda}
          <span className={styles.footerRwanda}>RW</span>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>{t.discover}</span><span className={styles.breadcrumbSlash}>/</span>
            <strong>{cityName(selectedCity, language)}</strong>
          </div>
          <div className={styles.topbarActions}>
            <span className={styles.locationBadge}><Icon name="pin" size={15} /> Rwanda</span>
            <button
              className={styles.mobileSavedButton}
              onClick={() => setNavigation(navigation === "saved" ? "explore" : "saved")}
              aria-label={t.savedPlaces}
            >
              <Icon name="bookmark" size={15} />
              <span>{t.savedPlaces}{savedIds.length > 0 ? ` (${savedIds.length})` : ""}</span>
            </button>
            <button className={styles.preferenceButton} onClick={toggleLanguage} aria-label={t.languageLabel}>
              {language.toUpperCase()}
            </button>
            <button
              className={styles.preferenceButton}
              onClick={toggleTheme}
              aria-label={theme === "light" ? t.darkMode : t.lightMode}
            >
              <Icon name={theme === "light" ? "moon" : "sun"} size={16} />
            </button>
            <button className={styles.ownerButton} onClick={() => openListingForm("business")}>
              <Icon name="pushpin" size={16} /> <span className={styles.ownerButtonLabel}>{t.listYourBusiness}</span>
            </button>
            <button
              type="button"
              className={styles.ownerButton}
              onClick={() => openListingForm("asset")}
            >
              <Icon name="pushpin" size={16} />
              <span className={styles.ownerButtonLabel}>{t.postAsset}</span>
            </button>
            <button
              className={styles.avatar}
              type="button"
              aria-label={authUser ? `${t.accountLabel}: ${authUser.name}` : t.accountLabel}
              aria-haspopup={authUser ? "menu" : "dialog"}
              aria-expanded={authUser ? accountMenuOpen : isAuthOpen}
              onClick={() => {
                setAuthError("");
                if (authUser) {
                  setAccountMenuOpen((open) => !open);
                } else {
                  setAuthMode("login");
                  setIsAuthOpen(true);
                }
              }}
            >
              {authUser?.accountType === "business" ? (
                <span
                  className={styles.accountBusinessAvatar}
                  style={{
                    backgroundColor: getBusinessAvatar(authUser.businessAvatarId).background,
                  }}
                  aria-hidden="true"
                >
                  {getBusinessAvatar(authUser.businessAvatarId).emoji}
                </span>
              ) : (
                <Icon name="user" size={18} />
              )}
            </button>
            {accountMenuOpen && authUser && (
              <div className={styles.accountMenu} role="menu">
                <div className={styles.accountSummary}>
                  <strong>{authUser.name}</strong>
                  <span>{authUser.email}</span>
                  {authUser.otherBusinessType && <span>{authUser.otherBusinessType}</span>}
                </div>
                {authUser.role === "admin" && (
                  <Link
                    href="/admin"
                    role="menuitem"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <Icon name="layers" size={16} />
                    {t.adminDashboard}
                  </Link>
                )}
                <button role="menuitem" type="button" onClick={logout} disabled={isLoggingOut}>
                  <Icon name="logout" size={16} />
                  {isLoggingOut ? t.loggingOut : t.logout}
                </button>
              </div>
            )}
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div className={styles.heroContent}>
              <span className={styles.heroEyebrow}><span /> {t.guideEyebrow}</span>
              <h1>{t.heroTitle}<br />{language === "en" ? <>in <span>Rwanda.</span></> : <span>mu Rwanda.</span>}</h1>
              <p>{t.heroSubtitle}</p>
              <button
                className={styles.heroLink}
                onClick={() => {
                  setNavigation("explore");
                  setSelectedCity("All Rwanda");
                }}
              >
                {t.exploreRwanda} <Icon name="arrow" size={17} />
              </button>
            </div>
            <div className={styles.heroArt} aria-hidden="true">
              <svg
                className={styles.heroMapGraphic}
                viewBox="0 0 520 280"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <linearGradient id="hero-map-base" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#dce8d7" />
                    <stop offset="1" stopColor="#a8c2a8" />
                  </linearGradient>
                  <pattern id="hero-map-grid" width="56" height="56" patternUnits="userSpaceOnUse">
                    <path d="M56 0H0V56" fill="none" stroke="#fff" strokeOpacity=".16" />
                  </pattern>
                </defs>
                <rect width="520" height="280" fill="url(#hero-map-base)" />
                <path d="M0 0h520v90c-80-32-127 45-218 13S120 47 0 105V0Z" fill="#edf1df" />
                <path d="M0 194c94-65 150-10 227-58s151-8 293-78v222H0v-86Z" fill="#bdd0b1" />
                <path d="M0 245c113-75 166-17 248-51s162-18 272-92v178H0v-35Z" fill="#809f82" />
                <rect width="520" height="280" fill="url(#hero-map-grid)" />
                <g fill="none" stroke="#f7f8ed" strokeOpacity=".42" strokeWidth="1.5">
                  <path d="M-30 50c55-33 113-29 153 4s82 27 119-5 84-37 124-9 87 28 171-12" />
                  <path d="M-28 68c58-33 111-28 151 5s81 27 119-5 84-37 124-9 87 28 171-12" />
                  <path d="M-25 87c58-33 112-28 152 5s81 27 119-5 84-37 124-9 87 28 171-12" />
                  <path d="M-20 177c62-27 112-21 146 12s81 22 119-9 84-33 124-4 86 30 170-2" />
                  <path d="M-18 195c62-27 112-21 146 12s81 22 119-9 84-33 124-4 86 30 170-2" />
                </g>
                <g fill="none" strokeLinecap="round">
                  <path
                    d="M-28 246c96-26 135-117 221-119s125 94 204 58 76-107 151-116"
                    stroke="#d6c69d"
                    strokeWidth="28"
                  />
                  <path
                    d="M-28 246c96-26 135-117 221-119s125 94 204 58 76-107 151-116"
                    stroke="#fbf4df"
                    strokeWidth="18"
                  />
                  <path d="M86-20c30 61 24 96 5 142s-10 94 18 153" stroke="#f6f5e8" strokeOpacity=".78" strokeWidth="5" />
                  <path d="M391-20c-31 50-30 96-3 134s36 78 13 150" stroke="#f6f5e8" strokeOpacity=".78" strokeWidth="5" />
                </g>
              </svg>
              <span className={styles.heroMapBadge}>
                <Icon name="pin" size={14} />
                {t.allRwanda}
              </span>
              <div className={styles.heroPin}><Icon name="pin" size={23} /></div>
            </div>
          </section>

          {navigation === "explore" && (
            <section
              className={styles.directoryStats}
              aria-label={t.directoryStatsHeading}
              aria-busy={isBusinessesLoading}
            >
              <div className={styles.directoryStatsIntro}>
                <span>{t.directoryStatsEyebrow}</span>
                <h2>{t.directoryStatsHeading}</h2>
                <p>{t.directoryStatsSubtitle}</p>
              </div>
              <div className={styles.directoryStatsMetric}>
                <strong>
                  {isBusinessesLoading ? "…" : apiError ? "—" : directoryStats.businesses.toLocaleString()}
                </strong>
                <span>{t.businessesPinnedStat}</span>
              </div>
              <div className={styles.directoryStatsMetric}>
                <strong>
                  {isBusinessesLoading ? "…" : apiError ? "—" : directoryStats.cities.toLocaleString()}
                </strong>
                <span>{t.citiesRepresentedStat}</span>
              </div>
              <div className={styles.directoryStatsMetric}>
                <strong>
                  {isBusinessesLoading ? "…" : apiError ? "—" : directoryStats.categories.toLocaleString()}
                </strong>
                <span>{t.categoriesRepresentedStat}</span>
              </div>
            </section>
          )}

          <div className={styles.exploreHeading}>
            <div>
              <p className={styles.sectionEyebrow}>{navigation === "saved" ? t.shortlist : t.aLittleCloser}</p>
              <h2>{navigation === "saved" ? t.savedHeading : t.exploreHeading}</h2>
            </div>
            <button
              className={styles.textButton}
              onClick={() => openListingForm(discoveryMode === "assets" ? "asset" : "business")}
            >
              {discoveryMode === "assets" ? t.assetOwnerQuestion : t.ownerQuestion}
              <span>
                {discoveryMode === "assets" ? t.postAsset : t.addItHere}
                <Icon name="arrow" size={14} />
              </span>
            </button>
          </div>

          <div className={styles.locationFinder}>
            <form className={styles.locationSearchForm} onSubmit={submitLocationSearch}>
              <label className={styles.locationSearchBox}>
                <Icon name="location" size={18} />
                <input
                  type="search"
                  role="combobox"
                  aria-label={t.locationSearchLabel}
                  aria-autocomplete="list"
                  aria-expanded={locationSuggestions.length > 0}
                  aria-controls="location-suggestions"
                  placeholder={t.locationSearchPlaceholder}
                  value={locationQuery}
                  onChange={(event) => {
                    locationSearchRequestId.current += 1;
                    setLocationQuery(event.target.value);
                    setLocationSuggestions([]);
                    setLocationSearchError(null);
                    setIsLocationSearching(false);
                  }}
                />
                {isLocationSearching && (
                  <span className={styles.locationSearchLoading}>{t.locationSearchLoading}</span>
                )}
              </label>
              <button
                className={styles.locationSearchSubmit}
                type="submit"
                disabled={isLocationSearching}
              >
                <Icon name="search" size={15} />
                {t.searchLocation}
              </button>
              {locationSuggestions.length > 0 && (
                <div className={styles.locationSuggestions} id="location-suggestions" role="listbox">
                  {locationSuggestions.map((suggestion) => (
                    <button
                      key={`${suggestion.coordinate.lat},${suggestion.coordinate.lng}`}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => selectLocation(suggestion)}
                    >
                      <Icon name="pin" size={16} />
                      <span>{suggestion.label}</span>
                    </button>
                  ))}
                </div>
              )}
              {locationSearchError && (
                <p className={styles.locationSearchMessage} role="status">
                  {locationSearchError === "no-results"
                    ? t.locationSearchNoResults
                    : locationSearchError === "rate-limited"
                      ? t.locationSearchRateLimited
                      : t.locationSearchFailed}
                </p>
              )}
            </form>
            <button
              className={`${styles.useLocationButton} ${userLocation ? styles.useLocationActive : ""}`}
              type="button"
              aria-pressed={Boolean(userLocation)}
              onClick={toggleLocation}
              disabled={locationStatus === "requesting"}
            >
              <Icon name="locate" size={17} />
              {locationStatus === "requesting"
                ? t.locatingYou
                : userLocation
                  ? t.stopUsingLocation
                  : t.useMyLocation}
            </button>
            {userLocation && (
              <span className={styles.nearbyRadiusBadge}>{t.nearbyRadiusLabel}</span>
            )}
          </div>
          {(locationStatus === "denied" ||
            locationStatus === "unavailable" ||
            locationStatus === "granted") && (
            <p className={styles.locationStatusMessage} role="status">
              {locationStatus === "denied"
                ? t.locationDenied
                : locationStatus === "unavailable"
                  ? t.locationUnavailable
                  : t.locationDetected}
            </p>
          )}

          <div className={styles.searchRow}>
            <label className={styles.searchBox}>
              <Icon name="search" size={19} />
              <input
                type="search"
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label={t.searchPlaceholder}
              />
              <kbd>⌘ K</kbd>
            </label>
            <label className={styles.currentCity}>
              <Icon name="pin" size={16} />
              <select
                aria-label={t.chooseCity}
                value={selectedCity}
                onChange={(event) => setSelectedCity(event.target.value)}
              >
                {availableCities.map((city) => <option key={city}>{city}</option>)}
                <option value="All Rwanda">{t.allRwanda}</option>
              </select>
              <span className={styles.cityCountry}>Rwanda</span>
            </label>
          </div>

          <div className={styles.discoveryModeRow} role="group" aria-label={t.discoveryModeLabel}>
            <button
              type="button"
              className={`${styles.discoveryModeButton} ${discoveryMode === "businesses" ? styles.discoveryModeActive : ""}`}
              onClick={() => {
                setDiscoveryMode("businesses");
                setNavigation("explore");
              }}
              aria-pressed={discoveryMode === "businesses"}
            >
              <Icon name="bag" size={17} />
              <span>{t.businessesMode}</span>
            </button>
            <button
              type="button"
              className={`${styles.discoveryModeButton} ${discoveryMode === "assets" ? styles.discoveryModeActive : ""}`}
              onClick={() => {
                setDiscoveryMode("assets");
                setNavigation("explore");
              }}
              aria-pressed={discoveryMode === "assets"}
            >
              <Icon name="tag" size={17} />
              <span>{t.forSaleMode}</span>
            </button>
          </div>

          {discoveryMode === "businesses" ? (
            <div className={styles.categoryRow} aria-label={t.category}>
              {(["All", ...businessCategories] as (BusinessCategory | "All")[]).map((category) => {
                const icon =
                  category === "Restaurant" ? "food" :
                  category === "Cafe" ? "coffee" :
                  category === "Stay" ? "bed" :
                  category === "Wellness" ? "sparkles" :
                  category === "Essentials" ? "bag" : "location";
                return (
                  <button
                    key={category}
                    className={`${styles.categoryChip} ${activeCategory === category ? styles.categoryActive : ""}`}
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={activeCategory === category}
                  >
                    <Icon name={icon} size={16} />
                    {t.categories[category]}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={styles.categoryRow} aria-label={t.category}>
              {(["All", ...assetCategories] as (AssetCategory | "All")[]).map((category) => (
                <button
                  key={category}
                  className={`${styles.categoryChip} ${activeAssetCategory === category ? styles.categoryActive : ""}`}
                  onClick={() => setActiveAssetCategory(category)}
                  aria-pressed={activeAssetCategory === category}
                >
                  {category === "All"
                    ? <Icon name="location" size={16} />
                    : <span className={styles.assetCategoryEmoji}>{assetCategoryEmojis[category]}</span>}
                  {category === "All" ? t.allAssets : t.assetCategoryLabels[category]}
                </button>
              ))}
            </div>
          )}

          {activeListingsError && (
            <p className={styles.errorNotice}>{localizedError(activeListingsError)}</p>
          )}
          {notice && <p className={styles.statusNotice} role="status">{localizedNotice(notice)}</p>}

          <section className={styles.discoveryGrid} aria-label={t.discoveryModeLabel}>
            <div className={styles.resultsPanel}>
              <div className={styles.resultsHeader}>
                <div>
                  <span>
                    {activeListingCount.toString().padStart(2, "0")}{" "}
                    {discoveryMode === "businesses" ? t.allPlacesCount : t.assetCount}
                  </span>
                  <h3>{t.around} {resultsAreaName}</h3>
                </div>
                <button
                  className={styles.sortButton}
                  onClick={() => {
                    if (discoveryMode === "businesses") setActiveCategory("All");
                    else setActiveAssetCategory("All");
                  }}
                >
                  {t.nearby} <span>⌄</span>
                </button>
              </div>
              <div className={styles.businessList} aria-busy={isActiveListingsLoading}>
                {isActiveListingsLoading ? (
                  <div
                    className={styles.businessSkeletonList}
                    role="status"
                    aria-label={discoveryMode === "businesses" ? t.loadingBusinesses : t.loadingAssets}
                  >
                    {Array.from({ length: 3 }, (_, index) => (
                      <div className={styles.businessSkeletonCard} key={index} aria-hidden="true">
                        <div className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonImage}`} />
                        <div className={styles.businessSkeletonDetails}>
                          <div className={styles.businessSkeletonTitle}>
                            <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonName}`} />
                            <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonRating}`} />
                          </div>
                          <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonLocation}`} />
                          <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonDescription}`} />
                          <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonMeta}`} />
                          <span className={`${styles.businessSkeletonBlock} ${styles.businessSkeletonActions}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activeListingCount === 0 ? (
                  <div className={styles.emptyState}>
                    <span><Icon name={navigation === "saved" ? "bookmark" : "search"} size={22} /></span>
                    <h3>
                      {navigation === "saved"
                        ? t.nothingSaved
                        : discoveryMode === "assets"
                          ? t.noAssets
                          : t.noPlaces}
                    </h3>
                    <p>{navigation === "saved" ? t.tapToSave : t.tryAnotherSearch}</p>
                    {navigation === "saved" && <button onClick={() => setNavigation("explore")}>{t.explore} <Icon name="arrow" size={15} /></button>}
                    {discoveryMode === "assets" && navigation !== "saved" && (
                      <button onClick={() => openListingForm("asset")}>
                        {t.postFirstAsset} <Icon name="arrow" size={15} />
                      </button>
                    )}
                  </div>
                ) : discoveryMode === "businesses" ? (
                  filteredBusinesses.map((business, index) => (
                    <article
                      key={business.id}
                      className={`${styles.businessCard} ${selectedBusiness?.id === business.id ? styles.businessSelected : ""}`}
                      onClick={() => {
                        focusBusiness(business);
                      }}
                    >
                      <button
                        className={`${styles.businessImage} ${styles[`photo${index % 5}`]}`}
                        style={{ backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(19,31,26,.34)), url("${business.image}")` }}
                        aria-label={`${t.viewPlace}: ${business.name}`}
                        onClick={() => setSelectedId(business.id)}
                      >
                        <span className={styles.imageCategory}>
                          {business.category === "Other"
                            ? business.customCategory || t.categories.Other
                            : t.categories[business.category]}
                        </span>
                      </button>
                      <button
                        className={`${styles.saveButton} ${savedIds.includes(business.id) ? styles.saved : ""}`}
                        aria-label={`${savedIds.includes(business.id) ? t.removeSaved : t.savePlace}: ${business.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleSaved(business.id);
                        }}
                      >
                        <Icon name="bookmark" size={17} />
                      </button>
                      <div className={styles.businessInfo}>
                        <div className={styles.businessTitleRow}>
                          <span
                            className={styles.businessAvatarChip}
                            style={{
                              backgroundColor: getBusinessAvatar(business.businessAvatarId).background,
                            }}
                            title={t.businessAvatarLabels[
                              getBusinessAvatar(business.businessAvatarId).id
                            ]}
                            aria-hidden="true"
                          >
                            {getBusinessAvatar(business.businessAvatarId).emoji}
                          </span>
                          <h4>{business.name}</h4>
                          <span className={styles.rating}><Icon name="star" size={13} /> {business.rating.toFixed(1)}</span>
                        </div>
                        <p className={styles.businessLocation}>
                          {business.neighborhood && <>{business.neighborhood}<span>·</span></>}
                          {business.city}
                          {userLocation && (
                            <>
                              <span>·</span>
                              {t.distanceAway.replace(
                                "{distance}",
                                distanceInKm(userLocation, {
                                  lat: business.latitude,
                                  lng: business.longitude,
                                }).toFixed(1),
                              )}
                            </>
                          )}
                        </p>
                        <p className={styles.businessDescription}>{business.description}</p>
                        <div className={styles.businessMeta}>
                          <span><Icon name="clock" size={13} />{business.hours}</span>
                          <span className={styles.priceLabel}>{business.price}</span>
                        </div>
                        <div className={styles.cardActions}>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              focusBusiness(business);
                            }}
                          >
                            <Icon name="pin" size={14} /> {t.showOnMap}
                          </button>
                          <a href={`tel:${business.phone.replace(/\s/g, "")}`} onClick={(event) => event.stopPropagation()}>
                            <Icon name="phone" size={13} /> {t.call}
                          </a>
                          {(business.isOwner || authUser?.role === "admin") && (
                            <button
                              type="button"
                              className={styles.deleteBusinessButton}
                              disabled={deletingBusinessId === business.id}
                              aria-label={`${t.deleteBusiness}: ${business.name}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                void deleteBusiness(business);
                              }}
                            >
                              <Icon name="trash" size={13} />
                              {deletingBusinessId === business.id
                                ? t.deletingBusiness
                                : t.deleteBusiness}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  filteredAssets.map((asset, index) => {
                    const savedAssetId = `asset:${asset.id}`;
                    return (
                      <article
                        key={asset.id}
                        className={`${styles.businessCard} ${selectedAsset?.id === asset.id ? styles.businessSelected : ""}`}
                        onClick={() => focusAsset(asset)}
                      >
                        <button
                          className={`${styles.businessImage} ${styles[`photo${index % 5}`]}`}
                          style={{ backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(19,31,26,.34)), url("${asset.image}")` }}
                          aria-label={`${t.viewPlace}: ${asset.title}`}
                          onClick={() => focusAsset(asset)}
                        >
                          <span className={styles.imageCategory}>{t.forSaleMode}</span>
                        </button>
                        <button
                          className={`${styles.saveButton} ${savedIds.includes(savedAssetId) ? styles.saved : ""}`}
                          aria-label={`${savedIds.includes(savedAssetId) ? t.removeSaved : t.savePlace}: ${asset.title}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleSaved(savedAssetId);
                          }}
                        >
                          <Icon name="bookmark" size={17} />
                        </button>
                        <div className={styles.businessInfo}>
                          <div className={styles.businessTitleRow}>
                            <span className={styles.businessAvatarChip} aria-hidden="true">
                              {assetCategoryEmojis[asset.category]}
                            </span>
                            <h4>{asset.title}</h4>
                            <span className={styles.assetPriceBadge}>{asset.askingPrice}</span>
                          </div>
                          <p className={styles.businessLocation}>
                            {asset.category === "Other"
                              ? asset.customCategory || t.assetCategoryLabels.Other
                              : t.assetCategoryLabels[asset.category]}
                            <span>·</span>
                            {asset.city}
                            {userLocation && (
                              <>
                                <span>·</span>
                                {t.distanceAway.replace(
                                  "{distance}",
                                  distanceInKm(userLocation, {
                                    lat: asset.latitude,
                                    lng: asset.longitude,
                                  }).toFixed(1),
                                )}
                              </>
                            )}
                          </p>
                          <p className={styles.businessDescription}>{asset.description}</p>
                          <div className={styles.cardActions}>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                focusAsset(asset);
                              }}
                            >
                              <Icon name="pin" size={14} /> {t.showOnMap}
                            </button>
                            <a
                              href={`tel:${asset.phone.replace(/\s/g, "")}`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              <Icon name="phone" size={13} /> {t.contactSeller}
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            <div className={styles.mapPanel}>
              <div className={styles.mapTopline}>
                <div className={styles.mapHeading}>
                  <span className={styles.mapLiveDot} />
                  <strong>{mapReady ? t.exploreMap : t.mapPlaces}</strong>
                  <span>
                    {activeListingCount}{" "}
                    {discoveryMode === "businesses" ? t.pins : t.assetListings}
                  </span>
                </div>
                <div className={styles.mapHeaderActions}>
                  <label className={styles.mapStyleSelect}>
                    <Icon name="layers" size={14} />
                    <select
                      aria-label={t.mapStyleLabel}
                      value={mapBaseMap}
                      disabled={!mapReady || mapError}
                      onChange={(event) => {
                        if (event.target.value === "streets" || event.target.value === "terrain") {
                          setMapBaseMap(event.target.value);
                        }
                      }}
                    >
                      <option value="streets">{t.streetLayer}</option>
                      <option value="terrain">{t.greenMapLayer}</option>
                    </select>
                  </label>
                  <button className={styles.mapLayerButton} onClick={() => setSelectedCity("All Rwanda")}>
                    <Icon name="location" size={15} /> {cityName(selectedCity, language)}
                  </button>
                </div>
              </div>
              {!mapError ? (
                <div
                  ref={mapElement}
                  className={styles.leafletMap}
                  aria-label={discoveryMode === "assets" ? t.forSaleMode : t.mapPlaces}
                />
              ) : (
                <div
                  className={styles.mapPreview}
                  aria-label={discoveryMode === "assets" ? t.forSaleMode : t.mapPreview}
                >
                  <div className={styles.mapContent} style={{ transform: `scale(${previewZoom})` }}>
                    <div className={styles.mapRoads} aria-hidden="true">
                      <span className={styles.roadOne} /><span className={styles.roadTwo} />
                      <span className={styles.roadThree} /><span className={styles.roadFour} />
                      <span className={styles.roadFive} /><span className={styles.roadSix} />
                      <span className={styles.mapParkOne} /><span className={styles.mapParkTwo} />
                      <span className={styles.mapWater} />
                    </div>
                    {!userLocation && (
                      <>
                        <div className={styles.mapLabel} style={{ top: "19%", left: "18%" }}>{selectedMapLabels[0]}</div>
                        <div className={styles.mapLabel} style={{ top: "40%", left: "66%" }}>{selectedMapLabels[1]}</div>
                        <div className={styles.mapLabel} style={{ top: "69%", left: "20%" }}>{selectedMapLabels[2]}</div>
                        <div className={styles.mapLabel} style={{ top: "78%", left: "67%" }}>{selectedMapLabels[3]}</div>
                      </>
                    )}
                    {discoveryMode === "businesses"
                      ? filteredBusinesses.map((business) => (
                          <button
                            key={business.id}
                            className={`${styles.mapPin} ${selectedBusiness?.id === business.id ? styles.mapPinSelected : ""}`}
                            style={pinPosition(business, selectedCity, userLocation ?? undefined)}
                            title={business.name}
                            aria-label={`Select ${business.name} on the map`}
                            onClick={() => setSelectedId(business.id)}
                          >
                            <Icon
                              name={
                                business.category === "Cafe" ? "coffee" :
                                business.category === "Stay" ? "bed" :
                                business.category === "Wellness" ? "sparkles" :
                                business.category === "Essentials" ? "bag" :
                                business.category === "Other" ? "location" : "food"
                              }
                              size={16}
                            />
                          </button>
                        ))
                      : filteredAssets.map((asset) => (
                          <button
                            key={asset.id}
                            className={`${styles.mapPin} ${selectedAsset?.id === asset.id ? styles.mapPinSelected : ""}`}
                            style={pinPosition(asset, selectedCity, userLocation ?? undefined)}
                            title={`${asset.title} · ${asset.askingPrice}`}
                            aria-label={`Select ${asset.title} on the map`}
                            onClick={() => setSelectedAssetId(asset.id)}
                          >
                            {assetCategoryEmojis[asset.category]}
                          </button>
                        ))}
                    {userLocation && (
                      <div
                        className={styles.userLocationFallback}
                        style={coordinatePosition(userLocation, selectedCity, userLocation)}
                        role="img"
                        aria-label={t.youAreHere}
                      >
                        <span className={styles.userLocationBadge} aria-hidden="true">
                          <Icon name="user" size={15} />
                        </span>
                        <span className={styles.userLocationLabel}>{t.youAreHere}</span>
                      </div>
                    )}
                    <div className={styles.mapCompass} aria-hidden="true">N<span>↑</span></div>
                    <div className={styles.mapAttribution}>{t.mapFailed}</div>
                  </div>
                </div>
              )}
              <div className={styles.mapControls}>
                <button
                  className={mapBaseMap === "terrain" ? styles.mapLayerControlActive : ""}
                  type="button"
                  aria-label={mapBaseMap === "terrain" ? t.streetLayer : t.greenMapLayer}
                  aria-pressed={mapBaseMap === "terrain"}
                  title={mapBaseMap === "terrain" ? t.streetLayer : t.greenMapLayer}
                  disabled={!mapReady || mapError}
                  onClick={() =>
                    setMapBaseMap(mapBaseMap === "streets" ? "terrain" : "streets")
                  }
                >
                  <Icon name="layers" size={16} />
                </button>
                <button aria-label={t.zoomIn} onClick={() => adjustMapZoom(1)}>+</button>
                <button aria-label={t.zoomOut} onClick={() => adjustMapZoom(-1)}>−</button>
                <button
                  className={`${styles.mapLocateControl} ${userLocation ? styles.mapLocationControlActive : ""}`}
                  type="button"
                  aria-label={
                    locationStatus === "requesting"
                      ? t.locatingYou
                      : userLocation
                        ? t.stopUsingLocation
                        : t.useMyLocation
                  }
                  aria-pressed={Boolean(userLocation)}
                  title={userLocation ? t.stopUsingLocation : t.useMyLocation}
                  disabled={locationStatus === "requesting"}
                  onClick={toggleLocation}
                >
                  <Icon name="locate" size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`${t.showOnMap} ${discoveryMode === "businesses" ? selectedBusiness?.name ?? "" : selectedAsset?.title ?? ""}`}
                  disabled={discoveryMode === "businesses" ? !selectedBusiness : !selectedAsset}
                  onClick={() => {
                    if (discoveryMode === "businesses" && selectedBusiness) {
                      focusBusiness(selectedBusiness);
                    } else if (discoveryMode === "assets" && selectedAsset) {
                      focusAsset(selectedAsset);
                    }
                  }}
                >
                  <Icon name="pin" size={16} />
                </button>
              </div>
              {discoveryMode === "businesses"
                ? selectedBusiness && (
                    <div className={styles.mapPlaceCard}>
                      <span
                        className={styles.mapPlaceAvatar}
                        style={{
                          backgroundColor: selectedBusinessAvatar?.background,
                        }}
                        aria-hidden="true"
                      >
                        {selectedBusinessAvatar?.emoji}
                      </span>
                      <div>
                        <strong>{selectedBusiness.name}</strong>
                        <span>
                          {selectedBusiness.category === "Other"
                            ? selectedBusiness.customCategory || t.categories.Other
                            : t.categories[selectedBusiness.category]}
                          {" · "}
                          {selectedBusiness.neighborhood
                            ? `${selectedBusiness.neighborhood}, ${selectedBusiness.city}`
                            : selectedBusiness.city}
                        </span>
                      </div>
                      <button
                        aria-label={`${t.showOnMap}: ${selectedBusiness.name}`}
                        onClick={() => focusBusiness(selectedBusiness)}
                      >
                        <Icon name="pin" size={17} />
                      </button>
                    </div>
                  )
                : selectedAsset && (
                    <div className={styles.mapPlaceCard}>
                      <span className={styles.mapPlaceAvatar} aria-hidden="true">
                        {assetCategoryEmojis[selectedAsset.category]}
                      </span>
                      <div>
                        <strong>{selectedAsset.title}</strong>
                        <span>
                          {selectedAsset.category === "Other"
                            ? selectedAsset.customCategory || t.assetCategoryLabels.Other
                            : t.assetCategoryLabels[selectedAsset.category]}
                          {" · "}
                          {selectedAsset.city} · {selectedAsset.askingPrice}
                        </span>
                      </div>
                      <button
                        aria-label={`${t.showOnMap}: ${selectedAsset.title}`}
                        onClick={() => focusAsset(selectedAsset)}
                      >
                        <Icon name="pin" size={17} />
                      </button>
                    </div>
                  )}
              <div className={styles.mapFooter}>
                <span><span className={styles.mapFooterDot} /> {userLocation ? `${t.showing} ${resultsAreaName}` : selectedCity === "All Rwanda" ? t.acrossRwanda : `${t.showing} ${cityName(selectedCity, language)}`}</span>
                <span>
                  {activeListingCount}{" "}
                  {discoveryMode === "businesses"
                    ? activeListingCount === 1 ? t.localPlace : t.localPlaces
                    : activeListingCount === 1 ? t.assetListing : t.assetListings}
                </span>
              </div>
            </div>
          </section>
          <footer className={styles.pageFooter}>
            <span><BrandMark /> {language === "en" ? "A little local knowledge goes a long way." : "Kumenya iby'iwanyu bifasha kugera kure."}</span>
            <span>{t.madeForRwanda} <span className={styles.footerRwanda}>RW</span></span>
          </footer>
        </div>
      </main>

      {isListingOpen && (
        <div className={styles.modalBackdrop} onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isSubmitting) closeListingForm();
        }}>
          <section className={styles.listingModal} role="dialog" aria-modal="true" aria-labelledby="listing-title">
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.sectionEyebrow}>{t.growCommunity}</span>
                <h2 id="listing-title">
                  {listingFormKind === "asset" ? t.assetListingTitle : t.listingTitle}
                </h2>
                <p>
                  {listingFormKind === "asset" ? t.assetListingSubtitle : t.listingSubtitle}
                </p>
              </div>
              <button className={styles.modalClose} aria-label={t.cancel} onClick={closeListingForm} disabled={isSubmitting}>
                <Icon name="close" />
              </button>
            </div>
            <form
              className={styles.listingForm}
              onSubmit={listingFormKind === "asset" ? submitAssetListing : submitListing}
            >
              {listingFormKind === "asset" ? (
                <>
                  <label>
                    {t.assetTitle}
                    <input
                      name="title"
                      required
                      maxLength={100}
                      placeholder={language === "en" ? "e.g. Yamaha motorcycle, 2022" : "Urugero: Moto ya Yamaha, 2022"}
                    />
                  </label>
                  <div className={styles.formRow}>
                    <label>
                      {t.category}
                      <select
                        name="category"
                        required
                        value={assetCategory}
                        onChange={(event) => {
                          if (isAssetCategory(event.target.value)) {
                            setAssetCategory(event.target.value);
                          }
                        }}
                      >
                        {assetCategories.map((category) => (
                          <option key={category} value={category}>
                            {t.assetCategoryLabels[category]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t.city}
                      <input
                        name="city"
                        required
                        maxLength={80}
                        placeholder={language === "en" ? "e.g. Kigali" : "Urugero: Kigali"}
                      />
                    </label>
                  </div>
                  {assetCategory === "Other" && (
                    <label>
                      {t.otherCategoryLabel}
                      <input
                        name="customCategory"
                        required
                        maxLength={60}
                        placeholder={t.otherCategoryPlaceholder}
                      />
                    </label>
                  )}
                  <label>
                    {t.assetDescription}
                    <textarea
                      name="description"
                      required
                      maxLength={500}
                      rows={3}
                      placeholder={language === "en"
                        ? "Share the condition and details buyers should know."
                        : "Sobanura uko icyo ugurisha kimeze n'ibyo abaguzi bakwiye kumenya."}
                    />
                  </label>
                  <div className={styles.formRow}>
                    <label>
                      {t.sellerPhone}
                      <input
                        name="phone"
                        type="tel"
                        required
                        maxLength={30}
                        placeholder="+250 7xx xxx xxx"
                      />
                    </label>
                    <label>
                      {t.askingPrice}
                      <input
                        name="askingPrice"
                        required
                        maxLength={50}
                        placeholder="e.g. 2,500,000"
                      />
                    </label>
                  </div>
                  <FileDropField
                    name="assetImage"
                    label={t.assetPhoto}
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    required
                    hint={t.assetPhotoHint}
                    dropPrompt={t.dropFilePrompt}
                    invalidFileMessage={t.dropFileTypeError}
                  />
                  <label className={styles.publicPhoneConsentField}>
                    <input name="displayPhonePublicly" type="checkbox" required />
                    <span>{t.publicPhoneConsent}</span>
                  </label>
                </>
              ) : (
                <>
                  <label>
                    {t.businessName}
                    <input name="name" required maxLength={100} placeholder={language === "en" ? "e.g. Umucyo Kitchen" : "Urugero: Umucyo Kitchen"} />
                  </label>
                  <div className={styles.formRow}>
                    <label>
                      {t.category}
                      <select
                        name="category"
                        required
                        value={businessCategory}
                        onChange={(event) => {
                          if (isBusinessCategory(event.target.value)) {
                            setBusinessCategory(event.target.value);
                          }
                        }}
                      >
                        {businessCategories.map((category) => <option key={category} value={category}>{t.categories[category]}</option>)}
                      </select>
                    </label>
                    <label>
                      {t.city}
                      <input
                        name="city"
                        required
                        maxLength={80}
                        placeholder={language === "en" ? "e.g. Rubavu" : "Urugero: Rubavu"}
                      />
                    </label>
                  </div>
                  {businessCategory === "Other" && (
                    <label>
                      {t.otherCategoryLabel}
                      <input
                        name="customCategory"
                        required
                        maxLength={60}
                        placeholder={t.otherCategoryPlaceholder}
                      />
                    </label>
                  )}
                  <BusinessAvatarPicker
                    selectedId={businessAvatarId}
                    onSelect={setBusinessAvatarId}
                    label={t.chooseBusinessAvatar}
                    labels={t.businessAvatarLabels}
                  />
                  <label>
                    {t.introduction}
                    <textarea name="description" required maxLength={300} rows={2} placeholder={language === "en" ? "What should people know about your place?" : "Abantu bakwiye kumenya iki kuri aha hantu?"} />
                  </label>
                  <div className={styles.formRow}>
                    <label>
                      {t.phone}
                      <input name="phone" type="tel" required maxLength={30} placeholder="+250 7xx xxx xxx" />
                    </label>
                    <label>
                      {t.typicalPrice}
                      <input name="price" required maxLength={50} placeholder={language === "en" ? "e.g. RWF 5k–10k" : "Urugero: RWF 5k–10k"} />
                    </label>
                  </div>
                  <label>
                    {t.openingHours}
                    <input name="hours" required maxLength={80} placeholder={language === "en" ? "e.g. Open until 9 PM" : "Urugero: Hafunga saa tatu z'ijoro"} />
                  </label>
                  <FileDropField
                    name="businessImage"
                    label={t.businessImage}
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    required
                    hint={t.businessImageHint}
                    dropPrompt={t.dropFilePrompt}
                    invalidFileMessage={t.dropFileTypeError}
                  />
                  <FileDropField
                    name="rdbCertificate"
                    label={t.rdbCertificate}
                    accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    hint={t.rdbCertificateHint}
                    dropPrompt={t.dropFilePrompt}
                    invalidFileMessage={t.dropFileTypeError}
                  />
                </>
              )}
              <div className={styles.businessLocationPicker}>
                <div className={styles.businessLocationHeading}>
                  <strong>{listingLocationTitle}</strong>
                  <button
                    className={styles.businessPinLocationButton}
                    type="button"
                    onClick={requestBusinessPinLocation}
                    disabled={businessPinLocationStatus === "requesting"}
                  >
                    <Icon name="location" size={14} />
                    {businessPinLocationStatus === "requesting" ? t.locatingYou : t.useMyLocation}
                  </button>
                </div>
                <p className={styles.formHint}>{listingLocationHint}</p>
                <div
                  ref={businessPickerMapElement}
                  className={styles.businessLocationMap}
                  role="region"
                  aria-label={listingLocationTitle}
                />
                {businessPickerMapError && (
                  <p className={styles.formError} role="alert">{t.mapFailed}</p>
                )}
                <div className={styles.businessLocationCoordinates}>
                  <span>{t.latitude}: {businessPin?.lat.toFixed(6) ?? "—"}</span>
                  <span>{t.longitude}: {businessPin?.lng.toFixed(6) ?? "—"}</span>
                </div>
                {businessPinAccuracy !== null && (
                  <p className={styles.formHint}>
                    {listingLocationAccuracy.replace(
                      "{meters}",
                      Math.round(businessPinAccuracy).toString(),
                    )}
                  </p>
                )}
                {businessPinError && (
                  <p className={styles.formError} role="alert">
                    {businessPinError === "required"
                      ? listingLocationRequired
                      : listingLocationOutsideRwanda}
                  </p>
                )}
                {businessPinLocationStatus === "denied" && (
                  <p className={styles.formError} role="alert">{t.locationDenied}</p>
                )}
                {businessPinLocationStatus === "unavailable" && (
                  <p className={styles.formError} role="alert">{t.locationUnavailable}</p>
                )}
                {businessPinLocationStatus === "outside-rwanda" && !businessPinError && (
                  <p className={styles.formError} role="alert">{listingLocationOutsideRwanda}</p>
                )}
              </div>
              {notice && notice !== "success" && <p className={styles.formError} role="alert">{localizedError(notice)}</p>}
              <div className={styles.formFooter}>
                <button type="button" className={styles.cancelButton} onClick={closeListingForm} disabled={isSubmitting}>{t.cancel}</button>
                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                  {isSubmitting
                    ? listingFormKind === "asset" ? t.submittingAsset : t.submitting
                    : listingFormKind === "asset" ? t.submitAssetListing : t.submitListing}
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {isAuthOpen && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isAuthSubmitting) setIsAuthOpen(false);
          }}
        >
          <section
            className={`${styles.listingModal} ${styles.authModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.sectionEyebrow}>{t.accountLabel}</span>
                <h2 id="auth-title">{authMode === "login" ? t.loginTitle : t.signupTitle}</h2>
                <p>{authMode === "login" ? t.loginSubtitle : t.signupSubtitle}</p>
              </div>
              <button
                className={styles.modalClose}
                type="button"
                aria-label={t.cancel}
                onClick={() => setIsAuthOpen(false)}
                disabled={isAuthSubmitting}
              >
                <Icon name="close" />
              </button>
            </div>
            <form className={styles.listingForm} onSubmit={submitAuth}>
              {authMode === "signup" && (
                <div className={styles.accountTypePicker}>
                  <p>{t.accountTypeLabel}</p>
                  <div>
                    <button
                      type="button"
                      aria-pressed={authAccountType === "personal"}
                      className={authAccountType === "personal" ? styles.accountTypeSelected : ""}
                      onClick={() => setAuthAccountType("personal")}
                    >
                      {t.personalAccount}
                    </button>
                    <button
                      type="button"
                      aria-pressed={authAccountType === "business"}
                      className={authAccountType === "business" ? styles.accountTypeSelected : ""}
                      onClick={() => setAuthAccountType("business")}
                    >
                      {t.businessAccount}
                    </button>
                  </div>
                </div>
              )}
              {authMode === "signup" && (
                <label>
                  {t.name}
                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>
              )}
              {authMode === "signup" && authAccountType === "business" && (
                <>
                  <BusinessAvatarPicker
                    selectedId={authBusinessAvatarId}
                    onSelect={setAuthBusinessAvatarId}
                    label={t.chooseBusinessAvatar}
                    labels={t.businessAvatarLabels}
                  />
                  {authBusinessAvatarId === "other" && (
                    <label>
                      {t.otherBusinessType}
                      <input
                        name="otherBusinessType"
                        type="text"
                        minLength={2}
                        maxLength={80}
                        autoComplete="organization-title"
                        placeholder={t.otherBusinessTypePlaceholder}
                        required
                      />
                    </label>
                  )}
                </>
              )}
              <label>
                {t.email}
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  maxLength={254}
                  required
                />
              </label>
              <label>
                {t.password}
                <input
                  name="password"
                  type="password"
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                  minLength={authMode === "signup" ? 10 : 1}
                  maxLength={128}
                  required
                />
              </label>
              {authMode === "signup" && <p className={styles.formHint}>{t.passwordRule}</p>}
              {authError && <p className={styles.formError} role="alert">{localizedError(authError)}</p>}
              <button className={styles.submitButton} type="submit" disabled={isAuthSubmitting}>
                {isAuthSubmitting
                  ? authMode === "login" ? t.signingIn : t.creatingAccount
                  : authMode === "login" ? t.loginButton : t.signupButton}
              </button>
              <div className={styles.authSwitch}>
                <span>{authMode === "login" ? t.needAccount : t.haveAccount}</span>
                <button
                  type="button"
                  onClick={() => {
                    const nextMode = authMode === "login" ? "signup" : "login";
                    setAuthMode(nextMode);
                    if (nextMode === "signup") {
                      setAuthAccountType("personal");
                      setAuthBusinessAvatarId("ecommerce");
                    }
                    setAuthError("");
                  }}
                  disabled={isAuthSubmitting}
                >
                  {authMode === "login" ? t.signupButton : t.loginButton}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

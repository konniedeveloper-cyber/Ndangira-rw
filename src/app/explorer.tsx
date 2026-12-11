"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  businessCategories,
  type Business,
  type BusinessCategory,
  type City,
} from "@/lib/businesses";
import { translations, type Language } from "@/lib/translations";
import styles from "./page.module.css";

type CityFilter = City | "All Rwanda";
type Navigation = "explore" | "saved";
type Theme = "light" | "dark";
type AuthMode = "login" | "signup";
type AuthUser = { id: string; name: string; email: string };
type Coordinate = { lat: number; lng: number };
type GoogleMap = {
  setCenter: (center: Coordinate) => void;
  setZoom: (zoom: number) => void;
  getZoom: () => number;
};
type GoogleMarker = {
  setMap: (map: GoogleMap | null) => void;
  addListener: (event: "click", handler: () => void) => { remove: () => void };
};
type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMap;
    Marker: new (options: Record<string, unknown>) => GoogleMarker;
  };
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

declare global {
  interface Window {
    google?: GoogleMapsApi;
  }
}

let googleMapsPromise: Promise<GoogleMapsApi> | null = null;

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsApi> {
  if (window.google?.maps) {
    return Promise.resolve(window.google);
  }

  if (!googleMapsPromise) {
    const loading = new Promise<GoogleMapsApi>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.google?.maps) {
          resolve(window.google);
        } else {
          reject(new Error("Google Maps loaded without its map library."));
        }
      };
      script.onerror = () => reject(new Error("Google Maps could not be loaded."));
      document.head.appendChild(script);
    });
    googleMapsPromise = loading.catch((error: unknown) => {
      googleMapsPromise = null;
      throw error;
    });
  }

  if (!googleMapsPromise) {
    return Promise.reject(new Error("Google Maps initialization failed."));
  }
  return googleMapsPromise;
}

const cityCenters: Record<CityFilter, { center: Coordinate; zoom: number }> = {
  "All Rwanda": { center: { lat: -1.94, lng: 29.87 }, zoom: 8 },
  Kigali: { center: { lat: -1.9441, lng: 30.0619 }, zoom: 13 },
  Musanze: { center: { lat: -1.4998, lng: 29.6341 }, zoom: 13 },
  Huye: { center: { lat: -2.5967, lng: 29.7394 }, zoom: 13 },
};

function Icon({
  name,
  size = 18,
}: {
  name: "search" | "pin" | "heart" | "arrow" | "plus" | "close" | "coffee" | "bed" | "food" | "sparkles" | "bag" | "clock" | "star" | "phone" | "location" | "moon" | "sun" | "user" | "logout";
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
    case "heart":
      return <svg {...common}><path d="M20.8 8.8c0 5.2-8.8 10-8.8 10S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.7Z" /></svg>;
    case "arrow":
      return <svg {...common}><path d="M5 12h14M13 5l7 7-7 7" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "close":
      return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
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

function pinPosition(business: Business, city: CityFilter) {
  const bounds = city === "All Rwanda"
    ? { west: 29.35, east: 30.35, south: -2.72, north: -1.35 }
    : {
        west: cityCenters[city].center.lng - 0.12,
        east: cityCenters[city].center.lng + 0.12,
        south: cityCenters[city].center.lat - 0.1,
        north: cityCenters[city].center.lat + 0.1,
      };
  const left = ((business.longitude - bounds.west) / (bounds.east - bounds.west)) * 100;
  const top = ((bounds.north - business.latitude) / (bounds.north - bounds.south)) * 100;

  return {
    left: `${Math.min(91, Math.max(8, left))}%`,
    top: `${Math.min(84, Math.max(13, top))}%`,
  };
}

function cityName(city: CityFilter, language: Language) {
  return city === "All Rwanda" ? translations[language].allRwanda : city;
}

export function Explorer({
  initialBusinesses,
  googleMapsApiKey,
}: {
  initialBusinesses: Business[];
  googleMapsApiKey: string;
}) {
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<BusinessCategory | "All">("All");
  const [selectedCity, setSelectedCity] = useState<CityFilter>("Kigali");
  const [navigation, setNavigation] = useState<Navigation>("explore");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState(initialBusinesses[0]?.id ?? "");
  const [source, setSource] = useState<"demo" | "mongodb" | null>(null);
  const [apiError, setApiError] = useState("");
  const [notice, setNotice] = useState("");
  const [isListingOpen, setIsListingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);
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
  const mapInstance = useRef<GoogleMap | null>(null);
  const markers = useRef<GoogleMarker[]>([]);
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
          source?: "demo" | "mongodb";
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? "Business listings could not be loaded.");
        }
        if (active && Array.isArray(data.businesses)) {
          setBusinesses(data.businesses);
          setSource(data.source ?? null);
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
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!googleMapsApiKey) return;

    let active = true;
    loadGoogleMaps(googleMapsApiKey)
      .then((google) => {
        if (!active || !mapElement.current) return;
        mapInstance.current = new google.maps.Map(mapElement.current, {
          center: cityCenters.Kigali.center,
          zoom: cityCenters.Kigali.zoom,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
          styles: [
            { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
            { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#f4f3ec" }] },
            { featureType: "water", elementType: "geometry", stylers: [{ color: "#cfe5e7" }] },
            { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
          ],
        });
        setMapReady(true);
      })
      .catch((error: unknown) => {
        console.error("Google Maps could not be initialized.", error);
        if (active) setMapError(true);
      });

    return () => {
      active = false;
    };
  }, [googleMapsApiKey]);

  const filteredBusinesses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return businesses.filter((business) => {
      const matchesCity = selectedCity === "All Rwanda" || business.city === selectedCity;
      const matchesCategory =
        activeCategory === "All" || business.category === activeCategory;
      const matchesSaved = navigation !== "saved" || savedIds.includes(business.id);
      const matchesQuery =
        !normalizedQuery ||
        `${business.name} ${business.category} ${business.city} ${business.neighborhood} ${business.description}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCity && matchesCategory && matchesSaved && matchesQuery;
    });
  }, [activeCategory, businesses, navigation, query, savedIds, selectedCity]);

  const selectedBusiness =
    filteredBusinesses.find((business) => business.id === selectedId) ??
    filteredBusinesses[0] ??
    null;
  const mapLabels: Record<CityFilter, [string, string, string, string]> = {
    Kigali: ["KACYIRU", "KIMIHURURA", "KIYOVU", "REMERA"],
    Musanze: ["KINIGI", "MUSANZE", "BURERA", "VOLCANOES"],
    Huye: ["NGOMA", "HUYE", "KIBEHO", "NYANZA"],
    "All Rwanda": ["MUSANZE", "KIGALI", "HUYE", "RWANDA"],
  };

  useEffect(() => {
    if (!mapReady || !mapInstance.current || !window.google?.maps) return;

    markers.current.forEach((marker) => marker.setMap(null));
    markers.current = filteredBusinesses.map((business) => {
      const marker = new window.google!.maps.Marker({
        map: mapInstance.current,
        position: { lat: business.latitude, lng: business.longitude },
        title: business.name,
        icon: {
          path: "M12 2C7.6 2 4 5.6 4 10c0 5.5 8 12 8 12s8-6.5 8-12c0-4.4-3.6-8-8-8Zm0 11.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Z",
          fillColor: "#176c55",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 1.5,
          scale: 1.5,
          anchor: { x: 12, y: 22 },
        },
      });
      marker.addListener("click", () => setSelectedId(business.id));
      return marker;
    });

    if (selectedBusiness) {
      mapInstance.current.setCenter({
        lat: selectedBusiness.latitude,
        lng: selectedBusiness.longitude,
      });
    }
  }, [filteredBusinesses, mapReady, selectedBusiness]);

  useEffect(() => {
    if (!mapReady || !mapInstance.current) return;
    const { center, zoom } = cityCenters[selectedCity];
    mapInstance.current.setCenter(center);
    mapInstance.current.setZoom(zoom);
  }, [mapReady, selectedCity]);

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
    if (message === "INVALID_SIGNUP" || message === "INVALID_LOGIN_INPUT") {
      return t.authValidationError;
    }
    if (message === "EMAIL_IN_USE") return t.emailInUseError;
    if (message === "INVALID_CREDENTIALS") return t.invalidCredentialsError;
    if (message === "AUTH_UNAVAILABLE") return t.authUnavailableError;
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
    if (message === "LOGIN_SUCCESS") return t.loginSuccess;
    if (message === "SIGNUP_SUCCESS") return t.signupSuccess;
    if (message === "LOGOUT_SUCCESS") return t.logoutSuccess;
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
    if (mapInstance.current) {
      mapInstance.current.setZoom(mapInstance.current.getZoom() + amount);
      return;
    }

    setPreviewZoom((zoom) => Math.min(1.4, Math.max(0.85, zoom + amount * 0.1)));
  }

  async function submitListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      category: formData.get("category"),
      city: formData.get("city"),
      neighborhood: formData.get("neighborhood"),
      description: formData.get("description"),
      phone: formData.get("phone"),
      hours: formData.get("hours"),
      price: formData.get("price"),
      location: {
        coordinates: [
          Number(formData.get("longitude")),
          Number(formData.get("latitude")),
        ],
      },
    };

    try {
      const response = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
      setIsListingOpen(false);
      setNotice("success");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Your listing could not be saved.",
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
            <strong>ndangira</strong>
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
            <Icon name="heart" />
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
          <button onClick={() => setIsListingOpen(true)}>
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
              <Icon name="heart" size={15} />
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
            <button className={styles.ownerButton} onClick={() => setIsListingOpen(true)}>
              <Icon name="plus" size={16} /> <span className={styles.ownerButtonLabel}>{t.listYourBusiness}</span>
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
              <Icon name="user" size={18} />
            </button>
            {accountMenuOpen && authUser && (
              <div className={styles.accountMenu} role="menu">
                <div className={styles.accountSummary}>
                  <strong>{authUser.name}</strong>
                  <span>{authUser.email}</span>
                </div>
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
              <div className={styles.heroSun} />
              <div className={styles.heroHillBack} />
              <div className={styles.heroHillFront} />
              <div className={styles.heroPath} />
              <div className={styles.heroPin}><Icon name="pin" size={23} /></div>
              <span className={styles.heroArtLabel}>Murakaza neza</span>
            </div>
            <div className={styles.heroIndex}><span>01</span> / 03</div>
          </section>

          <div className={styles.exploreHeading}>
            <div>
              <p className={styles.sectionEyebrow}>{navigation === "saved" ? t.shortlist : t.aLittleCloser}</p>
              <h2>{navigation === "saved" ? t.savedHeading : t.exploreHeading}</h2>
            </div>
            <button className={styles.textButton} onClick={() => setIsListingOpen(true)}>
              {t.ownerQuestion} <span>{t.addItHere} <Icon name="arrow" size={14} /></span>
            </button>
          </div>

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
                onChange={(event) => setSelectedCity(event.target.value as CityFilter)}
              >
                <option>Kigali</option><option>Musanze</option><option>Huye</option><option value="All Rwanda">{t.allRwanda}</option>
              </select>
              <span className={styles.cityCountry}>Rwanda</span>
            </label>
          </div>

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

          {source === "demo" && (
            <p className={styles.demoNotice}>
              {t.sampleNotice}
            </p>
          )}
          {apiError && <p className={styles.errorNotice}>{localizedError(apiError)} {t.previewFallback}</p>}
          {notice && <p className={styles.statusNotice} role="status">{localizedNotice(notice)}</p>}

          <section className={styles.discoveryGrid} aria-label={t.mapPlaces}>
            <div className={styles.resultsPanel}>
              <div className={styles.resultsHeader}>
                <div>
                  <span>{filteredBusinesses.length.toString().padStart(2, "0")} {t.allPlacesCount}</span>
                  <h3>{t.around} {cityName(selectedCity, language)}</h3>
                </div>
                <button className={styles.sortButton} onClick={() => setActiveCategory("All")}>
                  {t.nearby} <span>⌄</span>
                </button>
              </div>
              <div className={styles.businessList}>
                {filteredBusinesses.length === 0 ? (
                  <div className={styles.emptyState}>
                    <span><Icon name={navigation === "saved" ? "heart" : "search"} size={22} /></span>
                    <h3>{navigation === "saved" ? t.nothingSaved : t.noPlaces}</h3>
                    <p>{navigation === "saved" ? t.tapToSave : t.tryAnotherSearch}</p>
                    {navigation === "saved" && <button onClick={() => setNavigation("explore")}>{t.explore} <Icon name="arrow" size={15} /></button>}
                  </div>
                ) : (
                  filteredBusinesses.map((business, index) => (
                    <article
                      key={business.id}
                      className={`${styles.businessCard} ${selectedBusiness?.id === business.id ? styles.businessSelected : ""}`}
                      onClick={() => setSelectedId(business.id)}
                    >
                      <button
                        className={`${styles.businessImage} ${styles[`photo${index % 5}`]}`}
                        style={{ backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(19,31,26,.34)), url("${business.image}")` }}
                        aria-label={`${t.viewPlace}: ${business.name}`}
                        onClick={() => setSelectedId(business.id)}
                      >
                        <span className={styles.imageCategory}>{t.categories[business.category]}</span>
                      </button>
                      <button
                        className={`${styles.saveButton} ${savedIds.includes(business.id) ? styles.saved : ""}`}
                        aria-label={`${savedIds.includes(business.id) ? t.removeSaved : t.savePlace}: ${business.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleSaved(business.id);
                        }}
                      >
                        <Icon name="heart" size={17} />
                      </button>
                      <div className={styles.businessInfo}>
                        <div className={styles.businessTitleRow}>
                          <h4>{business.name}</h4>
                          <span className={styles.rating}><Icon name="star" size={13} /> {business.rating.toFixed(1)}</span>
                        </div>
                        <p className={styles.businessLocation}>{business.neighborhood}<span>·</span>{business.city}</p>
                        <p className={styles.businessDescription}>{business.description}</p>
                        <div className={styles.businessMeta}>
                          <span><Icon name="clock" size={13} />{business.hours}</span>
                          <span className={styles.priceLabel}>{business.price}</span>
                        </div>
                        <div className={styles.cardActions}>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <Icon name="arrow" size={14} /> {t.directions}
                          </a>
                          <a href={`tel:${business.phone.replace(/\s/g, "")}`} onClick={(event) => event.stopPropagation()}>
                            <Icon name="phone" size={13} /> {t.call}
                          </a>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>

            <div className={styles.mapPanel}>
              <div className={styles.mapTopline}>
                <div className={styles.mapHeading}>
                  <span className={styles.mapLiveDot} />
                  <strong>{googleMapsApiKey && mapReady ? t.exploreMap : t.mapPlaces}</strong>
                  <span>{filteredBusinesses.length} {t.pins}</span>
                </div>
                <button className={styles.mapLayerButton} onClick={() => setSelectedCity("All Rwanda")}>
                  <Icon name="location" size={15} /> {cityName(selectedCity, language)}
                </button>
              </div>
              {googleMapsApiKey && !mapError ? (
                <div ref={mapElement} className={styles.googleMap} aria-label={t.mapPlaces} />
              ) : (
                <div className={styles.mapPreview} aria-label={t.mapPreview}>
                  <div className={styles.mapContent} style={{ transform: `scale(${previewZoom})` }}>
                    <div className={styles.mapRoads} aria-hidden="true">
                      <span className={styles.roadOne} /><span className={styles.roadTwo} />
                      <span className={styles.roadThree} /><span className={styles.roadFour} />
                      <span className={styles.roadFive} /><span className={styles.roadSix} />
                      <span className={styles.mapParkOne} /><span className={styles.mapParkTwo} />
                      <span className={styles.mapWater} />
                    </div>
                    <div className={styles.mapLabel} style={{ top: "19%", left: "18%" }}>{mapLabels[selectedCity][0]}</div>
                    <div className={styles.mapLabel} style={{ top: "40%", left: "66%" }}>{mapLabels[selectedCity][1]}</div>
                    <div className={styles.mapLabel} style={{ top: "69%", left: "20%" }}>{mapLabels[selectedCity][2]}</div>
                    <div className={styles.mapLabel} style={{ top: "78%", left: "67%" }}>{mapLabels[selectedCity][3]}</div>
                    {filteredBusinesses.map((business) => (
                      <button
                        key={business.id}
                        className={`${styles.mapPin} ${selectedBusiness?.id === business.id ? styles.mapPinSelected : ""}`}
                        style={pinPosition(business, selectedCity)}
                        title={business.name}
                        aria-label={`Select ${business.name} on the map`}
                        onClick={() => setSelectedId(business.id)}
                      >
                        <Icon name={business.category === "Cafe" ? "coffee" : business.category === "Stay" ? "bed" : business.category === "Wellness" ? "sparkles" : business.category === "Essentials" ? "bag" : "food"} size={16} />
                      </button>
                    ))}
                    <div className={styles.mapCompass} aria-hidden="true">N<span>↑</span></div>
                    <div className={styles.mapAttribution}>{mapError ? t.mapFailed : t.mapKeyNeeded}</div>
                  </div>
                </div>
              )}
              <div className={styles.mapControls}>
                <button aria-label={t.zoomIn} onClick={() => adjustMapZoom(1)}>+</button>
                <button aria-label={t.zoomOut} onClick={() => adjustMapZoom(-1)}>−</button>
                <button aria-label={`${t.directions} ${selectedBusiness?.name ?? ""}`} onClick={() => {
                  if (selectedBusiness) {
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${selectedBusiness.latitude},${selectedBusiness.longitude}`,
                      "_blank",
                      "noopener,noreferrer",
                    );
                  }
                }}>
                  <Icon name="pin" size={16} />
                </button>
              </div>
              {selectedBusiness && (
                <div className={styles.mapPlaceCard}>
                  <span className={styles.mapPlaceIcon}><Icon name="pin" size={17} /></span>
                  <div>
                    <strong>{selectedBusiness.name}</strong>
                    <span>{selectedBusiness.neighborhood}, {selectedBusiness.city}</span>
                  </div>
                  <button
                    aria-label={`${t.directions}: ${selectedBusiness.name}`}
                    onClick={() => window.open(
                      `https://www.google.com/maps/dir/?api=1&destination=${selectedBusiness.latitude},${selectedBusiness.longitude}`,
                      "_blank",
                      "noopener,noreferrer",
                    )}
                  >
                    <Icon name="arrow" size={17} />
                  </button>
                </div>
              )}
              <div className={styles.mapFooter}>
                <span><span className={styles.mapFooterDot} /> {selectedCity === "All Rwanda" ? t.acrossRwanda : `${t.showing} ${cityName(selectedCity, language)}`}</span>
                <span>{filteredBusinesses.length} {filteredBusinesses.length === 1 ? t.localPlace : t.localPlaces}</span>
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
          if (event.target === event.currentTarget && !isSubmitting) setIsListingOpen(false);
        }}>
          <section className={styles.listingModal} role="dialog" aria-modal="true" aria-labelledby="listing-title">
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.sectionEyebrow}>{t.growCommunity}</span>
                <h2 id="listing-title">{t.listingTitle}</h2>
                <p>{t.listingSubtitle}</p>
              </div>
              <button className={styles.modalClose} aria-label={t.cancel} onClick={() => setIsListingOpen(false)} disabled={isSubmitting}>
                <Icon name="close" />
              </button>
            </div>
            <form className={styles.listingForm} onSubmit={submitListing}>
              <label>
                {t.businessName}
                <input name="name" required maxLength={100} placeholder={language === "en" ? "e.g. Umucyo Kitchen" : "Urugero: Umucyo Kitchen"} />
              </label>
              <div className={styles.formRow}>
                <label>
                  {t.category}
                  <select name="category" required defaultValue="Restaurant">
                    {businessCategories.map((category) => <option key={category} value={category}>{t.categories[category]}</option>)}
                  </select>
                </label>
                <label>
                  {t.city}
                  <select name="city" required defaultValue="Kigali">
                    <option>Kigali</option><option>Musanze</option><option>Huye</option>
                  </select>
                </label>
              </div>
              <label>
                {t.neighborhood}
                <input name="neighborhood" required maxLength={80} placeholder={language === "en" ? "e.g. Kiyovu" : "Urugero: Kiyovu"} />
              </label>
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
              <div className={styles.formRow}>
                <label>
                  {t.openingHours}
                  <input name="hours" required maxLength={80} placeholder={language === "en" ? "e.g. Open until 9 PM" : "Urugero: Hafunga saa tatu z'ijoro"} />
                </label>
                <label>
                  {t.latitude}
                  <input name="latitude" type="number" step="any" min="-2.9" max="-1" required defaultValue="-1.9441" />
                </label>
                <label>
                  {t.longitude}
                  <input name="longitude" type="number" step="any" min="28.8" max="30.9" required defaultValue="30.0619" />
                </label>
              </div>
              <p className={styles.formHint}>{t.coordinateHint}</p>
              {notice && notice !== "success" && <p className={styles.formError} role="alert">{localizedError(notice)}</p>}
              <div className={styles.formFooter}>
                <button type="button" className={styles.cancelButton} onClick={() => setIsListingOpen(false)} disabled={isSubmitting}>{t.cancel}</button>
                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                  {isSubmitting ? t.submitting : t.submitListing} <Icon name="arrow" size={16} />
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
                    setAuthMode(authMode === "login" ? "signup" : "login");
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

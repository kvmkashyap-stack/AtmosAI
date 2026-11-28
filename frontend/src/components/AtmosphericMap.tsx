"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Navigation,
  Layers,
  Sparkles,
  Wind,
  ShieldCheck,
  ThermometerSnowflake,
  ExternalLink,
  RefreshCw,
  Compass,
} from "lucide-react";
import { fetchCurrentAQI, AQIReportResponse } from "@/lib/api";
import { useTheme } from "./ThemeProvider";

interface AtmosphericMapProps {
  initialCity?: string;
  onSelectCity?: (city: string, aqi: number, lat?: number, lon?: number) => void;
  heightClass?: string;
}

// Comprehensive Global & Indian City Geocoding Dictionary (Instant 0ms resolution)
const GLOBAL_CITY_COORDINATES: Record<string, [number, number]> = {
  bangalore: [12.9716, 77.5946],
  bengaluru: [12.9716, 77.5946],
  chennai: [13.0827, 80.2707],
  madras: [13.0827, 80.2707],
  kolkata: [22.5726, 88.3639],
  calcutta: [22.5726, 88.3639],
  mumbai: [19.076, 72.8777],
  bombay: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  "new delhi": [28.6139, 77.209],
  hyderabad: [17.385, 78.4867],
  pune: [18.5204, 73.8567],
  ahmedabad: [23.0225, 72.5714],
  jaipur: [26.9124, 75.7873],
  lucknow: [26.8467, 80.9462],
  patna: [25.5941, 85.1376],
  chandigarh: [30.7333, 76.7794],
  bhopal: [23.2599, 77.4126],
  kochi: [9.9312, 76.2673],
  thiruvananthapuram: [8.5241, 76.9366],
  coimbatore: [11.0168, 76.9558],
  visakhapatnam: [17.6868, 83.2185],
  surat: [21.1702, 72.8311],
  nagpur: [21.1458, 79.0882],
  indore: [22.7196, 75.8577],
  lahore: [31.5204, 74.3587],
  karachi: [24.8607, 67.0011],
  dhaka: [23.8103, 90.4125],
  kathmandu: [27.7172, 85.324],
  beijing: [39.9042, 116.4074],
  shanghai: [31.2304, 121.4737],
  tokyo: [35.6762, 139.6503],
  london: [51.5074, -0.1278],
  paris: [48.8566, 2.3522],
  "new york": [40.7128, -74.006],
  "los angeles": [34.0522, -118.2437],
  chicago: [41.8781, -87.6298],
  sydney: [-33.8688, 151.2093],
  melbourne: [-37.8136, 144.9631],
  honolulu: [21.3069, -157.8583],
  singapore: [1.3521, 103.8198],
  bangkok: [13.7563, 100.5018],
  dubai: [25.2048, 55.2708],
  berlin: [52.52, 13.405],
};

const POPULAR_CITIES = [
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Bangalore", lat: 12.9716, lon: 77.5946 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  { name: "Honolulu", lat: 21.3069, lon: -157.8583 },
];

export default function AtmosphericMap({
  initialCity = "Delhi",
  onSelectCity,
  heightClass = "h-[620px]",
}: AtmosphericMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const aqiLayerRef = useRef<any>(null);

  const { theme } = useTheme();

  const [searchInput, setSearchInput] = useState(initialCity);
  const [activeCity, setActiveCity] = useState(initialCity);
  const [coords, setCoords] = useState<{ lat: number; lon: number }>({
    lat: 28.6139,
    lon: 77.209,
  });
  const [aqiData, setAqiData] = useState<AQIReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [showAqiHeatmap, setShowAqiHeatmap] = useState(true);

  // Helper for color coding
  const getCategoryColor = (aqi: number) => {
    if (aqi <= 50) return { hex: "#10b981", name: "Good", bg: "bg-emerald-500", text: "text-emerald-500" };
    if (aqi <= 100) return { hex: "#eab308", name: "Moderate", bg: "bg-yellow-500", text: "text-yellow-600 dark:text-yellow-400" };
    if (aqi <= 200) return { hex: "#f97316", name: "Unhealthy", bg: "bg-orange-500", text: "text-orange-500" };
    if (aqi <= 300) return { hex: "#ef4444", name: "Very Unhealthy", bg: "bg-red-500", text: "text-red-500" };
    return { hex: "#a855f7", name: "Hazardous", bg: "bg-purple-600", text: "text-purple-600 dark:text-purple-400" };
  };

  // Create custom pulsing pointer icon
  const createPointerIcon = useCallback((aqi: number, L: any) => {
    const col = getCategoryColor(aqi);
    const html = `
      <div class="relative flex items-center justify-center pointer-events-none" style="width: 44px; height: 44px;">
        <span class="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style="background-color: ${col.hex};"></span>
        <span class="absolute inline-flex h-7 w-7 rounded-full opacity-40" style="background-color: ${col.hex};"></span>
        <div class="relative flex items-center justify-center w-8 h-8 rounded-full shadow-lg border-2 border-white dark:border-slate-900 text-white font-extrabold text-[11px]" style="background-color: ${col.hex};">
          ${aqi}
        </div>
      </div>
    `;
    const leafletObj = L?.divIcon ? L : leafletRef.current || (window as any).L?.default || (window as any).L;
    return leafletObj.divIcon({
      html,
      className: "custom-map-pointer",
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -24],
    });
  }, []);

  // Dynamic Geocoding Resolver: Dictionary -> Dynamic OSM Nominatim
  const resolveCityCoordinates = async (cityName: string): Promise<[number, number] | null> => {
    const clean = cityName.trim().toLowerCase();
    
    // 1. Direct dictionary match
    if (GLOBAL_CITY_COORDINATES[clean]) {
      return GLOBAL_CITY_COORDINATES[clean];
    }
    
    // 2. Partial dictionary match (e.g. "Bangalore Urban", "Chennai Central")
    for (const [key, val] of Object.entries(GLOBAL_CITY_COORDINATES)) {
      if (clean.includes(key) || key.includes(clean)) {
        return val;
      }
    }

    // 3. Dynamic OSM Nominatim geocoding fallback for any arbitrary city worldwide
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName)}&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      if (res.ok) {
        const results = await res.json();
        if (results && results.length > 0 && results[0].lat && results[0].lon) {
          return [parseFloat(results[0].lat), parseFloat(results[0].lon)];
        }
      }
    } catch (err) {
      console.warn("Dynamic geocoding lookup failed:", err);
    }

    return null;
  };

  // Fetch telemetry and move the map pointer
  const updateLocationTelemetry = useCallback(
    async (city: string, explicitLat?: number, explicitLon?: number, zoomLevel: number = 11) => {
      setLoading(true);
      try {
        let targetLat = explicitLat;
        let targetLon = explicitLon;

        // If coordinates weren't passed directly, resolve them via geocoder
        if (targetLat === undefined || targetLon === undefined) {
          const resolved = await resolveCityCoordinates(city);
          if (resolved) {
            targetLat = resolved[0];
            targetLon = resolved[1];
          }
        }

        // Fetch live ground telemetry
        const data = await fetchCurrentAQI(city, targetLat, targetLon);
        setAqiData(data);
        setActiveCity(data.city || city);

        // Calculate resolved coordinates
        const finalLat = Number(data.latitude ?? targetLat ?? coords.lat);
        const finalLon = Number(data.longitude ?? targetLon ?? coords.lon);
        const newCoords = { lat: finalLat, lon: finalLon };
        setCoords(newCoords);

        if (onSelectCity) {
          onSelectCity(data.city || city, data.aqi, finalLat, finalLon);
        }

        // Update map view & marker
        const L = leafletRef.current || (window as any).L?.default || (window as any).L;
        if (mapInstanceRef.current && L) {
          // Invalidate size to ensure container dimensions are accurate
          mapInstanceRef.current.invalidateSize();

          // Smoothly pan & center on the target city
          mapInstanceRef.current.setView([finalLat, finalLon], zoomLevel);

          const col = getCategoryColor(data.aqi);
          const icon = createPointerIcon(data.aqi, L);

          if (markerRef.current) {
            markerRef.current.setLatLng([finalLat, finalLon]);
            markerRef.current.setIcon(icon);
          } else {
            markerRef.current = L.marker([finalLat, finalLon], { icon }).addTo(mapInstanceRef.current);
          }

          const popupContent = `
            <div style="font-family: inherit; min-width: 200px; padding: 4px;">
              <div style="font-weight: 800; font-size: 13px; margin-bottom: 4px;">
                📍 ${data.city || city}
              </div>
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
                <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: white; background: ${col.hex};">
                  AQI ${data.aqi} • ${col.name}
                </span>
              </div>
              <div style="font-size: 11px; line-height: 1.4; opacity: 0.95;">
                <strong>Coordinates:</strong> ${finalLat.toFixed(4)}°, ${finalLon.toFixed(4)}°<br/>
                <strong>PM2.5:</strong> ${data.pollutants?.pm25 ?? "--"} µg/m³<br/>
                <strong>Inversion:</strong> ${data.thermal_inversion_active ? "⚠️ Trapping Active" : "✅ Dispersed"}<br/>
                <strong>Telemetry:</strong> ${data.source || "WAQI Ground Station"}
              </div>
              <a href="/agent" style="display: block; margin-top: 8px; padding: 5px 10px; background: #06b6d4; color: #020617; font-weight: 800; font-size: 11px; text-align: center; border-radius: 6px; text-decoration: none;">
                Launch Atmos Agent Defense →
              </a>
            </div>
          `;
          markerRef.current.bindPopup(popupContent).openPopup();
        }
      } catch (err) {
        console.error("Failed to load map telemetry:", err);
      } finally {
        setLoading(false);
      }
    },
    [coords.lat, coords.lon, onSelectCity, createPointerIcon]
  );

  // Initialize Leaflet Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      if (mapInstanceRef.current) return;

      const leafletModule = await import("leaflet");
      const L = leafletModule.default || leafletModule;
      leafletRef.current = L;
      (window as any).L = L;

      if (!isMounted || !mapContainerRef.current) return;

      // Determine initial coordinates based on initialCity
      let startLat = coords.lat;
      let startLon = coords.lon;
      const initialMatch = GLOBAL_CITY_COORDINATES[initialCity.trim().toLowerCase()];
      if (initialMatch) {
        startLat = initialMatch[0];
        startLon = initialMatch[1];
      }

      const map = L.map(mapContainerRef.current, {
        center: [startLat, startLon],
        zoom: 11,
        zoomControl: true,
      });

      // OpenStreetMap Public Tile Layer (Zero API Key Required)
      tileLayerRef.current = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: ["a", "b", "c"],
        maxZoom: 19,
      }).addTo(map);

      // WAQI Live Heatmap Overlay Tile Layer
      const waqiToken = process.env.NEXT_PUBLIC_WAQI_TOKEN || "cf143a6099557ec607d87a96b17f224de0576a7c";
      const aqiTileUrl = `https://tiles.aqicn.org/tiles/usepa-aqi/{z}/{x}/{y}.png?token=${waqiToken}`;
      aqiLayerRef.current = L.tileLayer(aqiTileUrl, {
        attribution: '&copy; <a href="https://waqi.info/">WAQI</a>',
        opacity: 0.65,
        maxZoom: 18,
      });

      if (showAqiHeatmap) {
        aqiLayerRef.current.addTo(map);
      }

      // Pointer marker
      markerRef.current = L.marker([startLat, startLon], {
        icon: createPointerIcon(120, L),
      }).addTo(map);

      // On map click: relocate pointer and get telemetry
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        updateLocationTelemetry(`Point (${lat.toFixed(2)}, ${lng.toFixed(2)})`, lat, lng);
      });

      mapInstanceRef.current = map;

      // Invalidate size after initial layout render
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 250);

      // Initial data fetch
      updateLocationTelemetry(initialCity, startLat, startLon);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync when initialCity prop changes
  useEffect(() => {
    if (initialCity && initialCity !== activeCity) {
      setSearchInput(initialCity);
      updateLocationTelemetry(initialCity);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCity]);

  // Recalculate size when container becomes visible
  useEffect(() => {
    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [activeCity]);

  // Toggle WAQI Heatmap Layer
  useEffect(() => {
    if (!mapInstanceRef.current || !aqiLayerRef.current) return;
    if (showAqiHeatmap) {
      if (!mapInstanceRef.current.hasLayer(aqiLayerRef.current)) {
        aqiLayerRef.current.addTo(mapInstanceRef.current);
      }
    } else {
      if (mapInstanceRef.current.hasLayer(aqiLayerRef.current)) {
        mapInstanceRef.current.removeLayer(aqiLayerRef.current);
      }
    }
  }, [showAqiHeatmap]);

  // Search Submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      updateLocationTelemetry(searchInput.trim(), undefined, undefined, 11);
    }
  };

  // Browser Geolocation Pointer
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setSearchInput(`My Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`);
        updateLocationTelemetry("My Location", lat, lon, 12);
        setGpsLoading(false);
      },
      (err) => {
        console.warn("Geolocation lookup error:", err);
        alert("Unable to retrieve your location. Please check your browser location permissions.");
        setGpsLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const currentCategory = aqiData ? getCategoryColor(aqiData.aqi) : getCategoryColor(50);

  return (
    <div className="w-full glass-panel rounded-2xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 relative flex flex-col">
      {/* Top Search & Actions Control Bar */}
      <div className="p-3.5 sm:p-4 bg-slate-50/90 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md z-10 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* City Search Form with Search Button */}
          <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 max-w-xl">
            <div className="relative flex-1">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-500" />
              <input
                id="global-city-map-search"
                type="text"
                aria-label="Search global city for real-time smog telemetry"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search any global city, e.g. Bangalore, Chennai, Kolkata, Delhi..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition shadow-inner"
              />
            </div>

            {/* Dedicated Search Button */}
            <button
              type="submit"
              disabled={loading}
              aria-label="Search city air quality"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 shadow-md shadow-cyan-500/20 active:scale-95 transition disabled:opacity-50 shrink-0 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4 text-slate-950" aria-hidden="true" />
              )}
              <span>Search City</span>
            </button>

            {/* Live GPS Pointer Button */}
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={gpsLoading}
              aria-label="Locate my position with live GPS pointer"
              title="Locate my position with live GPS pointer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-slate-200/80 dark:bg-slate-800/80 hover:bg-cyan-500/10 hover:text-cyan-500 hover:border-cyan-400/40 border border-slate-300 dark:border-slate-700 active:scale-95 transition shrink-0 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
            >
              <Navigation className={`w-3.5 h-3.5 text-cyan-500 ${gpsLoading ? "animate-spin" : ""}`} aria-hidden="true" />
              <span className="hidden sm:inline">Live Location</span>
            </button>
          </form>

          {/* Map Layer Toggles */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAqiHeatmap(!showAqiHeatmap)}
              aria-pressed={showAqiHeatmap}
              aria-label={`Toggle pollution heatmap layer. Currently ${showAqiHeatmap ? "ON" : "OFF"}`}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
                showAqiHeatmap
                  ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/40 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
              <span>Pollution Heatmap: {showAqiHeatmap ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>

        {/* Popular Quick City Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Compass className="w-3 h-3 text-cyan-500" /> Quick Jump:
          </span>
          {POPULAR_CITIES.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                setSearchInput(c.name);
                updateLocationTelemetry(c.name, c.lat, c.lon, 11);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition ${
                activeCity.toLowerCase().includes(c.name.toLowerCase())
                  ? "bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-sm"
                  : "bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-cyan-500 hover:border-cyan-400/50"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Map Viewport */}
      <div className={`w-full ${heightClass} relative z-0`}>
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Floating Live Telemetry HUD Card */}
        {aqiData && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-[400] glass-panel rounded-2xl p-4 shadow-2xl border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-xl animate-fade-in transition-all">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span className="font-semibold truncate max-w-[200px]">{aqiData.city}</span>
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
                  Coordinates: {coords.lat.toFixed(4)}°, {coords.lon.toFixed(4)}°
                </div>
              </div>

              {/* Category Pill */}
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white shadow-sm shrink-0"
                style={{ backgroundColor: currentCategory.hex }}
              >
                AQI {aqiData.aqi}
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 text-center">
              <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/60">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">PM2.5</div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {aqiData.pollutants?.pm25 ?? "--"} <span className="text-[9px] font-normal text-slate-400">µg</span>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/60">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Primary</div>
                <div className="text-sm font-extrabold text-cyan-600 dark:text-cyan-400 mt-0.5 truncate">
                  {aqiData.primary_pollutant || "PM2.5"}
                </div>
              </div>

              <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/60">
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Inversion</div>
                <div
                  className={`text-xs font-bold mt-1 ${
                    aqiData.thermal_inversion_active
                      ? "text-rose-500"
                      : "text-emerald-500"
                  }`}
                >
                  {aqiData.thermal_inversion_active ? "Trap Active" : "Normal"}
                </div>
              </div>
            </div>

            {/* Health Implication */}
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2">
              {aqiData.health_implication}
            </p>

            {/* Action Button: Explore in Atmos Agent */}
            <div className="mt-3 pt-2 flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400 truncate">
                📡 {aqiData.source || "WAQI Ground Telemetry"}
              </span>
              <Link
                href="/agent"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-sm transition"
              >
                <span>Agent Defense</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}

        {/* Click instructions banner */}
        <div className="hidden sm:flex absolute top-3 right-3 z-[400] px-3 py-1.5 rounded-xl bg-slate-900/80 text-white text-[11px] font-medium backdrop-blur-md border border-slate-700/60 shadow-lg items-center gap-1.5">
          <MapPin className="w-3 h-3 text-cyan-400" />
          <span>Click anywhere on the globe to drop pointer & inspect live air quality</span>
        </div>
      </div>
    </div>
  );
}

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

const POPULAR_CITIES = [
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "New York", lat: 40.7128, lon: -74.006 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  { name: "Honolulu", lat: 21.3069, lon: -157.8583 },
  { name: "Paris", lat: 48.8566, lon: 2.3522 },
  { name: "Beijing", lat: 39.9042, lon: 116.4074 },
];

export default function AtmosphericMap({
  initialCity = "Delhi",
  onSelectCity,
  heightClass = "h-[620px]",
}: AtmosphericMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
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
  const createPointerIcon = (aqi: number, L: any) => {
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
    return L.divIcon({
      html,
      className: "custom-map-pointer",
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -24],
    });
  };

  // Fetch telemetry and update marker
  const updateLocationTelemetry = useCallback(
    async (city: string, lat?: number, lon?: number, zoomLevel: number = 10) => {
      setLoading(true);
      try {
        const data = await fetchCurrentAQI(city, lat, lon);
        setAqiData(data);
        setActiveCity(data.city || city);

        const newLat = data.latitude ?? lat ?? coords.lat;
        const newLon = data.longitude ?? lon ?? coords.lon;
        const newCoords = { lat: newLat, lon: newLon };
        setCoords(newCoords);

        if (onSelectCity) {
          onSelectCity(data.city || city, data.aqi, newLat, newLon);
        }

        // Update map view & marker if Leaflet is ready
        if (mapInstanceRef.current) {
          const L = (window as any).L;
          if (L) {
            mapInstanceRef.current.flyTo([newLat, newLon], zoomLevel, {
              duration: 1.2,
            });

            if (markerRef.current) {
              markerRef.current.setLatLng([newLat, newLon]);
              markerRef.current.setIcon(createPointerIcon(data.aqi, L));
            } else {
              markerRef.current = L.marker([newLat, newLon], {
                icon: createPointerIcon(data.aqi, L),
              }).addTo(mapInstanceRef.current);
            }

            const col = getCategoryColor(data.aqi);
            const popupContent = `
              <div style="font-family: inherit; min-width: 200px; padding: 4px;">
                <div style="font-weight: 800; font-size: 13px; margin-bottom: 4px; color: #0f172a;">
                  📍 ${data.city || city}
                </div>
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
                  <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; color: white; background: ${col.hex};">
                    AQI ${data.aqi} • ${col.name}
                  </span>
                </div>
                <div style="font-size: 11px; color: #475569; line-height: 1.4;">
                  <strong>PM2.5:</strong> ${data.pollutants?.pm25 ?? "--"} µg/m³<br/>
                  <strong>Inversion:</strong> ${data.thermal_inversion_active ? "⚠️ Trapping Active" : "✅ Dispersed"}<br/>
                  <strong>Telemetry:</strong> ${data.source || "WAQI Ground Station"}
                </div>
                <a href="/agent" style="display: block; margin-top: 8px; padding: 4px 10px; background: #06b6d4; color: #020617; font-weight: 700; font-size: 11px; text-align: center; border-radius: 6px; text-decoration: none;">
                  Launch Atmos Agent Defense →
                </a>
              </div>
            `;
            markerRef.current.bindPopup(popupContent).openPopup();
          }
        }
      } catch (err) {
        console.error("Failed to load map telemetry:", err);
      } finally {
        setLoading(false);
      }
    },
    [coords.lat, coords.lon, onSelectCity]
  );

  // Initialize Leaflet Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      if (mapInstanceRef.current) return;

      const L = await import("leaflet");
      (window as any).L = L;

      if (!isMounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [coords.lat, coords.lon],
        zoom: 10,
        zoomControl: true,
      });

      // CartoDB Tile Layer according to Theme
      const tileUrl =
        theme === "dark"
          ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

      tileLayerRef.current = L.tileLayer(tileUrl, {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      // WAQI Live Heatmap Overlay Tile Layer
      const aqiTileUrl =
        "https://tiles.aqicn.org/tiles/usepa-aqi/{z}/{x}/{y}.png?token=cf143a6099557ec607d87a96b17f224de0576a7c";
      aqiLayerRef.current = L.tileLayer(aqiTileUrl, {
        attribution: '&copy; <a href="https://waqi.info/">WAQI</a>',
        opacity: 0.65,
        maxZoom: 18,
      });

      if (showAqiHeatmap) {
        aqiLayerRef.current.addTo(map);
      }

      // Pointer marker
      markerRef.current = L.marker([coords.lat, coords.lon], {
        icon: createPointerIcon(120, L),
      }).addTo(map);

      // On map click: relocate pointer and get telemetry
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        updateLocationTelemetry(`Point (${lat.toFixed(2)}, ${lng.toFixed(2)})`, lat, lng);
      });

      mapInstanceRef.current = map;

      // Initial data fetch
      updateLocationTelemetry(initialCity, coords.lat, coords.lon);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update theme tile layer dynamically
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileUrl =
      theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    tileLayerRef.current.setUrl(tileUrl);
  }, [theme]);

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
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search any global city, e.g. Delhi, New York, Tokyo..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition shadow-inner"
              />
            </div>

            {/* Dedicated Search Button */}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-300 hover:to-blue-300 shadow-md shadow-cyan-500/20 active:scale-95 transition disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <Search className="w-4 h-4 text-slate-950" />
              )}
              <span>Search City</span>
            </button>

            {/* Live GPS Pointer Button */}
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={gpsLoading}
              title="Locate my position with live GPS pointer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-slate-200/80 dark:bg-slate-800/80 hover:bg-cyan-500/10 hover:text-cyan-500 hover:border-cyan-400/40 border border-slate-300 dark:border-slate-700 active:scale-95 transition shrink-0"
            >
              <Navigation className={`w-3.5 h-3.5 text-cyan-500 ${gpsLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Live Location</span>
            </button>
          </form>

          {/* Map Layer Toggles */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAqiHeatmap(!showAqiHeatmap)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                showAqiHeatmap
                  ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/40 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800"
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-cyan-500" />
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

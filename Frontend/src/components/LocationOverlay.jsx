// components/LocationOverlay.jsx
import { useState, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import { fetchNearby } from "../utils/overpass";

const CATEGORY_ICONS = {
  restaurant: "🍽",
  cafe: "☕",
  hotel: "🏨",
  hostel: "🛏",
  attraction: "🏛",
  museum: "🖼",
  place: "📌",
};

const CATEGORY_COLORS = {
  restaurant: "red",
  cafe: "orange",
  hotel: "blue",
  hostel: "blue",
  attraction: "green",
  museum: "green",
  place: "grey",
};

const coloredIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

const RADIUS_OPTIONS = [500, 1000, 2000, 5000];

const FILTER_OPTIONS = ["all", "restaurant", "cafe", "hotel", "attraction", "museum"];

export default function LocationOverlay({ location, onClose }) {
  // location = { name, coordinates: { lat, lng }, description?, pinType }

  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [radius, setRadius] = useState(1000);
  const [activeFilter, setActiveFilter] = useState("all");

  const { lat, lng } = location.coordinates;

  useEffect(() => {
    loadNearby(radius);
  }, [lat, lng, radius]);

  const loadNearby = async (r) => {
    setLoading(true);
    setError(null);
    try {
      const places = await fetchNearby(lat, lng, r);
      setNearbyPlaces(places);
    } catch (err) {
      setError("Could not load nearby places. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const openDirections = (toLat, toLng, toName) => {
    // Opens Google Maps directions from the pin to the nearby place
    const url = `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${toLat},${toLng}&destination_place_name=${encodeURIComponent(toName)}`;
    window.open(url, "_blank");
  };

  const openInGoogleMaps = () => {
    // Just open the main location in Google Maps
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, "_blank");
  };

  const filtered = activeFilter === "all"
    ? nearbyPlaces
    : nearbyPlaces.filter((p) => p.category === activeFilter);

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center"
      onClick={handleBackdropClick}
    >
      <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:h-[90vh] sm:rounded-3xl">

        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-orange-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-stone-900">
              📍 {location.name}
            </h2>
            {location.description && (
              <p className="mt-1 text-sm text-stone-500">{location.description}</p>
            )}
            <p className="mt-1 text-xs text-stone-400">
              {lat.toFixed(5)}, {lng.toFixed(5)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openInGoogleMaps}
              className="rounded-2xl bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-100"
            >
              Open in Maps ↗
            </button>
            <button
              onClick={onClose}
              className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-stone-500 transition hover:bg-slate-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* BODY — split layout */}
        <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">

          {/* LEFT — Map */}
          <div className="h-64 w-full flex-shrink-0 lg:h-full lg:w-1/2">
            <MapContainer
              center={[lat, lng]}
              zoom={15}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Main location marker */}
              <Marker position={[lat, lng]}>
                <Popup><strong>{location.name}</strong></Popup>
              </Marker>

              {/* Radius circle */}
              <Circle
                center={[lat, lng]}
                radius={radius}
                pathOptions={{ color: "orange", fillOpacity: 0.05 }}
              />

              {/* Nearby place markers */}
              {filtered.map((place) => (
                <Marker
                  key={place.id}
                  position={[place.lat, place.lng]}
                  icon={coloredIcon(CATEGORY_COLORS[place.category] || "grey")}
                >
                  <Popup>
                    <strong>{CATEGORY_ICONS[place.category]} {place.name}</strong>
                    <p className="text-xs text-stone-500">{place.category}</p>
                    {place.openingHours && <p className="text-xs">🕐 {place.openingHours}</p>}
                    <button
                      onClick={() => openDirections(place.lat, place.lng, place.name)}
                      className="mt-2 block w-full rounded bg-orange-500 px-2 py-1 text-xs text-white"
                    >
                      Get Directions
                    </button>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* RIGHT — Nearby places list */}
          <div className="flex flex-1 flex-col overflow-hidden border-l border-orange-100 lg:w-1/2">

            {/* Controls */}
            <div className="space-y-3 border-b border-orange-100 px-4 py-3">

              {/* Radius selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-500">Radius:</span>
                <div className="flex gap-1">
                  {RADIUS_OPTIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setRadius(r)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        radius === r
                          ? "bg-orange-500 text-white"
                          : "bg-slate-100 text-stone-500 hover:bg-orange-50"
                      }`}
                    >
                      {r >= 1000 ? `${r / 1000}km` : `${r}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category filter */}
              <div className="flex flex-wrap gap-1">
                {FILTER_OPTIONS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                      activeFilter === f
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-stone-500 hover:bg-orange-50"
                    }`}
                  >
                    {CATEGORY_ICONS[f] || ""} {f}
                  </button>
                ))}
              </div>

              <p className="text-xs text-stone-400">
                {loading ? "Loading..." : `${filtered.length} places found`}
              </p>
            </div>

            {/* Places list */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {error && (
                <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                  <button onClick={() => loadNearby(radius)} className="ml-2 underline">
                    Retry
                  </button>
                </p>
              )}

              {!loading && !error && filtered.length === 0 && (
                <p className="py-8 text-center text-sm text-stone-400">
                  No {activeFilter === "all" ? "" : activeFilter} places found in this area.
                  Try increasing the radius.
                </p>
              )}

              {filtered.map((place) => (
                <div
                  key={place.id}
                  className="rounded-3xl border border-orange-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span>{CATEGORY_ICONS[place.category] || "📌"}</span>
                        <h4 className="font-semibold text-stone-900">{place.name}</h4>
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-orange-50 px-2 py-0.5 text-xs capitalize text-orange-600">
                        {place.category}
                      </span>
                      {place.cuisine && (
                        <span className="ml-1 text-xs text-stone-500">• {place.cuisine}</span>
                      )}
                      {place.openingHours && (
                        <p className="mt-1 text-xs text-stone-400">🕐 {place.openingHours}</p>
                      )}
                      {place.phone && (
                        <p className="mt-1 text-xs text-stone-400">📞 {place.phone}</p>
                      )}
                    </div>
                    <button
                      onClick={() => openDirections(place.lat, place.lng, place.name)}
                      className="flex-shrink-0 rounded-2xl bg-orange-50 px-3 py-2 text-xs font-medium text-orange-600 transition hover:bg-orange-100"
                    >
                      Directions ↗
                    </button>
                  </div>
                  {place.website && (
                    <a
                      href={place.website}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block text-xs text-orange-500 underline"
                    >
                      {place.website}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
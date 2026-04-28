import { useState } from "react";
import { fetchNearby } from "../utils/overpass"; // same utility from before

const CATEGORY_ICONS = {
  restaurant: "🍽",
  cafe: "☕",
  hotel: "🏨",
  hostel: "🛏",
  attraction: "🏛",
  museum: "🖼",
  place: "📌",
};

const FILTER_OPTIONS = [
  "all",
  "restaurant",
  "cafe",
  "hotel",
  "attraction",
  "museum",
];

export default function NearbyPlaceFinder({
  destination,
  onAddPlace,
  addedPlaceIds,
}) {
  // destination = { name, coordinates: { lat, lng } }

  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [radius, setRadius] = useState(1000);
  const [activeFilter, setActiveFilter] = useState("all");
  const [fetched, setFetched] = useState(false); // avoid refetch on reopen

  const handleOpen = async () => {
    setOpen(true);
    if (!fetched) await loadPlaces(radius);
  };

  const loadPlaces = async (r) => {
    setLoading(true);
    setError(null);
    try {
      const places = await fetchNearby(
        destination.coordinates.lat,
        destination.coordinates.lng,
        r,
      );
      setResults(places);
      setFetched(true);
    } catch (err) {
      setError("Failed to load nearby places.");
    } finally {
      setLoading(false);
    }
  };

  const handleRadiusChange = (r) => {
    setRadius(r);
    setFetched(false); // force refetch with new radius
    loadPlaces(r);
  };

  const handleAddPlace = (place) => {
    // Convert Overpass result → your place schema shape
    onAddPlace({
      name: place.name,
      coordinates: { lat: place.lat, lng: place.lng },
      category: normalizeCategory(place.category),
      review: "",
      rating: "",
      photos: [],
      photoFiles: [],
      // store overpass id so we can track if already added
      _overpassId: place.id,
    });
  };

  const filtered =
    activeFilter === "all"
      ? results
      : results.filter((p) => p.category === activeFilter);

  if (!open) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="mt-2 w-full rounded-2xl border border-dashed border-orange-200 bg-orange-50/50 px-4 py-2 text-sm text-orange-500 transition hover:bg-orange-50 hover:border-orange-300"
      >
        🔍 Find nearby hotels, restaurants & attractions
      </button>
    );
  }

  return (
    <div className="mt-3 overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-orange-100 px-4 py-3">
        <p className="text-sm font-semibold text-stone-700">
          Nearby: <span className="text-orange-500">{destination.name}</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-stone-400 hover:text-stone-600"
        >
          Hide ✕
        </button>
      </div>

      {/* Controls */}
      <div className="space-y-2 border-b border-orange-100 px-4 py-3">
        {/* Radius */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-500">Radius:</span>
          {[500, 1000, 2000,5000, 7000].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRadiusChange(r)}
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

        {/* Category filter */}
        <div className="flex flex-wrap gap-1">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f}
              type="button"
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

        {loading && (
          <p className="text-xs text-stone-400">Searching nearby places...</p>
        )}
        {!loading && !error && (
          <p className="text-xs text-stone-400">
            {filtered.length} places found
          </p>
        )}
        {error && (
          <p className="text-xs text-red-500">
            {error}{" "}
            <button
              type="button"
              onClick={() => loadPlaces(radius)}
              className="underline"
            >
              Retry
            </button>
          </p>
        )}
      </div>

      {/* Results list */}
      <div className="max-h-72 overflow-y-auto px-4 py-3 space-y-2">
        {filtered.length === 0 && !loading && (
          <p className="py-4 text-center text-xs text-stone-400">
            No results. Try a larger radius or different filter.
          </p>
        )}

        {filtered.map((place) => {
          const alreadyAdded = addedPlaceIds.has(place.id);
          return (
            <div
              key={place.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-orange-50 bg-slate-50 px-4 py-3"
            >
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-stone-800">
                  {CATEGORY_ICONS[place.category] || "📌"} {place.name}
                </p>
                <p className="text-xs capitalize text-stone-400">
                  {place.category}
                  {place.cuisine ? ` • ${place.cuisine}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !alreadyAdded && handleAddPlace(place)}
                disabled={alreadyAdded}
                className={`flex-shrink-0 rounded-2xl px-3 py-1.5 text-xs font-medium transition ${
                  alreadyAdded
                    ? "bg-green-50 text-green-600 cursor-default"
                    : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                }`}
              >
                {alreadyAdded ? "✓ Added" : "+ Add"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Map Overpass category strings → your schema's enum
function normalizeCategory(cat) {
  if (["restaurant", "cafe"].includes(cat)) return "restaurant";
  if (["hotel", "hostel"].includes(cat)) return "hotel";
  if (["attraction", "museum"].includes(cat)) return "attraction";
  return "other";
}

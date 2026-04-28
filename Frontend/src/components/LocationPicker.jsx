import { useEffect, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import InputField from "../ui-components/InputField";

function LocationPicker({ onLocationAdd, label = "Add Location" }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    fetchSuggestions(debouncedQuery);
  }, [debouncedQuery]);

  const fetchSuggestions = async (q) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`,
        {
          headers: {
            "Accept-Language": "en",
            "User-Agent": "VoyageVault-Academic-Project",
          },
        },
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (suggestion) => {
    const location = {
      name: suggestion.display_name.split(",").slice(0, 2).join(",").trim(),
      coordinates: {
        lat: parseFloat(suggestion.lat),
        lng: parseFloat(suggestion.lon),
      },
    };
    onLocationAdd(location);
    setQuery("");
    setSuggestions([]);
  };

  return (
    <div className="relative">
      <InputField
        label={label}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for a place..."
        className="w-full"
      />
      {loading && <p className="mt-2 text-sm text-stone-500">Searching...</p>}
      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 z-20 mt-2 max-h-64 overflow-auto rounded-3xl border border-orange-100 bg-white shadow-lg">
          {suggestions.map((s) => (
            <li
              key={s.place_id}
              onClick={() => handleSelect(s)}
              className="cursor-pointer border-b border-orange-100 px-4 py-3 text-sm text-stone-700 transition hover:bg-orange-50"
            >
              {s.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationPicker;

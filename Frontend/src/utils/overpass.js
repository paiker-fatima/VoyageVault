// utils/overpass.js

const CATEGORY_QUERIES = {
  restaurant: `node["amenity"="restaurant"]`,
  cafe: `node["amenity"="cafe"]`,
  hotel: `node["tourism"="hotel"]`,
  attraction: `node["tourism"="attraction"]`,
  museum: `node["tourism"="museum"]`,
};

export async function fetchNearby(lat, lng, radiusMeters = 1000) {
  // Overpass QL query — fetch all relevant place types within radius
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="restaurant"](around:${radiusMeters},${lat},${lng});
      node["amenity"="cafe"](around:${radiusMeters},${lat},${lng});
      node["tourism"="hotel"](around:${radiusMeters},${lat},${lng});
      node["tourism"="hostel"](around:${radiusMeters},${lat},${lng});
      node["tourism"="attraction"](around:${radiusMeters},${lat},${lng});
      node["tourism"="museum"](around:${radiusMeters},${lat},${lng});
    );
    out body;
  `;

  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query,
  });

  const data = await res.json();

  // Normalize into clean objects
  return data.elements.map((el) => ({
    id: el.id,
    name: el.tags?.name || "Unnamed Place",
    category: el.tags?.amenity || el.tags?.tourism || "place",
    lat: el.lat,
    lng: el.lon,
    cuisine: el.tags?.cuisine || null,
    stars: el.tags?.stars || null,
    website: el.tags?.website || null,
    phone: el.tags?.phone || null,
    openingHours: el.tags?.opening_hours || null,
  }));
}

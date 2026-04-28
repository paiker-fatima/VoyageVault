// pages/PostDetail.jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import axiosInstance from "../api/axiosInstance";
import Card from "../ui-components/Card";
import StatCard from "../ui-components/StatCard";
import LocationOverlay from "../components/LocationOverlay";
import ChatSidebar from "../components/ChatSidebar";
import { useAuth } from "../hooks/useAuth";

// Fix Leaflet default icon bug (common issue with Vite/Webpack)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const categoryColors = {
  restaurant: "red",
  hotel: "blue",
  attraction: "green",
  other: "grey",
};

const coloredIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  const { user } = useAuth();
  const navigate = useNavigate();
  const [chatRecipient, setChatRecipient] = useState(null);
  // Add this state
  const [selectedLocation, setSelectedLocation] = useState(null);


  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const { data } = await axiosInstance.get(`/posts/${id}`);
      setPost(data);
    } catch (err) {
      setError("Failed to fetch post");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10 text-center text-stone-600 sm:px-6 lg:px-10">
        Loading post...
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10 text-center text-red-600 sm:px-6 lg:px-10">
        Error: {error}
      </div>
    );

  if (!post)
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10 text-center text-stone-600 sm:px-6 lg:px-10">
        Post not found
      </div>
    );

  const allPins = [
    ...(post.destinations || []).map((d) => ({ ...d, pinType: "destination" })),
    ...(post.places || [])
      .filter((p) => p.coordinates?.lat)
      .map((p) => ({ ...p, pinType: "place" })),
  ];

  const mapCenter =
    allPins.length > 0
      ? [allPins[0].coordinates.lat, allPins[0].coordinates.lng]
      : [20, 78];
  
    const isOwnPost = post.author?._id === user?._id;


  return (
    <>
      <div className="min-h-screen bg-slate-50 px-4 py-10 text-stone-900 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-8">
          <Card className="p-6 lg:p-8">
            <div className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
                    {post.title}
                  </h1>
                  <p className="mt-2 text-sm text-stone-500">
                    by {post.author?.username || "Unknown"} •{" "}
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {!isOwnPost && (
                  <button
                    onClick={() => {
                      if (!user) {
                        navigate("/auth");
                        return;
                      }
                      setChatRecipient(post.author);
                    }}
                    className="rounded-2xl bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-100"
                  >
                    💬 Message Author
                  </button>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <StatCard label="Likes" value={post.likes?.length || 0} />
                  <StatCard label="Saves" value={post.savedBy?.length || 0} />
                </div>
              </div>

              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {post.images?.length > 0 && (
            <Card className="overflow-hidden p-0">
              <img
                src={post.images[activeImage]}
                alt={`post-image-${activeImage}`}
                className="h-[420px] w-full object-cover"
              />
              {post.images.length > 1 && (
                <div className="grid gap-2 border-t border-orange-100 bg-slate-50 p-3 sm:grid-cols-4">
                  {post.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`overflow-hidden rounded-3xl border ${
                        i === activeImage
                          ? "border-orange-300"
                          : "border-transparent"
                      } bg-white transition hover:border-orange-200`}
                    >
                      <img
                        src={img}
                        alt={`thumb-${i}`}
                        className="h-20 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </Card>
          )}

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <Card className="space-y-6 p-6">
              <div>
                <h2 className="text-xl font-semibold text-stone-900">Story</h2>
                <p className="mt-4 leading-7 text-stone-700">{post.body}</p>
              </div>

              {allPins.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-stone-500">
                    <span className="rounded-full bg-orange-50 px-3 py-1">
                      🔵 Destination
                    </span>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-red-600">
                      🔴 Restaurant
                    </span>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-600">
                      🔵 Hotel
                    </span>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-emerald-600">
                      🟢 Attraction
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-3xl border border-orange-100 shadow-sm">
                    <MapContainer
                      center={mapCenter}
                      zoom={10}
                      className="h-[360px] w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      {(post.destinations || []).map((destination, i) => (
                        <Marker
                          key={`dest-${i}`}
                          position={[
                            destination.coordinates.lat,
                            destination.coordinates.lng,
                          ]}
                          eventHandlers={{
                            click: () =>
                              setSelectedLocation({
                                name: destination.name,
                                coordinates: destination.coordinates,
                                description: destination.description,
                                pinType: "destination",
                              }),
                          }}
                        >
                          <Popup>
                            <strong>📍 {destination.name}</strong>
                            {destination.description && (
                              <p>{destination.description}</p>
                            )}
                          </Popup>
                        </Marker>
                      ))}
                      {(post.places || [])
                        .filter((place) => place.coordinates?.lat)
                        .map((place, i) => (
                          <Marker
                            key={`place-${i}`}
                            position={[
                              place.coordinates.lat,
                              place.coordinates.lng,
                            ]}
                            icon={coloredIcon(
                              categoryColors[place.category] || "grey",
                            )}
                            eventHandlers={{
                              click: () =>
                                setSelectedLocation({
                                  name: place.name,
                                  coordinates: place.coordinates,
                                  description: place.review,
                                  pinType: "place",
                                }),
                            }}
                          >
                            <Popup>
                              <strong>{place.name}</strong>
                              <p>
                                {place.category}{" "}
                                {place.rating
                                  ? `• ${"★".repeat(place.rating)}`
                                  : ""}
                              </p>
                              {place.review && <p>{place.review}</p>}
                              {place.photos?.length > 0 && (
                                <img
                                  src={place.photos[0]}
                                  alt={place.name}
                                  className="mt-2 h-24 w-full object-cover"
                                />
                              )}
                            </Popup>
                          </Marker>
                        ))}
                    </MapContainer>
                  </div>
                </div>
              )}
            </Card>

            <Card className="space-y-6 p-6">
              <div>
                <h2 className="text-xl font-semibold text-stone-900">
                  Nearby Places
                </h2>
                <p className="mt-2 text-sm text-stone-500">
                  A snapshot of the local spots visited on this trip.
                </p>
              </div>
              <div className="space-y-4">
                {(post.places || []).map((place, i) => (
                  <Card key={i} className="overflow-hidden p-0">
                    <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
                      {place.photos?.length > 0 && (
                        <img
                          src={place.photos[0]}
                          alt={place.name}
                          className="h-28 w-full object-cover"
                        />
                      )}
                      <div className="p-4">
                        <h3 className="text-lg font-semibold text-stone-900">
                          {place.name}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-stone-500">
                          <span className="rounded-full bg-orange-50 px-2 py-1 text-orange-600">
                            {place.category}
                          </span>
                          {place.rating && (
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-sm text-stone-700">
                              {"★".repeat(place.rating)}
                              {"☆".repeat(5 - place.rating)}
                            </span>
                          )}
                        </div>
                        {place.review && (
                          <p className="mt-3 text-sm leading-6 text-stone-600">
                            {place.review}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
      {selectedLocation && (
        <LocationOverlay
          location={selectedLocation}
          onClose={() => setSelectedLocation(null)}
        />
      )}

      {chatRecipient && (
        <ChatSidebar
          recipient={chatRecipient}
          onClose={() => setChatRecipient(null)}
        />
      )}
    </>
  );
}

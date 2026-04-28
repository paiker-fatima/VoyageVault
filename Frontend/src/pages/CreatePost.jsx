// pages/CreatePost.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LocationPicker from "../components/LocationPicker";
import axiosInstance from "../api/axiosInstance";
import Card from "../ui-components/Card";
import Btn from "../ui-components/Btn";
import InputField from "../ui-components/InputField";
import SectionHeader from "../ui-components/SectionHeader";
import NearbyPlaceFinder from "../components/NearbyPlaceFinder";

export default function CreatePost() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [places, setPlaces] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [mainImages, setMainImages] = useState([]);

  const handleMainImages = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setMainImages((prev) => [...prev, ...newImages].slice(0, 5));
  };

  const removeMainImage = (index) => {
    setMainImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const addDestination = (location) => {
    setDestinations((prev) => [...prev, { ...location, description: "" }]);
  };

  const addPlace = (location) => {
    setPlaces((prev) => [
      ...prev,
      {
        ...location,
        category: "restaurant",
        review: "",
        rating: "",
        photos: [],
        photoFiles: [],
      },
    ]);
  };

  const updateDestination = (index, field, value) => {
    setDestinations((prev) =>
      prev.map((x, j) => (j === index ? { ...x, [field]: value } : x)),
    );
  };

  const updatePlace = (index, field, value) => {
    setPlaces((prev) =>
      prev.map((x, j) => (j === index ? { ...x, [field]: value } : x)),
    );
  };

  const handlePlacePhotos = (index, e) => {
    const files = Array.from(e.target.files);
    const newPhotos = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPlaces((prev) =>
      prev.map((x, j) =>
        j === index
          ? {
              ...x,
              photoFiles: [...(x.photoFiles || []), ...newPhotos].slice(0, 3),
            }
          : x,
      ),
    );
  };

  const removePlacePhoto = (placeIndex, photoIndex) => {
    setPlaces((prev) =>
      prev.map((x, j) => {
        if (j !== placeIndex) return x;
        URL.revokeObjectURL(x.photoFiles[photoIndex].preview);
        return {
          ...x,
          photoFiles: x.photoFiles.filter((_, i) => i !== photoIndex),
        };
      }),
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) return alert("Title is required");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("body", body);
      formData.append(
        "tags",
        JSON.stringify(
          tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        ),
      );
      formData.append("destinations", JSON.stringify(destinations));

      const placesForJSON = places.map(({ photoFiles, ...rest }) => rest);
      formData.append("places", JSON.stringify(placesForJSON));

      mainImages.forEach(({ file }) => formData.append("images", file));

      const placePhotoAssignments = [];
      places.forEach((place, placeIndex) => {
        (place.photoFiles || []).forEach(({ file }) => {
          formData.append("placePhotos", file);
          placePhotoAssignments.push(placeIndex);
        });
      });
      formData.append(
        "placePhotoAssignments",
        JSON.stringify(placePhotoAssignments),
      );

      const { data } = await axiosInstance.post("/posts", formData);
      navigate(`/posts/${data._id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create post");
    } finally {
      setSubmitting(false);
    }
  };

  const addedPlaceIds = new Set(
    places.map((p) => p._overpassId).filter(Boolean),
  );
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 text-stone-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <SectionHeader
          title="Share Your Travel Experience"
          action={
            <span className="text-sm text-stone-500">
              {token ? "You're ready to publish." : "Log in to save your post."}
            </span>
          }
        />

        <Card className="space-y-8 p-6 lg:p-8">
          <div className="grid gap-6">
            <InputField
              label="Post title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your trip a title"
            />
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-stone-500 uppercase tracking-wider">
                Story
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Tell your story..."
                rows={6}
                className="min-h-[180px] rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition-all focus:border-orange-300 focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-stone-900">Photos</h3>
                <p className="text-sm text-stone-500">
                  Upload up to 5 images for your post.
                </p>
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                {mainImages.length}/5
              </span>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleMainImages}
              disabled={mainImages.length >= 5}
              className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 transition-all focus:border-orange-300 focus:bg-white"
            />
            {mainImages.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mainImages.map((img, i) => (
                  <div
                    key={i}
                    className="group relative overflow-hidden rounded-3xl border border-orange-100 bg-slate-50"
                  >
                    <img
                      src={img.preview}
                      alt={`preview-${i}`}
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeMainImage(i)}
                      className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/90 text-stone-600 transition hover:bg-orange-100"
                    >
                      ✕
                    </button>
                    {i === 0 && (
                      <span className="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-semibold text-white">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-stone-900">
                Main Destinations
              </h3>
              <LocationPicker
                onLocationAdd={addDestination}
                label="Search destination"
              />
              <div className="space-y-3">
                {destinations.map((destination, i) => (
                  <div
                    key={i}
                    className="rounded-3xl border border-orange-100 bg-orange-50/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-semibold text-stone-900">
                        📍 {destination.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDestinations((prev) =>
                            prev.filter((_, j) => j !== i),
                          )
                        }
                        className="rounded-2xl bg-white px-3 py-1 text-sm text-stone-500 transition hover:bg-orange-50"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      placeholder="Add a note (optional)"
                      value={destination.description}
                      onChange={(e) =>
                        updateDestination(i, "description", e.target.value)
                      }
                      className="mt-3 w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                    />

                    <NearbyPlaceFinder
                      destination={destination}
                      onAddPlace={addPlace}
                      addedPlaceIds={addedPlaceIds}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-stone-900">
                Nearby Places
              </h3>
              <LocationPicker
                onLocationAdd={addPlace}
                label="Search restaurant, hotel, attraction"
              />
              <div className="space-y-4">
                {places.map((place, i) => (
                  <div
                    key={i}
                    className="rounded-3xl border border-orange-100 bg-orange-50/80 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm font-semibold text-stone-900">
                        📍 {place.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPlaces((prev) => prev.filter((_, j) => j !== i))
                        }
                        className="rounded-2xl bg-white px-3 py-1 text-sm text-stone-500 transition hover:bg-orange-50"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={place.category}
                        onChange={(e) =>
                          updatePlace(i, "category", e.target.value)
                        }
                        className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                      >
                        <option value="restaurant">🍽 Restaurant</option>
                        <option value="hotel">🏨 Hotel</option>
                        <option value="attraction">🏛 Attraction</option>
                        <option value="other">📌 Other</option>
                      </select>
                      <select
                        value={place.rating}
                        onChange={(e) =>
                          updatePlace(i, "rating", Number(e.target.value))
                        }
                        className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                      >
                        <option value="">Rate it</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} ★
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      placeholder="Write your review..."
                      value={place.review}
                      onChange={(e) => updatePlace(i, "review", e.target.value)}
                      rows={3}
                      className="min-h-[120px] w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                    />

                    <div className="space-y-3">
                      <label className="text-sm font-medium text-stone-600">
                        Place photos (up to 3)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handlePlacePhotos(i, e)}
                        disabled={(place.photoFiles || []).length >= 3}
                        className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                      />
                      {(place.photoFiles || []).length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-3">
                          {(place.photoFiles || []).map((photo, pi) => (
                            <div
                              key={pi}
                              className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white"
                            >
                              <img
                                src={photo.preview}
                                alt={`place-photo-${pi}`}
                                className="h-28 w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removePlacePhoto(i, pi)}
                                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-white/90 text-stone-600 transition hover:bg-orange-100"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <InputField
            label="Tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="mountains, solo-trip, budget"
          />

          <div className="flex justify-end">
            <Btn
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? "Publishing..." : "Publish Post"}
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

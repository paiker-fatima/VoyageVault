import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import LocationPicker from "../components/LocationPicker";
import axiosInstance from "../api/axiosInstance";
import Card from "../ui-components/Card";
import Btn from "../ui-components/Btn";
import InputField from "../ui-components/InputField";
import SectionHeader from "../ui-components/SectionHeader";
import NearbyPlaceFinder from "../components/NearbyPlaceFinder";

export default function EditPost() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [post, setPost] = useState(location.state?.post || null);
  
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [places, setPlaces] = useState([]);
  const [mainImages, setMainImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const existingImageCount = existingImages.length;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const initializeForm = (postData) => {
      setTitle(postData.title || "");
      setBody(postData.body || "");
      setTags(postData.tags ? postData.tags.join(", ") : "");
      setDestinations(postData.destinations || []);
      setPlaces(
        (postData.places || []).map((place) => ({
          ...place,
          photoFiles: [],
          photos: place.photos || [],
        })),
      );
      const loadedImages =
        postData.images?.length > 0
          ? postData.images
          : postData.coverImage
            ? [postData.coverImage]
            : [];
      setExistingImages(loadedImages);
      setLoading(false);
    };

    if (post) {
      initializeForm(post);
      return;
    }

    const fetchPost = async () => {
      try {
        const { data } = await axiosInstance.get(`/posts/${id}`);
        setPost(data);
        initializeForm(data);
      } catch (err) {
        console.error(err);
        alert("Unable to load post for editing.");
        navigate("/home");
      }
    };

    fetchPost();
  }, [id, navigate, post]);

  const handleMainImages = (e) => {
    const maxFiles = 5 - existingImageCount - mainImages.length;
    if (maxFiles <= 0) return;
    const files = Array.from(e.target.files).slice(0, maxFiles);
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setMainImages((prev) => [...prev, ...newImages]);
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
  const addedPlaceIds = new Set(
    places.map((p) => p._overpassId).filter(Boolean),
  );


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
    setPlaces((prev) =>
      prev.map((x, j) => {
        if (j !== index) return x;
        const existingCount =
          (x.photos?.length || 0) + (x.photoFiles?.length || 0);
        const availableSlots = Math.max(0, 3 - existingCount);
        const files = Array.from(e.target.files).slice(0, availableSlots);
        const newPhotos = files.map((file) => ({
          file,
          preview: URL.createObjectURL(file),
        }));
        return {
          ...x,
          photoFiles: [...(x.photoFiles || []), ...newPhotos],
        };
      }),
    );
  };

  const removeNewPlacePhoto = (placeIndex, photoIndex) => {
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

  const removeExistingPlacePhoto = (placeIndex, photoIndex) => {
    setPlaces((prev) =>
      prev.map((x, j) =>
        j === placeIndex
          ? {
              ...x,
              photos: (x.photos || []).filter((_, i) => i !== photoIndex),
            }
          : x,
      ),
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
      formData.append("existingImages", JSON.stringify(existingImages));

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

      const { data } = await axiosInstance.put(`/posts/${id}`, formData);
      navigate(`/posts/${data._id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to update post");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-10 px-4 text-stone-900 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl rounded-3xl border border-orange-100 bg-white p-10 text-center text-stone-700 shadow-sm">
          Loading your post for editing...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 text-stone-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <SectionHeader
          title="Edit Your Travel Experience"
          action={
            <span className="text-sm text-stone-500">
              {token
                ? "Update your post and save changes."
                : "Log in to save your post."}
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
                {existingImageCount + mainImages.length}/5
              </span>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleMainImages}
              disabled={existingImageCount + mainImages.length >= 5}
              className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 transition-all focus:border-orange-300 focus:bg-white"
            />
            {existingImages.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {existingImages.map((url, i) => (
                  <div
                    key={`existing-${i}`}
                    className="group relative overflow-hidden rounded-3xl border border-orange-100 bg-slate-50"
                  >
                    <img
                      src={url}
                      alt={`existing-${i}`}
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setExistingImages((prev) =>
                          prev.filter((_, j) => j !== i),
                        )
                      }
                      className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/90 text-stone-600 transition hover:bg-orange-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            {mainImages.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mainImages.map((img, i) => (
                  <div
                    key={`new-${i}`}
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
                        disabled={
                          (place.photos?.length || 0) +
                            (place.photoFiles?.length || 0) >=
                          3
                        }
                        className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-orange-300 focus:bg-white"
                      />
                      {place.photos?.length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-3">
                          {place.photos.map((url, pi) => (
                            <div
                              key={`existing-place-${pi}`}
                              className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white"
                            >
                              <img
                                src={url}
                                alt={`place-existing-${pi}`}
                                className="h-28 w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeExistingPlacePhoto(i, pi)}
                                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-white/90 text-stone-600 transition hover:bg-orange-100"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {(place.photoFiles || []).length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-3">
                          {(place.photoFiles || []).map((photo, pi) => (
                            <div
                              key={`new-place-${pi}`}
                              className="relative overflow-hidden rounded-3xl border border-orange-100 bg-white"
                            >
                              <img
                                src={photo.preview}
                                alt={`place-photo-${pi}`}
                                className="h-28 w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeNewPlacePhoto(i, pi)}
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
              {submitting ? "Saving..." : "Save Changes"}
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

const { default: mongoose } = require("mongoose");

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  title: String,
  body: String, // main travel story/description
  coverImage: String, // Cloudinary URL
  images: [String], // additional photos

  // PRIMARY destinations — shown as main pins on map
  destinations: [
    {
      name: String, // "Manali", "Rohtang Pass"
      coordinates: {
        lat: Number,
        lng: Number,
      },
      description: String, // brief note about this spot
    },
  ],

  // NEARBY PLACES — restaurants, hotels, attractions with reviews
  places: [
    {
      name: String, // "Café 1947", "Snow Valley Resorts"
      category: {
        type: String,
        enum: ["restaurant", "hotel", "attraction", "other"],
      },
      coordinates: {
        lat: Number,
        lng: Number,
      },
      review: String, // user's written review
      rating: { type: Number, min: 1, max: 5 },
      photos: [String], // optional Cloudinary URLs
    },
  ],

  tags: [String], // ["mountains", "solo-trip", "budget"]
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  createdAt: { type: Date, default: Date.now },
});

const postModel = mongoose.model("post", postSchema);
module.exports = postModel;

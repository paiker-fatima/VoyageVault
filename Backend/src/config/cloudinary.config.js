// config/cloudinary.js
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// This storage automatically uploads to Cloudinary when multer processes the file
// No manual cloudinary.uploader.upload() call needed
const storage = new CloudinaryStorage({
  cloudinary,
  params: (req, file) => {
    // Organize into folders based on field name
    const folder =
      file.fieldname === "images" ? "voyagevault/posts" : "voyagevault/places";

    return {
      folder,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      transformation: [{ width: 1200, quality: "auto" }], // auto-optimize
    };
  },
});

const upload = multer({ storage });

module.exports = { cloudinary, upload };

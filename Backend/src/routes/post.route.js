// routes/post.routes.js
const express = require("express");
const router = express.Router();
const { upload } = require("../config/cloudinary.config");
const authMiddleware = require("../middlewares/auth.middleware");
const {
  createPost,
  updatePost,
  getAllPosts,
  getPostById,
  deletePost,
  likePost,
  savePost,
  getMyPosts,
  getLikedPosts,
  getSavedPosts,
} = require("../controllers/post.controller");

// fields() lets you handle multiple named file inputs
router.post(
  "/",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 5 }, // main post images
    { name: "placePhotos", maxCount: 10 }, // place-specific photos
  ]),
  createPost,
);

router.put(
  "/:id",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 5 },
    { name: "placePhotos", maxCount: 10 },
  ]),
  updatePost,
);

router.delete("/:id", authMiddleware, deletePost);

router.get("/", getAllPosts);
router.get("/mine", authMiddleware, getMyPosts);
router.get("/liked", authMiddleware, getLikedPosts);
router.get("/saved", authMiddleware, getSavedPosts);

router.get("/:id", getPostById);

router.post("/:id/like", authMiddleware, likePost);
router.post("/:id/save", authMiddleware, savePost);

module.exports = router;

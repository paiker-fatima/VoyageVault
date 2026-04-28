// controllers/post.controller.js
const postModel = require("../models/post.model");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildPostQueryFilter = ({ q, fromDate, toDate }) => {
  const filter = {};

  if (q) {
    const terms = q
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((term) => new RegExp(escapeRegex(term), "i"));

    const searchableFields = [
      "title",
      "body",
      "tags",
      "destinations.name",
      "destinations.description",
      "places.name",
      "places.review",
    ];

    filter.$or = terms.flatMap((termRegex) =>
      searchableFields.map((field) => ({ [field]: termRegex })),
    );
  }

  if (fromDate || toDate) {
    filter.createdAt = {};
    if (fromDate) {
      const from = new Date(fromDate);
      if (!Number.isNaN(from.getTime())) {
        filter.createdAt.$gte = from;
      }
    }
    if (toDate) {
      const to = new Date(toDate);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = to;
      }
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  return filter;
};

const getPostSort = (sort) => {
  return sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
};

const createPost = async (req, res) => {
  try {
    const { title, body, destinations, places, tags } = req.body;

    const parsedDestinations = JSON.parse(destinations || "[]");
    let parsedPlaces = JSON.parse(places || "[]");
    const parsedTags = JSON.parse(tags || "[]");

    // req.files looks like:
    // { images: [{ path: "https://cloudinary.com/..." }, ...], placePhotos: [...] }
    const mainImages = (req.files?.images || []).map((f) => f.path);
    const placePhotos = (req.files?.placePhotos || []).map((f) => f.path);

    // Distribute place photos across places by order
    // e.g. place 0 gets photos tagged with index 0
    // We send placeIndex alongside each photo from frontend (explained below)
    parsedPlaces = parsedPlaces.map((place, i) => ({
      ...place,
      photos: placePhotos.filter((_, photoIndex) => {
        const assignments = JSON.parse(req.body.placePhotoAssignments || "[]");
        return assignments[photoIndex] === i;
      }),
    }));

    const post = await postModel.create({
      author: req.user.id,
      title,
      body,
      images: mainImages,
      coverImage: mainImages[0] || "",
      destinations: parsedDestinations,
      places: parsedPlaces,
      tags: parsedTags,
    });

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const filter = buildPostQueryFilter(req.query);
    const posts = await postModel
      .find(filter)
      .populate("author")
      .sort(getPostSort(req.query.sort));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPostById = async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id).populate("author");
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updatePost = async (req, res) => {
  try {
    const existingPost = await postModel.findById(req.params.id);
    if (!existingPost)
      return res.status(404).json({ message: "Post not found" });
    if (existingPost.author.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    const { title, body, destinations, places, tags } = req.body;

    const parsedDestinations = JSON.parse(destinations || "[]");
    let parsedPlaces = JSON.parse(places || "[]");
    const parsedTags = JSON.parse(tags || "[]");
    const existingImages = JSON.parse(req.body.existingImages || "[]");

    const mainImages = (req.files?.images || []).map((f) => f.path);
    const placePhotos = (req.files?.placePhotos || []).map((f) => f.path);
    const placePhotoAssignments = JSON.parse(
      req.body.placePhotoAssignments || "[]",
    );

    const updatedImages = [...existingImages, ...mainImages].slice(0, 5);

    parsedPlaces = parsedPlaces.map((place, i) => {
      const newPlacePhotos = placePhotos.filter(
        (_, photoIndex) => placePhotoAssignments[photoIndex] === i,
      );
      return {
        ...place,
        photos: [...(place.photos || []), ...newPlacePhotos].slice(0, 3),
      };
    });

    const updatedPost = await postModel.findByIdAndUpdate(
      req.params.id,
      {
        title,
        body,
        destinations: parsedDestinations,
        places: parsedPlaces,
        tags: parsedTags,
        images: updatedImages,
        coverImage: updatedImages[0] || existingPost.coverImage || "",
      },
      { new: true },
    );

    res.json(updatedPost);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const existingPost = await postModel.findById(req.params.id);
    if (!existingPost)
      return res.status(404).json({ message: "Post not found" });
    if (existingPost.author.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await postModel.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const likePost = async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isLiked = post.likes.includes(req.user.id);

    const updatedPost = await postModel
      .findByIdAndUpdate(
        req.params.id,
        isLiked
          ? { $pull: { likes: req.user.id } }
          : { $addToSet: { likes: req.user.id } },
        { new: true },
      )
      .populate("author");

    res.status(200).json({ post: updatedPost });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const savePost = async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isSaved = post.savedBy.includes(req.user.id);

    const updatedPost = await postModel
      .findByIdAndUpdate(
        req.params.id,
        isSaved
          ? { $pull: { savedBy: req.user.id } }
          : { $addToSet: { savedBy: req.user.id } },
        { new: true },
      )
      .populate("author");

    res
      .status(200)
      .json({ message: "Post saved/unsaved successfully", post: updatedPost });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyPosts = async (req, res) => {
  try {
    const filter = buildPostQueryFilter(req.query);
    const posts = await postModel
      .find({ author: req.user.id, ...filter })
      .populate("author")
      .sort(getPostSort(req.query.sort));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLikedPosts = async (req, res) => {
  try {
    const filter = buildPostQueryFilter(req.query);
    const posts = await postModel
      .find({ likes: req.user.id, ...filter })
      .populate("author")
      .sort(getPostSort(req.query.sort));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getSavedPosts = async (req, res) => {
  try {
    const filter = buildPostQueryFilter(req.query);
    const posts = await postModel
      .find({ savedBy: req.user.id, ...filter })
      .populate("author")
      .sort(getPostSort(req.query.sort));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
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
};

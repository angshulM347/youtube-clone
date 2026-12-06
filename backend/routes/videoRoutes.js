import { Router } from "express";
import {
  getVideos,
  getCategories,
  getVideoById,
  addView,
  createVideo,
  updateVideo,
  deleteVideo,
  likeVideo,
  dislikeVideo,
} from "../controllers/videoController.js";
import { getComments, addComment } from "../controllers/commentController.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, getVideos);
router.get("/categories", getCategories);
router.post("/", protect, createVideo);

router.get("/:id", optionalAuth, getVideoById);
router.put("/:id", protect, updateVideo);
router.delete("/:id", protect, deleteVideo);

router.post("/:id/view", addView);
router.put("/:id/like", protect, likeVideo);
router.put("/:id/dislike", protect, dislikeVideo);

// Comments belonging to a video
router.get("/:id/comments", getComments);
router.post("/:id/comments", protect, addComment);

export default router;

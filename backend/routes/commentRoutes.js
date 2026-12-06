import { Router } from "express";
import { updateComment, deleteComment } from "../controllers/commentController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

// Adding and listing comments live under /api/videos/:id/comments
router.put("/:commentId", protect, updateComment);
router.delete("/:commentId", protect, deleteComment);

export default router;

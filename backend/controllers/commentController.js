import Comment from "../models/Comment.js";
import Video from "../models/Video.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";

const USER_FIELDS = "username avatar";

const validateText = (text) => {
  if (!text || !String(text).trim()) return "Comment cannot be empty";
  if (String(text).trim().length > 1000) return "Comment must be 1000 characters or fewer";
  return null;
};

const loadOwnComment = async (commentId, userId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw new HttpError(404, "Comment not found");
  if (String(comment.user) !== String(userId)) {
    throw new HttpError(403, "You can only change your own comments");
  }
  return comment;
};

// GET /api/videos/:id/comments
export const getComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ video: req.params.id })
    .sort({ createdAt: -1 })
    .populate("user", USER_FIELDS);
  res.json({ comments });
});

// POST /api/videos/:id/comments  (protected)
export const addComment = asyncHandler(async (req, res) => {
  const error = validateText(req.body.text);
  if (error) return res.status(400).json({ message: error, errors: { text: error } });

  const videoExists = await Video.exists({ _id: req.params.id });
  if (!videoExists) throw new HttpError(404, "Video not found");

  const comment = await Comment.create({
    video: req.params.id,
    user: req.user._id,
    text: req.body.text.trim(),
  });
  await comment.populate("user", USER_FIELDS);

  res.status(201).json({ message: "Comment added", comment });
});

// PUT /api/comments/:commentId  (protected, author only)
export const updateComment = asyncHandler(async (req, res) => {
  const error = validateText(req.body.text);
  if (error) return res.status(400).json({ message: error, errors: { text: error } });

  const comment = await loadOwnComment(req.params.commentId, req.user._id);
  comment.text = req.body.text.trim();
  comment.edited = true;
  await comment.save();
  await comment.populate("user", USER_FIELDS);

  res.json({ message: "Comment updated", comment });
});

// DELETE /api/comments/:commentId  (protected, author only)
export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await loadOwnComment(req.params.commentId, req.user._id);
  await comment.deleteOne();
  res.json({ message: "Comment deleted", id: comment._id });
});

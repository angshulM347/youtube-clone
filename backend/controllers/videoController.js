import mongoose from "mongoose";
import Video, { CATEGORIES } from "../models/Video.js";
import Channel from "../models/Channel.js";
import Comment from "../models/Comment.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";
import { validateVideo, hasErrors } from "../utils/validators.js";
import { formatVideo, CHANNEL_CARD_FIELDS } from "../utils/formatVideo.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const loadOwnedVideo = async (videoId, userId) => {
  const video = await Video.findById(videoId);
  if (!video) throw new HttpError(404, "Video not found");
  if (String(video.uploader) !== String(userId)) {
    throw new HttpError(403, "You can only change your own videos");
  }
  return video;
};

// GET /api/videos?search=&category=&channel=
export const getVideos = asyncHandler(async (req, res) => {
  const { search = "", category = "", channel = "" } = req.query;
  const filter = {};

  if (search.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
  if (category && category !== "All") filter.category = category;
  if (channel && mongoose.isValidObjectId(channel)) filter.channel = channel;

  const videos = await Video.find(filter)
    .sort({ uploadDate: -1 })
    .limit(200)
    .populate("channel", CHANNEL_CARD_FIELDS);

  res.json({ videos: videos.map((v) => formatVideo(v, req.user?._id)) });
});

// GET /api/videos/categories - default list plus any category used by uploads
export const getCategories = asyncHandler(async (_req, res) => {
  const used = await Video.distinct("category");
  const merged = [...new Set([...CATEGORIES, ...used.filter(Boolean)])];
  res.json({ categories: merged });
});

// GET /api/videos/:id
export const getVideoById = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id).populate("channel", CHANNEL_CARD_FIELDS);
  if (!video) throw new HttpError(404, "Video not found");

  const isSubscribed = req.user
    ? (req.user.subscriptions || []).map(String).includes(String(video.channel?._id))
    : false;

  res.json({ video: formatVideo(video, req.user?._id), isSubscribed });
});

// POST /api/videos/:id/view - counts one view
export const addView = asyncHandler(async (req, res) => {
  const video = await Video.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  );
  if (!video) throw new HttpError(404, "Video not found");
  res.json({ views: video.views });
});

// POST /api/videos  (protected) - "upload" a video by URL into the user's channel
export const createVideo = asyncHandler(async (req, res) => {
  const errors = validateVideo(req.body);
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  const channelId = req.body.channelId || req.user.channels?.[0];
  if (!channelId) throw new HttpError(400, "Create a channel before uploading videos");

  const channel = await Channel.findById(channelId);
  if (!channel) throw new HttpError(404, "Channel not found");
  if (String(channel.owner) !== String(req.user._id)) {
    throw new HttpError(403, "You can only upload to your own channel");
  }

  const { title, description = "", videoUrl, thumbnailUrl, category, duration = "" } = req.body;

  const video = await Video.create({
    title: title.trim(),
    description: description.trim(),
    videoUrl: videoUrl.trim(),
    thumbnailUrl: thumbnailUrl.trim(),
    category: category.trim(),
    duration: duration.trim(),
    channel: channel._id,
    uploader: req.user._id,
  });

  channel.videos.push(video._id);
  await channel.save();

  await video.populate("channel", CHANNEL_CARD_FIELDS);
  res.status(201).json({ message: "Video uploaded", video: formatVideo(video, req.user._id) });
});

// PUT /api/videos/:id  (protected, uploader only)
export const updateVideo = asyncHandler(async (req, res) => {
  const video = await loadOwnedVideo(req.params.id, req.user._id);

  const allowed = ["title", "description", "videoUrl", "thumbnailUrl", "category", "duration"];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = String(req.body[key]).trim();
  });

  const errors = validateVideo(updates, true);
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  Object.assign(video, updates);
  await video.save();
  await video.populate("channel", CHANNEL_CARD_FIELDS);
  res.json({ message: "Video updated", video: formatVideo(video, req.user._id) });
});

// DELETE /api/videos/:id  (protected, uploader only)
export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await loadOwnedVideo(req.params.id, req.user._id);

  await Promise.all([
    Comment.deleteMany({ video: video._id }),
    Channel.findByIdAndUpdate(video.channel, { $pull: { videos: video._id } }),
  ]);
  await video.deleteOne();

  res.json({ message: "Video deleted", id: video._id });
});

// Shared logic for like / dislike. A vote on one side removes the other.
const vote = (field, opposite) =>
  asyncHandler(async (req, res) => {
    const video = await Video.findById(req.params.id);
    if (!video) throw new HttpError(404, "Video not found");

    const uid = String(req.user._id);
    const already = video[field].map(String).includes(uid);

    if (already) {
      video[field].pull(req.user._id);
    } else {
      video[field].push(req.user._id);
      video[opposite].pull(req.user._id);
    }
    await video.save();

    res.json({
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      likedByMe: video.likes.map(String).includes(uid),
      dislikedByMe: video.dislikes.map(String).includes(uid),
    });
  });

// PUT /api/videos/:id/like   (protected)
export const likeVideo = vote("likes", "dislikes");
// PUT /api/videos/:id/dislike  (protected)
export const dislikeVideo = vote("dislikes", "likes");

import Channel from "../models/Channel.js";
import User from "../models/User.js";
import Video from "../models/Video.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";
import { validateChannel, hasErrors } from "../utils/validators.js";
import { slugify } from "../utils/token.js";
import { formatVideo, CHANNEL_CARD_FIELDS } from "../utils/formatVideo.js";

const DEFAULT_BANNER =
  "https://images.unsplash.com/photo-1557683316-973673baf926?w=1600&q=60";

// Finds a free @handle based on the channel name.
const uniqueHandle = async (name) => {
  const base = slugify(name);
  let handle = base;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Channel.exists({ handle })) {
    handle = `${base}${n}`;
    n += 1;
  }
  return handle;
};

// POST /api/channels  (protected)
export const createChannel = asyncHandler(async (req, res) => {
  const { channelName = "", description = "", channelBanner = "", channelAvatar = "" } = req.body;

  const errors = validateChannel({ channelName, description, channelBanner, channelAvatar });
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  if (req.user.channels && req.user.channels.length > 0) {
    throw new HttpError(400, "You already have a channel");
  }

  const channel = await Channel.create({
    channelName: channelName.trim(),
    handle: await uniqueHandle(channelName),
    owner: req.user._id,
    description: description.trim(),
    channelBanner: channelBanner.trim() || DEFAULT_BANNER,
    channelAvatar: channelAvatar.trim() || req.user.avatar,
  });

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { channels: channel._id } });

  res.status(201).json({ message: "Channel created", channel });
});

// GET /api/channels/:id  (public, optional auth)
export const getChannel = asyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.id).populate("owner", "username avatar");
  if (!channel) throw new HttpError(404, "Channel not found");

  const videos = await Video.find({ channel: channel._id })
    .sort({ uploadDate: -1 })
    .populate("channel", CHANNEL_CARD_FIELDS);

  const userId = req.user?._id;
  const isOwner = userId ? String(channel.owner._id) === String(userId) : false;
  const isSubscribed = userId
    ? (req.user.subscriptions || []).map(String).includes(String(channel._id))
    : false;

  res.json({
    channel,
    videos: videos.map((v) => formatVideo(v, userId)),
    isOwner,
    isSubscribed,
  });
});

// PUT /api/channels/:id  (protected, owner only)
export const updateChannel = asyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.id);
  if (!channel) throw new HttpError(404, "Channel not found");
  if (String(channel.owner) !== String(req.user._id)) {
    throw new HttpError(403, "You can only edit your own channel");
  }

  const allowed = ["channelName", "description", "channelBanner", "channelAvatar"];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = String(req.body[key]).trim();
  });

  const errors = validateChannel({ ...channel.toObject(), ...updates });
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  Object.assign(channel, updates);
  await channel.save();
  res.json({ message: "Channel updated", channel });
});

// PUT /api/channels/:id/subscribe  (protected) - toggles the subscription
export const toggleSubscribe = asyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.id);
  if (!channel) throw new HttpError(404, "Channel not found");
  if (String(channel.owner) === String(req.user._id)) {
    throw new HttpError(400, "You cannot subscribe to your own channel");
  }

  const subscribed = (req.user.subscriptions || []).map(String).includes(String(channel._id));

  if (subscribed) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { subscriptions: channel._id } });
    channel.subscribers = Math.max(0, channel.subscribers - 1);
  } else {
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { subscriptions: channel._id } });
    channel.subscribers += 1;
  }
  await channel.save();

  res.json({ isSubscribed: !subscribed, subscribers: channel.subscribers });
});

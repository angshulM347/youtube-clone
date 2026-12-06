// Converts a video document into the shape the frontend expects:
// like/dislike arrays become counts plus flags for the current user.
export const formatVideo = (video, userId) => {
  const obj = typeof video.toObject === "function" ? video.toObject() : { ...video };
  const uid = userId ? String(userId) : null;
  const likes = (obj.likes || []).map(String);
  const dislikes = (obj.dislikes || []).map(String);

  delete obj.__v;
  return {
    ...obj,
    likes: likes.length,
    dislikes: dislikes.length,
    likedByMe: uid ? likes.includes(uid) : false,
    dislikedByMe: uid ? dislikes.includes(uid) : false,
  };
};

export const CHANNEL_CARD_FIELDS = "channelName handle channelAvatar subscribers owner";

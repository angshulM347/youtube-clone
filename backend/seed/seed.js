// Run with: npm run seed
// Wipes the users, channels, videos and comments collections and inserts demo data.
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Channel from "../models/Channel.js";
import Video from "../models/Video.js";
import Comment from "../models/Comment.js";

dotenv.config();

const DAY = 24 * 60 * 60 * 1000;

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set. Copy .env.example to .env first.");
    process.exit(1);
  }
  // Imported after dotenv so SERVER_URL is available to the data file.
  const data = await import("./seedData.js");

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Clearing old data...");

  await Promise.all([
    User.deleteMany({}),
    Channel.deleteMany({}),
    Video.deleteMany({}),
    Comment.deleteMany({}),
  ]);

  // Users: created one by one so the password hashing hook runs.
  const userIds = {};
  for (const u of data.users) {
    // eslint-disable-next-line no-await-in-loop
    const user = await User.create({
      username: u.username,
      email: u.email,
      password: u.password,
    });
    userIds[u.key] = user._id;
  }

  // Channels
  const channelDocs = {};
  for (const c of data.channels) {
    // eslint-disable-next-line no-await-in-loop
    const channel = await Channel.create({
      channelName: c.channelName,
      handle: c.handle,
      owner: userIds[c.owner],
      description: c.description,
      channelBanner: c.channelBanner,
      subscribers: c.subscribers,
    });
    channelDocs[c.key] = { doc: channel, owner: c.owner };
    // eslint-disable-next-line no-await-in-loop
    await User.findByIdAndUpdate(userIds[c.owner], { $push: { channels: channel._id } });
  }

  // Videos
  const videoIds = {};
  for (const v of data.videos) {
    const { doc: channel, owner } = channelDocs[v.channel];
    // eslint-disable-next-line no-await-in-loop
    const video = await Video.create({
      title: v.title,
      description: v.description,
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl,
      category: v.category,
      channel: channel._id,
      uploader: userIds[owner],
      views: v.views,
      uploadDate: new Date(Date.now() - v.daysAgo * DAY),
    });
    channel.videos.push(video._id);
    videoIds[v.title] = video._id;
  }
  await Promise.all(Object.values(channelDocs).map(({ doc }) => doc.save()));

  // Likes / dislikes
  for (const [title, likers, dislikers] of data.reactions) {
    // eslint-disable-next-line no-await-in-loop
    await Video.findByIdAndUpdate(videoIds[title], {
      likes: likers.map((k) => userIds[k]),
      dislikes: dislikers.map((k) => userIds[k]),
    });
  }

  // Comments
  await Comment.insertMany(
    data.comments.map(([title, userKey, text]) => ({
      video: videoIds[title],
      user: userIds[userKey],
      text,
    }))
  );

  console.log(
    `Seeded ${data.users.length} users, ${data.channels.length} channels, ` +
      `${data.videos.length} videos and ${data.comments.length} comments.`
  );
  console.log("Log in with john@example.com / Password123");

  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error("Seeding failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});

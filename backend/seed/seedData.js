// Demo data used by `npm run seed`.
// Every seeded user has the password: Password123

const SERVER_URL = process.env.SERVER_URL || "http://localhost:5000";
const local = (p) => `${SERVER_URL}/static/${p}`;
const yt = (id) => ({
  videoUrl: `https://www.youtube.com/watch?v=${id}`,
  thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
});

export const users = [
  { key: "john", username: "JohnDoe", email: "john@example.com", password: "Password123" },
  { key: "jane", username: "JaneSmith", email: "jane@example.com", password: "Password123" },
  { key: "alex", username: "AlexKumar", email: "alex@example.com", password: "Password123" },
  { key: "priya", username: "PriyaSharma", email: "priya@example.com", password: "Password123" },
];

export const channels = [
  {
    key: "code",
    owner: "john",
    channelName: "Code with John",
    handle: "codewithjohn",
    description: "Coding tutorials and tech reviews by John Doe.",
    channelBanner: local("banners/code-with-john.svg"),
    subscribers: 5200,
  },
  {
    key: "melody",
    owner: "jane",
    channelName: "Melody Hub",
    handle: "melodyhub",
    description: "A hand-picked collection of the songs everyone keeps humming.",
    channelBanner: local("banners/melody-hub.svg"),
    subscribers: 18400,
  },
  {
    key: "learn",
    owner: "alex",
    channelName: "Learn Daily",
    handle: "learndaily",
    description: "Full-length courses on programming, databases and the web.",
    channelBanner: local("banners/learn-daily.svg"),
    subscribers: 9100,
  },
  {
    key: "frames",
    owner: "priya",
    channelName: "Open Frames",
    handle: "openframes",
    description: "Open movies, short clips and relaxing nature footage.",
    channelBanner: local("banners/open-frames.svg"),
    subscribers: 2600,
  },
];

export const videos = [
  {
    channel: "code",
    title: "Learn React in 30 Minutes",
    description:
      "A quick tutorial to get started with React: components, props, state and hooks explained step by step.",
    category: "Programming",
    ...yt("SqcY0GlETPk"),
    views: 15200,
    daysAgo: 12,
  },
  {
    channel: "code",
    title: "React JS Crash Course for Beginners",
    description: "Build your first React app from scratch and understand how the component tree works.",
    category: "Programming",
    ...yt("Ke90Tje7VS0"),
    views: 48210,
    daysAgo: 40,
  },
  {
    channel: "learn",
    title: "JavaScript Full Course for Beginners",
    description: "Variables, functions, arrays, objects, ES6 and more in one long beginner-friendly course.",
    category: "Programming",
    ...yt("PkZNo7MFNFg"),
    views: 120400,
    daysAgo: 90,
  },
  {
    channel: "learn",
    title: "Node.js and Express.js Full Course",
    description: "Learn Node fundamentals, build REST APIs with Express and finish with a MERN project.",
    category: "Programming",
    ...yt("Oe421EPjeBE"),
    views: 86700,
    daysAgo: 25,
  },
  {
    channel: "learn",
    title: "Python for Absolute Beginners",
    description: "Start programming with Python: syntax, loops, functions and small projects.",
    category: "Education",
    ...yt("rfscVS0vtbw"),
    views: 230900,
    daysAgo: 300,
  },
  {
    channel: "learn",
    title: "SQL Tutorial: Databases Made Simple",
    description: "Tables, queries, joins and everything you need to work with relational databases.",
    category: "Technology",
    ...yt("HXV3zeQKqGY"),
    views: 64300,
    daysAgo: 150,
  },
  {
    channel: "learn",
    title: "HTML & CSS Full Course",
    description: "Build and style web pages from zero. Perfect before learning React.",
    category: "Education",
    ...yt("mU6anWqZJcc"),
    views: 51200,
    daysAgo: 60,
  },
  {
    channel: "melody",
    title: "Never Gonna Give You Up",
    description: "The classic 80s hit, remastered.",
    category: "Music",
    ...yt("dQw4w9WgXcQ"),
    views: 1540000,
    daysAgo: 7,
  },
  {
    channel: "melody",
    title: "Despacito",
    description: "One of the most-watched music videos of all time.",
    category: "Music",
    ...yt("kJQP7kiw5Fk"),
    views: 980000,
    daysAgo: 18,
  },
  {
    channel: "melody",
    title: "Gangnam Style",
    description: "The dance that took over the internet.",
    category: "Music",
    ...yt("9bZkp7q19f0"),
    views: 760000,
    daysAgo: 33,
  },
  {
    channel: "melody",
    title: "Shape of You",
    description: "Official music video.",
    category: "Music",
    ...yt("JGwWNGJdvx8"),
    views: 640000,
    daysAgo: 4,
  },
  {
    channel: "frames",
    title: "Big Buck Bunny (Open Movie)",
    description: "The Blender Foundation's open-source animated short film.",
    category: "Movies",
    ...yt("aqz-KE-bpKQ"),
    views: 33100,
    daysAgo: 200,
  },
  {
    channel: "frames",
    title: "Big Buck Bunny - 10 Second Clip",
    description: "A short MP4 clip played with the built-in HTML5 player.",
    category: "Movies",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnailUrl: local("thumbnails/bunny-clip.svg"),
    views: 2100,
    daysAgo: 2,
  },
  {
    channel: "frames",
    title: "Flower Blooming Time-lapse",
    description: "A flower opening up in a few seconds. Calm and relaxing.",
    category: "Nature",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    thumbnailUrl: local("thumbnails/flower.svg"),
    views: 4300,
    daysAgo: 9,
  },
  {
    channel: "frames",
    title: "Bear by the River",
    description: "Short wildlife clip of a bear walking along the river.",
    category: "Nature",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
    thumbnailUrl: local("thumbnails/bear.svg"),
    views: 3800,
    daysAgo: 15,
  },
];

// [videoTitle, userKey, text]
export const comments = [
  ["Learn React in 30 Minutes", "jane", "Great video! Very helpful."],
  ["Learn React in 30 Minutes", "alex", "Finally understood useState, thanks!"],
  ["React JS Crash Course for Beginners", "priya", "Clear and well paced."],
  ["Node.js and Express.js Full Course", "john", "The REST API section is gold."],
  ["Never Gonna Give You Up", "john", "Got me again."],
  ["Despacito", "alex", "Still a banger."],
  ["Flower Blooming Time-lapse", "jane", "So relaxing to watch."],
  ["Big Buck Bunny (Open Movie)", "alex", "A classic test video for every developer."],
];

// [videoTitle, [likers], [dislikers]]
export const reactions = [
  ["Learn React in 30 Minutes", ["jane", "alex", "priya"], []],
  ["Never Gonna Give You Up", ["john", "alex"], ["priya"]],
  ["Node.js and Express.js Full Course", ["john", "jane"], []],
  ["Flower Blooming Time-lapse", ["jane"], []],
];

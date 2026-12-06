import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { generateToken } from "../utils/token.js";
import { validateRegister, validateLogin, hasErrors } from "../utils/validators.js";

const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  channels: user.channels,
  subscriptions: user.subscriptions,
});

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { username = "", email = "", password = "" } = req.body;
  const errors = validateRegister({ username, email, password });
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  const [emailTaken, usernameTaken] = await Promise.all([
    User.findOne({ email: email.trim().toLowerCase() }),
    User.findOne({ username: username.trim() }),
  ]);
  if (emailTaken || usernameTaken) {
    const conflict = {};
    if (emailTaken) conflict.email = "An account with this email already exists";
    if (usernameTaken) conflict.username = "This username is already taken";
    return res.status(409).json({ message: "Account already exists", errors: conflict });
  }

  const user = await User.create({
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(username.trim())}`,
  });

  // Registration does not log the user in: the frontend redirects to /login.
  res.status(201).json({
    message: "Registration successful, please sign in",
    user: publicUser(user),
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email = "", password = "" } = req.body;
  const errors = validateLogin({ email, password });
  if (hasErrors(errors)) {
    return res.status(400).json({ message: "Please fix the highlighted fields", errors });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({
    message: "Signed in successfully",
    token: generateToken(user._id),
    user: publicUser(user),
  });
});

// GET /api/auth/me  (protected)
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    "channels",
    "channelName handle channelAvatar subscribers"
  );
  res.json({ user: publicUser(user) });
});

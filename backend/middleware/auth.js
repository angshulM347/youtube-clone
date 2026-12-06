import jwt from "jsonwebtoken";
import User from "../models/User.js";

const getToken = (req) => {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
};

// Requires a valid JWT. Attaches the user document to req.user.
export const protect = async (req, res, next) => {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ message: "Not authorised, please sign in" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User for this token no longer exists" });
    }
    req.user = user;
    next();
  } catch (_error) {
    return res.status(401).json({ message: "Session expired or invalid token, please sign in again" });
  }
};

// Attaches req.user when a valid token is present, but never blocks the request.
export const optionalAuth = async (req, _res, next) => {
  const token = getToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
  } catch (_error) {
    req.user = null;
  }
  next();
};

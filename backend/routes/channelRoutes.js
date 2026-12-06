import { Router } from "express";
import {
  createChannel,
  getChannel,
  updateChannel,
  toggleSubscribe,
} from "../controllers/channelController.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, createChannel);
router.get("/:id", optionalAuth, getChannel);
router.put("/:id", protect, updateChannel);
router.put("/:id/subscribe", protect, toggleSubscribe);

export default router;

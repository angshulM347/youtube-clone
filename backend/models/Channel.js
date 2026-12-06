import mongoose from "mongoose";

const channelSchema = new mongoose.Schema(
  {
    channelName: {
      type: String,
      required: [true, "Channel name is required"],
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    handle: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    channelBanner: {
      type: String,
      default: "",
    },
    channelAvatar: {
      type: String,
      default: "",
    },
    subscribers: {
      type: Number,
      default: 0,
      min: 0,
    },
    videos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Video" }],
  },
  { timestamps: true }
);

channelSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Channel = mongoose.model("Channel", channelSchema);
export default Channel;

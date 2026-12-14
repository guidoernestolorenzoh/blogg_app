const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ["new_post", "new_comment", "new_like"],
      default: "new_post",
    },
  },
  { timestamps: true },
);

notificationSchema.index({recipient: 1, createdAt: -1});
module.exports = mongoose.model("Notification", notificationSchema);

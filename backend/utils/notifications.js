const User = require("../models/User");
const Notification = require("../models/Notification");

const notifyFollowers = async (post) => {
  try {
    const authorId = post.author?._id || post.author;
    const author = await User.findById(authorId);
    const followers = author?.followers;

    if (!author || !followers?.length) return;
    const notifications = followers.map((followerId) => ({
      recipient: followerId,
      actor: author?._id,
      post: post?._id,
      type: "new_post",
    }));
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error(error);
  }
};

module.exports = { notifyFollowers };

const Comment = require("../models/Comment");
const Post = require("../models/Post");

const createComment = async (req, res) => {
  const { postId } = req.params;
  try {
    const user = req.user._id;
    const { message } = req.body;

    const postExists = await Post.findById(postId);
    if (!postExists)
      return res.status(404).json({ message: "El post no existe" });

    if (!message?.trim()) {
      return res
        .status(400)
        .json({ message: "Por favor, escriba un comentario" });
    }
    const comment = await Comment.create({
      message,
      parent: null,
      post: postId,
      user,
    });
    await comment.populate("user", "name avatar");
    await comment.populate("post", "title slug");

    await Post.findByIdAndUpdate(postId, { $inc: { comments: 1 } });

    res
      .status(201)
      .json({ message: "Comentario creado satisfactoriamente!", comment });
  } catch (error) {
    res.status(500).json({
      message: "Error al crear el comentario",
      error: error.message,
    });
  }
};

const getCommentsFromPost = async (req, res) => {
  const { postId } = req.params;
  try {
    const comments = await Comment.find({ post: postId, parent: null })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 })
      .lean();

    const commentsWithReplies = await Promise.all(
      comments.map(async (c) => {
        const replies = await Comment.find({ parent: c._id })
          .populate("user", "name avatar")
          .sort({ createdAt: 1 });
        return { ...c, replies };
      }),
    );

    res.status(200).json(commentsWithReplies);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener los comentarios",
      error: error.message,
    });
  }
};

const likeComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "No hay comment para mostrar" });
    }

    const userId = req.user._id;
    const alreadyLiked = (comment.likedBy || []).some(
      (id) => id.toString() === userId.toString(),
    );

    const update = alreadyLiked
      ? { $pull: { likedBy: userId }}
      : { $addToSet: { likedBy: userId }};

    const updated = await Comment.findByIdAndUpdate(req.params.commentId, update, {
      new: true,
    })
      .populate("user", "name avatar")
      .populate("post", "title slug");
    res.status(200).json(updated);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Comment no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al dar like", error: error.message });
  }
};

module.exports = {
  createComment,
  getCommentsFromPost,
  likeComment,
};

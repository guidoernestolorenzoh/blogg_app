const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Post = require("../models/Post");

const createComment = async (req, res) => {
  const { postId } = req.params;
  try {
    const user = req.user._id;
    const { parent, message } = req.body;

    let parentComment = null;
    if (parent) {
      parentComment = await Comment.findById(parent);
      if (!parentComment) {
        return res
          .status(404)
          .json({ message: "El comentario padre no existe" });
      }
      if (parentComment.post.toString() !== postId) {
        return res
          .status(400)
          .json({ message: "Ese comentario es de otro post" });
      }
    }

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
      parent: parent || null,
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
    const all = await Comment.find({ post: postId })
      .populate("user", "name avatar")
      .sort({ createdAt: 1 })
      .lean();

    const byId = {};
    all.forEach((c) => {
      byId[c._id.toString()] = { ...c, replies: [] };
    });

    const roots = [];
    all.forEach((c) => {
      if (!c.parent) {
        roots.push(byId[c._id.toString()]);
      } else if (byId[c.parent.toString()]) {
        byId[c.parent.toString()].replies.push(byId[c._id.toString()]);
      }
    });

    roots.sort((a, b) => b.createdAt - a.createdAt);
    res.status(200).json(roots);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener los comentarios",
      error: error.message,
    });
  }
};

const getMyReceivedComments = async (req, res) => {
  const authorId = req.user._id;
  try {
    const posts = await Post.find({ author: authorId }).select("_id");
    const postIds = posts.map((p) => p._id);

    const comments = await Comment.find({ post: { $in: postIds } })
      .populate("user", "name avatar")
      .populate("post", "title slug")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener los comentarios",
      error: error.message,
    });
  }
};

const updateComment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.commentId)) {
      return res.status(404).json({ message: "Comentario no encontrado" });
    }

    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Por favor, escriba un mensaje" });
    }

    const comment = await Comment.findById(req.params.commentId);
    if (!comment)
      return res.status(404).json({ message: "Comentario no encontrado" });

    if (
      comment.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para editar este comentario" });
    }

    const updateData = {
      message: message.trim(),
    };

    const updated = await Comment.findByIdAndUpdate(
      req.params.commentId,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    );

    await updated.populate("user", "name avatar bio title email");
    await updated.populate("post", "title");

    res.status(200).json({
      message: "Comment actualizado satisfactoriamente!",
      comment: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al actualizar el comentario",
      error: error.message,
    });
  }
};

const deleteComment = async (req, res) => {
  try {
    const existing = await Comment.findById(req.params.commentId);
    if (!existing)
      return res.status(404).json({ message: "Comment no encontrado" });
    if (
      existing.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para eliminar este comentario" });
    }

    // Buscar todos los comentarios de ese post
    const all = await Comment.find({ post: existing.post })
      .select("_id parent")
      .lean();

    // Armar el árbol de hijos
    const children = {};
    all.forEach((c) => {
      const parentId = c.parent?.toString();
      if (parentId) {
        children[parentId] = children[parentId] || [];
        children[parentId].push(c._id.toString());
      }
    });

    // Recorrer desde el padre y juntar todos los ids
    const idsToDelete = [req.params.commentId];
    for (let i = 0; i < idsToDelete.length; i++) {
      const childIds = children[idsToDelete[i]] || [];
      idsToDelete.push(...childIds);
    }

    await Comment.deleteMany({ _id: { $in: idsToDelete } });
    await Post.findByIdAndUpdate(existing.post, {
      $inc: { comments: -idsToDelete.length },
    });
    res
      .status(200)
      .json({ message: "Comentario eliminado satisfactoriamente" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Comment no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al eliminar el comment", error: error.message });
  }
};

const getAuthorReceivedComments = async (req, res) => {
  const { authorId } = req.params;
  try {
    const posts = await Post.find({ author: authorId }).select("_id");
    const postIds = posts.map((p) => p._id);

    const comments = await Comment.find({ post: { $in: postIds } })
      .populate("user", "name avatar")
      .populate("post", "title slug")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(comments);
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
      ? { $pull: { likedBy: userId } }
      : { $addToSet: { likedBy: userId } };

    const updated = await Comment.findByIdAndUpdate(
      req.params.commentId,
      update,
      {
        new: true,
      },
    )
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
  getMyReceivedComments,
  getAuthorReceivedComments,
  updateComment,
  deleteComment,
};

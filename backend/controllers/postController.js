const mongoose = require("mongoose");
const Post = require("../models/Post");
const Category = require("../models/Category");
const Comment = require("../models/Comment");
const { generarExcerpt, normalizeTags } = require("../utils/text");
const { notifyFollowers } = require("../utils/notifications");
const Notification = require("../models/Notification");
const User = require("../models/User");

const sinAcentos = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const createPost = async (req, res) => {
  try {
    const { title, content, category, status } = req.body;

    if (!category) {
      return res
        .status(400)
        .json({ message: "Por favor, seleccione una categoria" });
    }

    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
      return res.status(400).json({ message: "No existe ninguna categoria" });
    }

    const coverImage = req.file
      ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
      : "";

    const tags = normalizeTags(req.body.tags);
    const excerpt = generarExcerpt(content, 3);
    const post = await Post.create({
      title,
      content,
      excerpt,
      coverImage,
      category,
      status,
      tags,
      author: req.user._id,
    });
    await post.populate("author", "name avatar bio title email");
    await post.populate("category", "name slug");

    if (post.status === "published") {
      await notifyFollowers(post);
    }

    res.status(201).json({
      message: "Post creado satisfactoriamente!",
      post,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res
        .status(400)
        .json({ message: "La categoría seleccionada no es válida" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Ya existe un post con ese título" });
    }
    res
      .status(500)
      .json({ message: "Error al crear un nuevo post", error: error.message });
  }
};

const updatePost = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Post no encontrado" });
    }

    const { title, content, category, status } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({ message: "Por favor, rellene los campos" });
    }

    if (!category) {
      return res
        .status(400)
        .json({ message: "Por favor, seleccione una categoria" });
    }

    const existing = await Post.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Post no encontrado" });
    if (
      existing.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para editar este post" });
    }

    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
      return res.status(400).json({ message: "No existe ninguna categoria" });
    }

    const excerpt = generarExcerpt(content, 3);

    const updateData = {
      title: title.trim(),
      content: content.trim(),
      excerpt,
      category,
    };
    if (req.body.status !== undefined) {
      updateData.status = req.body.status;
    }
    if (req.body.tags !== undefined) {
      updateData.tags = normalizeTags(req.body.tags);
    }
    if (req.file) {
      updateData.coverImage = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    const post = await Post.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    await post.populate("author", "name avatar bio title email");
    await post.populate("category", "name slug");

    if (existing.status !== "published" && post.status === "published") {
      await notifyFollowers(post);
    }
    res.status(200).json({
      message: "Post actualizado satisfactoriamente!",
      post,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res
        .status(400)
        .json({ message: "La categoría seleccionada no es válida" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Ya existe un post con ese título" });
    }
    res
      .status(500)
      .json({ message: "Error al actualizar el post", error: error.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const existing = await Post.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Post no encontrado" });
    if (
      existing.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para eliminar este post" });
    }

    await Comment.deleteMany({ post: existing._id });
    await Notification.deleteMany({ post: existing._id });
    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Articulo eliminado satisfactoriamente" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al eliminar el post", error: error.message });
  }
};

const tagPosts = async (req, res) => {
  try {
    const tags = await Post.aggregate([
      { $match: { status: "published" } },
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: "$_id", count: 1 } },
    ]);
    return res.status(200).json(tags);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al obtener las etiquetas", error: error.message });
  }
};

const searchSuggestionPosts = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.status(200).json({ posts: [], authors: [], tags: [] });
    }

    const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = { $regex: safeQ, $options: "i" };

    const [posts, authors, allTags] = await Promise.all([
      Post.find({
        status: "published",
        $or: [{ title: regex }, { content: regex }, { tags: regex }],
      })
        .select("title coverImage author createdAt")
        .populate("author", "name avatar")
        .sort({ createdAt: -1 })
        .limit(5),
      User.find({ name: regex })
        .select("name avatar bio title")
        .limit(3),
      Post.aggregate([
        { $match: { status: "published" } },
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: "$_id", count: 1 } },
      ]),
    ]);

    const tags =  allTags
    .filter((t) => sinAcentos(t.name).includes(sinAcentos(q)))
    .slice(0, 5);

    return res.status(200).json({posts, authors, tags});
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al obtener sugerencias", error: error.message });
  }
};

const getPosts = async (req, res) => {
  const tag = req.query.tag?.toString().trim().toLowerCase();
  const filter = { status: "published" };
  if (tag) filter.tags = tag;

  try {
    if (!req.query.page || !req.query.limit) {
      const posts = await Post.find(filter)
        .populate("author", "name avatar bio title email followers")
        .populate("category", "name slug")
        .sort({ createdAt: -1 });
      return res.status(200).json(posts);
    }

    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;

    const total = await Post.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    const posts = await Post.find(filter)
      .populate("author", "name avatar bio title email followers")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    return res.status(200).json({ posts, totalPages, hasMore });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al obtener los posts", error: error.message });
  }
};

const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "name avatar bio title email")
      .populate("category", "name slug");

    if (!post) {
      return res.status(404).json({ message: "No hay post para mostrar" });
    }

    if (post.status === "draft") {
      const isOwner =
        req.user && post.author._id.toString() === req.user._id.toString();
      const isAdmin = req.user && req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res.status(404).json({ message: "No hay post para mostrar" });
      }
    }

    res.status(200).json(post);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al obtener el post", error: error.message });
  }
};

const getMyPosts = async (req, res) => {
  try {
    if (!req.query.page || !req.query.limit) {
      const posts = await Post.find({ author: req.user._id })
        .populate("author", "name avatar bio title email")
        .populate("category", "name slug")
        .sort({ createdAt: -1 });
      return res.status(200).json(posts);
    }

    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;

    const total = await Post.countDocuments({ author: req.user._id });
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    const posts = await Post.find({ author: req.user._id })
      .populate("author", "name avatar bio title email")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    return res.status(200).json({ posts, totalPages, hasMore });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al obtener los posts", error: error.message });
  }
};

const publishPost = async (req, res) => {
  try {
    const existing = await Post.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Post no encontrado" });
    if (
      existing.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para editar este post" });
    }
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { status: "published" },
      { new: true, runValidators: true },
    )
      .populate("author", "name avatar bio title")
      .populate("category", "name slug");

    if (!post) {
      return res.status(404).json({ message: "No hay post para mostrar" });
    }

    if (existing.status !== "published") {
      await notifyFollowers(post);
    }

    res.status(200).json(post);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al obtener el post", error: error.message });
  }
};

const searchPosts = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.status(400).json({ message: "Escribe algo para buscar" });
    }

    const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const posts = await Post.find({
      status: "published",
      $or: [
        { title: { $regex: safeQ, $options: "i" } },
        { content: { $regex: safeQ, $options: "i" } },
      ],
    })
      .populate("author", "name avatar bio title email")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json(posts);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al buscar posts", error: error.message });
  }
};

const sharePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { shares: 1 } },
      { new: true },
    )
      .populate("author", "name avatar bio title")
      .populate("category", "name slug");

    if (!post) {
      return res.status(404).json({ message: "No hay post para mostrar" });
    }

    res.status(200).json(post);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al obtener el post", error: error.message });
  }
};

const relatedContent = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post no encontrado" });
    }

    let postRelated = await Post.find({
      _id: { $ne: post._id },
      status: "published",
      $or: [{ category: post.category }, { tags: { $in: post.tags } }],
    })
      .populate("author", "name avatar bio title")
      .populate("category", "name slug")
      .sort({ views: -1 })
      .limit(3);

    if (postRelated.length < 3) {
      const fill = await Post.find({
        _id: { $ne: post._id, $nin: postRelated.map((p) => p._id) },
        status: "published",
      })
        .populate("author", "name avatar bio title")
        .populate("category", "name slug")
        .sort({ views: -1 })
        .limit(3 - postRelated.length);

      postRelated = [...postRelated, ...fill];
    }

    res.status(200).json(postRelated);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Post no encontrado" });
    }
    res
      .status(500)
      .json({ message: "Error al obtener el post", error: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  searchPosts,
  publishPost,
  updatePost,
  getMyPosts,
  sharePost,
  searchSuggestionPosts,
  tagPosts,
  relatedContent,
  deletePost,
};

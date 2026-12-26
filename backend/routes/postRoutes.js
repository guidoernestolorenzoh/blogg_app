const express = require("express");
const { createPost, getPosts, getPostById, searchPosts, updatePost, getMyPosts, searchSuggestionPosts, tagPosts, publishPost, sharePost, relatedContent, deletePost } = require("../controllers/postController");
const { protect, optionalAuth } = require("../middleware/auth");
const { authorize } = require("../middleware/authorize");
const {storage, fileFilter} = require('../config/multer');
const multer = require('multer');
const { incrementViews } = require("../controllers/incrementViewController");
const { likePost } = require("../controllers/likePostController");

const router = express.Router();

const uploads = multer({ storage, limits: { fileSize: 5120000 },fileFilter });


router.post('/', protect, authorize("writer", "admin"), uploads.single("coverImage"), createPost);
router.get('/', getPosts);
router.get('/search', searchPosts);
router.get('/search-suggestions', searchSuggestionPosts);
router.get('/tags', tagPosts);
router.get('/mine', protect, getMyPosts);
router.patch('/:id/publish', protect, authorize("writer", "admin"), publishPost);
router.get('/:id', optionalAuth, getPostById);
router.put('/:id', protect, authorize("writer", "admin"), uploads.single("coverImage"), updatePost);
router.delete('/:id', protect, authorize("writer", "admin"), deletePost);
router.get('/:id/related', relatedContent);
router.post('/:id/view', incrementViews);
router.post('/:id/share', sharePost);
router.post('/:id/like', protect, likePost);


  

module.exports = router;


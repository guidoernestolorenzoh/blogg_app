const express = require("express");
const {createComment, getCommentsFromPost, likeComment} = require("../controllers/commentController");
const { protect } = require("../middleware/auth");


const router = express.Router();

router.post('/post/:postId', protect, createComment);
router.get('/post/:postId', getCommentsFromPost);
router.post('/:commentId/like', protect, likeComment);

module.exports = router;

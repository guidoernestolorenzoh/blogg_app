const express = require("express");
const {createComment, getCommentsFromPost, likeComment, getMyReceivedComments, getAuthorReceivedComments, updateComment, deleteComment} = require("../controllers/commentController");
const { protect, authorize } = require("../middleware/auth");


const router = express.Router();

router.post('/post/:postId', protect, createComment);
router.get('/post/:postId', getCommentsFromPost);
router.put('/:commentId', protect, updateComment);
router.delete('/:commentId', protect, deleteComment);
router.get('/received', protect, getMyReceivedComments);
router.get('/author/:authorId/received', getAuthorReceivedComments);
router.post('/:commentId/like', protect, likeComment);

module.exports = router;

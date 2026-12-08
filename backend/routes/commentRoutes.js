const express = require("express");
const {createComment, getCommentsFromPost, likeComment, getMyReceivedComments, getAuthorReceivedComments} = require("../controllers/commentController");
const { protect } = require("../middleware/auth");


const router = express.Router();

router.post('/post/:postId', protect, createComment);
router.get('/post/:postId', getCommentsFromPost);
router.get('/received', protect, getMyReceivedComments);
router.get('/author/:authorId/received', getAuthorReceivedComments);
router.post('/:commentId/like', protect, likeComment);

module.exports = router;

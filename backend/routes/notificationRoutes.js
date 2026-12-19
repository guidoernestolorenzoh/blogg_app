const express = require("express");
const {getMyNotifications, markAllAsRead, markAsRead, deleteReadNotifications } = require("../controllers/notificationController");
const { protect } = require("../middleware/auth");


const router = express.Router();

router.get('/', protect, getMyNotifications);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markAsRead);
router.delete('/read', protect, deleteReadNotifications);

module.exports = router;

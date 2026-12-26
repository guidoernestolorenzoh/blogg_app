const express = require("express");
const { register, login, getMe, uploadAvatar, updateProfile, googleLogin, forgotPassword, resetPassword, toggleFollow, changePassword, getAuthorProfile} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const {storage, fileFilter} = require('../config/multer');
const multer = require('multer');


const router = express.Router();
const uploads = multer({ storage, limits: { fileSize: 5120000 },fileFilter });


router.post('/register', register);
router.post('/login', login);
router.patch('/reset-password/:token', resetPassword);
router.post('/forgot-password', forgotPassword);
router.post('/google', googleLogin);
router.patch('/change-password', protect, changePassword);
router.post('/:id/follow', protect, toggleFollow)
router.get('/author/:id', getAuthorProfile);
router.get('/me', protect, getMe)
router.put("/avatar", protect, uploads.single("avatar"), uploadAvatar);
router.put("/profile", protect, updateProfile);


  

module.exports = router;


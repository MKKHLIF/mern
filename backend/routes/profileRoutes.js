const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  getProfileByUserId
} = require('../controllers/profileController');
const { protect } = require('../middlewares/authMiddleware');

// Routes protégées pour la gestion du profil 1:1
router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.get('/user/:userId', protect, getProfileByUserId);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updatePassword,
  getAllUsers,
  updateUserRole,
  deleteUser
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Routes publiques d'authentification
router.post('/register', registerUser);
router.post('/login', loginUser);

// Routes privées protégées par le middleware sentinelle protect (JWT)
router.get('/profile', protect, getUserProfile);
router.put('/update-password', protect, updatePassword);

// Routes réservées aux administrateurs (JWT valide + rôle admin)
router.get('/', protect, adminOnly, getAllUsers);
router.put('/:id/role', protect, adminOnly, updateUserRole);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getAllProjects,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  joinProject,
  leaveProject
} = require('../controllers/projectController');
const { protect } = require('../middlewares/authMiddleware');

// Routes de lecture publiques et personnelles
router.get('/', getAllProjects);
// Déclarée avant '/:id' pour éviter qu'Express n'interprète 'my-projects' comme un ID
router.get('/my-projects', protect, getMyProjects);
router.get('/:id', getProjectById);

// Routes d'écriture protégées par JWT
router.post('/', protect, createProject);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);

// Routes Many-to-Many (rejoindre ou quitter l'équipe d'un projet)
router.post('/:id/join', protect, joinProject);
router.post('/:id/leave', protect, leaveProject);

module.exports = router;

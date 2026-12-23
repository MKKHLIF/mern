const express = require('express');
const router = express.Router();
const {
  getTasksByProject,
  getAllTasks,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');
const { protect } = require('../middlewares/authMiddleware');

// Lecture des tâches d'un projet
router.get('/project/:projectId', getTasksByProject);
router.get('/', protect, getAllTasks);

// Opérations d'écriture protégées par JWT
router.post('/', protect, createTask);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;

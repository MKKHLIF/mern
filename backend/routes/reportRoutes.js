const express = require('express');
const router = express.Router();
const {
  getReportsByProject,
  createReport,
  deleteReport
} = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');

// Lecture publique des comptes-rendus d'un projet
router.get('/project/:projectId', getReportsByProject);

// Création et suppression protégées par JWT
router.post('/', protect, createReport);
router.delete('/:id', protect, deleteReport);

module.exports = router;

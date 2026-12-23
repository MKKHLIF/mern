const Report = require('../models/reportModel');
const Project = require('../models/projectModel');

// GET /api/reports/project/:projectId (Comptes-rendus d'avancement d'un projet)
const getReportsByProject = async (req, res) => {
  try {
    const reports = await Report.find({ project: req.params.projectId })
      .populate('author', 'name email role')
      .populate('project', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

// POST /api/reports (Publier un compte-rendu d'avancement)
const createReport = async (req, res) => {
  try {
    const { title, content, progress, projectId } = req.body;

    if (!title || !content || !projectId) {
      return res.status(400).json({
        message: 'Le titre, le contenu et le projet (projectId) sont obligatoires'
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    const newReport = await Report.create({
      title,
      content,
      progress: Number(progress) || 0,
      project: projectId,
      author: req.user._id
    });

    const populated = await Report.findById(newReport._id)
      .populate('author', 'name email role')
      .populate('project', 'title');

    res.status(201).json(populated);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/reports/:id (Supprimer un rapport : auteur ou admin uniquement)
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Rapport introuvable' });
    }

    if (
      report.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: "Accès interdit : vous n'êtes pas l'auteur de ce rapport"
      });
    }

    await Report.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Rapport supprimé avec succès', id: req.params.id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de rapport invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getReportsByProject,
  createReport,
  deleteReport
};

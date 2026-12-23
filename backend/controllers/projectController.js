const Project = require('../models/projectModel');
const User = require('../models/userModel');
const Task = require('../models/taskModel');
const Report = require('../models/reportModel');

// GET /api/projects (Liste publique des projets avec filtre optionnel ?status=...)
const getAllProjects = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'Tous') {
      filter.status = req.query.status;
    }

    const projects = await Project.find(filter)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/projects/my-projects (Projets dont l'utilisateur connecté est membre ou créateur)
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ members: req.user._id }, { createdBy: req.user._id }]
    })
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/projects/:id (Détail d'un projet avec ses membres peuplés via .populate())
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    res.status(200).json(project);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide (ObjectId attendu)' });
    }
    res.status(500).json({ message: err.message });
  }
};

// POST /api/projects (Création protégée par JWT)
const createProject = async (req, res) => {
  try {
    const { title, description, status, deadline } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Le titre et la description sont obligatoires' });
    }

    const newProject = await Project.create({
      title,
      description,
      status: status || 'En cours',
      deadline: deadline || null,
      createdBy: req.user._id,
      members: [req.user._id] // Le créateur devient automatiquement membre du projet
    });

    // Synchronisation de la relation Many-to-Many côté User
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { projects: newProject._id }
    });

    const populated = await Project.findById(newProject._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.status(201).json(populated);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/projects/:id (Modification réservée au créateur ou à l'admin)
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    if (
      project.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Accès interdit : seul le créateur ou un administrateur peut modifier ce projet'
      });
    }

    project.title = req.body.title || project.title;
    project.description = req.body.description || project.description;
    if (req.body.status) project.status = req.body.status;
    if (req.body.deadline !== undefined) project.deadline = req.body.deadline;

    await project.save();

    const populated = await Project.findById(project._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.status(200).json(populated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/projects/:id (Suppression réservée au créateur ou à l'admin)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    if (
      project.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Accès interdit : seul le créateur ou un administrateur peut supprimer ce projet'
      });
    }

    // Nettoyage des tâches, rapports et références Many-to-Many associés
    await Task.deleteMany({ project: project._id });
    await Report.deleteMany({ project: project._id });
    await User.updateMany(
      { projects: project._id },
      { $pull: { projects: project._id } }
    );
    await Project.findByIdAndDelete(project._id);

    res.status(200).json({ message: 'Projet supprimé avec succès', id: req.params.id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

// POST /api/projects/:id/join (Rejoindre un projet - Relation Many-to-Many)
const joinProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: req.user._id } },
      { new: true }
    )
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { projects: project._id }
    });

    res.status(200).json(project);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

// POST /api/projects/:id/leave (Quitter un projet - Relation Many-to-Many)
const leaveProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Projet introuvable' });
    }

    if (project.createdBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Le créateur ne peut pas quitter son propre projet'
      });
    }

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { $pull: { members: req.user._id } },
      { new: true }
    )
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { projects: project._id }
    });

    res.status(200).json(updated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllProjects,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  joinProject,
  leaveProject
};

const Task = require('../models/taskModel');
const Project = require('../models/projectModel');

// GET /api/tasks/project/:projectId (Toutes les tâches d'un projet - Relation 1:N)
const getTasksByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email')
      .populate('project', 'title status')
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de projet invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/tasks (Toutes les tâches avec filtre optionnel ?status=...)
const getAllTasks = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('project', 'title status')
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/tasks (Créer une tâche liée à un projet)
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, projectId, assignedTo } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({
        message: 'Le titre de la tâche et le projet associé (projectId) sont obligatoires'
      });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Projet associé introuvable' });
    }

    const newTask = await Task.create({
      title,
      description,
      status: status || 'À faire',
      priority: priority || 'Moyenne',
      project: projectId,
      assignedTo: assignedTo || req.user._id
    });

    const populated = await Task.findById(newTask._id)
      .populate('assignedTo', 'name email')
      .populate('project', 'title status');

    res.status(201).json(populated);
  } catch (err) {
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/tasks/:id (Mettre à jour une tâche, ex : changer son statut)
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
        priority: req.body.priority,
        assignedTo: req.body.assignedTo
      },
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email')
      .populate('project', 'title status');

    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable' });
    }

    res.status(200).json(task);
  } catch (err) {
    if (err.name === 'CastError' || err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/tasks/:id (Supprimer une tâche)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable' });
    }

    res.status(200).json({ message: 'Tâche supprimée avec succès', id: req.params.id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Identifiant de tâche invalide' });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getTasksByProject,
  getAllTasks,
  createTask,
  updateTask,
  deleteTask
};

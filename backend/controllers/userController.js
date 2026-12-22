const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Profile = require('../models/profileModel');
const Project = require('../models/projectModel');
const { estNonVide, estEmailValide } = require('../utils/validators');

// Génère un jeton JWT valide pendant 24 heures
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });
};

// POST /api/users/register (Inscription publique)
const registerUser = async (req, res) => {
  try {
    const { name, email, password, age } = req.body;

    if (!estNonVide(name) || !estEmailValide(email) || !estNonVide(password)) {
      return res.status(400).json({
        message: 'Le nom, un email valide et un mot de passe sont obligatoires'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 6 caractères'
      });
    }

    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // Hachage sécurisé du mot de passe avec bcrypt (sel aléatoire 10 tours)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Défense contre l'élévation de privilèges : rôle forcé à 'user' à l'inscription
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      age,
      role: 'user'
    });

    // Création automatique du profil 1:1 associé au nouvel utilisateur
    await Profile.create({
      user: user._id,
      poste: 'Membre de l\'équipe',
      departement: 'Développement'
    });

    const userPayload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.status(201).json({
      token: generateToken(user._id, user.role),
      user: userPayload
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// POST /api/users/login (Connexion)
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    const userPayload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    res.status(200).json({
      token: generateToken(user._id, user.role),
      user: userPayload
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/profile (Profil de l'utilisateur connecté)
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('projects', 'title status deadline');

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/update-password (Modification sécurisée du mot de passe)
const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "L'ancien et le nouveau mot de passe sont obligatoires"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'Le nouveau mot de passe doit contenir au moins 6 caractères'
      });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Ancien mot de passe incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: 'Mot de passe mis à jour avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users (Admin uniquement : liste des utilisateurs)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('projects', 'title status')
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:id/role (Admin uniquement : changer le rôle d'un utilisateur)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide (user ou admin attendu)' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    res.status(200).json({ message: 'Rôle mis à jour', user });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: "Format d'identifiant utilisateur invalide" });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/users/:id (Admin uniquement : supprimer un utilisateur avec intégrité référentielle)
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Impossible de supprimer votre propre compte administrateur'
      });
    }

    // Garde d'intégrité référentielle (Séance 3)
    const projetActif = await Project.findOne({ createdBy: req.params.id });
    if (projetActif) {
      return res.status(400).json({
        message: 'Impossible de supprimer un utilisateur qui est créateur de projets actifs'
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    // Nettoyage du profil 1:1 et retrait des tableaux members des projets
    await Profile.findOneAndDelete({ user: req.params.id });
    await Project.updateMany(
      { members: req.params.id },
      { $pull: { members: req.params.id } }
    );

    res.status(200).json({ message: 'Utilisateur supprimé avec succès', id: req.params.id });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: "Format d'identifiant utilisateur invalide" });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updatePassword,
  getAllUsers,
  updateUserRole,
  deleteUser
};

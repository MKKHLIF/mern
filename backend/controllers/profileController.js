const Profile = require('../models/profileModel');
const { estTelephoneValide } = require('../utils/validators');

// GET /api/profiles/me (Récupérer son propre profil 1:1)
const getMyProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id }).populate(
      'user',
      'name email role age'
    );

    // Si le profil n'existe pas encore, on le crée automatiquement
    if (!profile) {
      const created = await Profile.create({ user: req.user._id });
      profile = await created.populate('user', 'name email role age');
    }

    res.status(200).json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/profiles/me (Mettre à jour son profil 1:1)
const updateMyProfile = async (req, res) => {
  try {
    const { bio, poste, telephone, departement } = req.body;

    if (telephone && !estTelephoneValide(telephone)) {
      return res.status(400).json({
        message: 'Le numéro de téléphone doit contenir exactement 8 chiffres'
      });
    }

    const updateData = {
      bio: bio !== undefined ? bio : '',
      poste: poste || 'Développeur Full-Stack',
      departement: departement || 'Ingénierie'
    };

    if (telephone) {
      updateData.telephone = telephone.trim();
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name email role age');

    res.status(200).json(profile);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

// GET /api/profiles/user/:userId (Consulter le profil d'un collègue)
const getProfileByUserId = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId }).populate(
      'user',
      'name email role'
    );

    if (!profile) {
      return res.status(404).json({ message: 'Profil introuvable pour cet utilisateur' });
    }

    res.status(200).json(profile);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: "Format d'identifiant invalide" });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getProfileByUserId
};

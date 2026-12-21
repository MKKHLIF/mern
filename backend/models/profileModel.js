const mongoose = require('mongoose');

// Modèle 2 : Profil professionnel (Relation 1:1 avec User)
const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true // Garantit la relation 1:1 (un seul profil par utilisateur)
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [250, 'La biographie ne peut pas dépasser 250 caractères'],
      default: ''
    },
    poste: {
      type: String,
      trim: true,
      default: 'Développeur Full-Stack'
    },
    telephone: {
      type: String,
      trim: true,
      match: [/^\d{8}$/, 'Le numéro de téléphone doit contenir exactement 8 chiffres']
    },
    departement: {
      type: String,
      trim: true,
      default: 'Ingénierie'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est obligatoire'],
      trim: true
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Format email invalide (ex: nom@domaine.com)']
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est obligatoire'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères']
    },
    role: {
      type: String,
      enum: {
        values: ['user', 'admin'],
        message: '{VALUE} ne correspond pas à un rôle autorisé'
      },
      default: 'user'
    },
    age: {
      type: Number,
      min: [16, "L'âge minimum est de 16 ans"],
      max: [100, "L'âge maximum est de 100 ans"]
    },
    // Relation Many-to-Many (N:N) : un utilisateur peut participer à plusieurs projets
    projects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

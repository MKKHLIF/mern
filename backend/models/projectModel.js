const mongoose = require('mongoose');

// Modèle 3 : Projet (Relation Many-to-Many N:N avec User via le tableau members)
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre du projet est obligatoire'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'La description du projet est obligatoire'],
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: ['En cours', 'Terminé', 'En pause'],
        message: '{VALUE} ne correspond pas à un statut de projet valide'
      },
      default: 'En cours'
    },
    deadline: {
      type: Date
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    // Relation Many-to-Many (N:N) : un projet contient plusieurs membres
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);

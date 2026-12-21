const mongoose = require('mongoose');

// Modèle 5 : Rapport d'avancement (Interaction d'un membre sur un projet)
const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre du rapport est obligatoire'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Le contenu du rapport est obligatoire'],
      trim: true
    },
    progress: {
      type: Number,
      min: [0, "L'avancement ne peut pas être inférieur à 0 %"],
      max: [100, "L'avancement ne peut pas dépasser 100 %"],
      default: 0
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Le projet associé est obligatoire']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "L'auteur du rapport est obligatoire"]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);

const mongoose = require('mongoose');

// Modèle 4 : Tâche liée à un projet (Relation 1:N : un projet a plusieurs tâches)
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre de la tâche est obligatoire'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: ['À faire', 'En cours', 'Terminée'],
        message: '{VALUE} ne correspond pas à un statut de tâche valide'
      },
      default: 'À faire'
    },
    priority: {
      type: String,
      enum: {
        values: ['Basse', 'Moyenne', 'Haute'],
        message: '{VALUE} ne correspond pas à une priorité valide'
      },
      default: 'Moyenne'
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Le projet associé est obligatoire']
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);

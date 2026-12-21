const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('La variable MONGODB_URI est manquante dans le fichier .env');
  }

  await mongoose.connect(uri, {
    autoIndex: true
  });

  console.log('Connexion à MongoDB Atlas établie avec succès !');
}

module.exports = connectDB;

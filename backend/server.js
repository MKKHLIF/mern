const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Importation des routeurs modulaires (Architecture SoC)
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Chargement des variables d'environnement (.env)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configuration CORS dynamique (localhost en dev + domaine Vercel en production)
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origine bloquée par la politique CORS_ORIGINS'));
    }
  })
);

// Middleware pour lire les corps de requêtes JSON (req.body)
app.use(express.json());

// Route d'accueil et sonde de santé pour Render (/api/health)
app.get('/', (req, res) => {
  res.json({ message: 'API PolyProjects (MERN Stack) opérationnelle' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'PolyProjects API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Montage des 5 routeurs modulaires
app.use('/api/users', userRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reports', reportRoutes);

// Connexion asynchrone à MongoDB Atlas avant de démarrer le serveur HTTP
(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Serveur PolyProjects en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur critique au démarrage du serveur :', err.message);
    process.exit(1);
  }
})();

const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// 1. Middleware sentinelle : vérifie la validité du jeton JWT (Bearer <token>)
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // On injecte l'utilisateur authentifié (sans son mot de passe) dans req.user
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Non autorisé, utilisateur introuvable' });
      }

      return next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Session expirée, veuillez vous reconnecter' });
      }
      return res.status(401).json({ message: 'Non autorisé, jeton invalide' });
    }
  }

  return res.status(401).json({ message: 'Non autorisé, aucun jeton fourni' });
};

// 2. Contrôle d'accès basé sur les rôles (RBAC) : réservé aux administrateurs
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    message: 'Accès refusé : privilèges administrateur requis'
  });
};

module.exports = { protect, adminOnly };

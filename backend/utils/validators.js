// Fonctions utilitaires de validation réutilisables (Séance 2)

const estNonVide = (chaine) => {
  return typeof chaine === 'string' && chaine.trim().length > 0;
};

const estEmailValide = (email) => {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

const estTelephoneValide = (telephone) => {
  return typeof telephone === 'string' && /^\d{8}$/.test(telephone.trim());
};

module.exports = {
  estNonVide,
  estEmailValide,
  estTelephoneValide
};

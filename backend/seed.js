// Script d'initialisation de données de démonstration (à lancer avec : npm run seed)
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/userModel');
const Profile = require('./models/profileModel');
const Project = require('./models/projectModel');
const Task = require('./models/taskModel');
const Report = require('./models/reportModel');

dotenv.config();

async function seedDatabase() {
  try {
    await connectDB(process.env.MONGODB_URI);

    // Nettoyage des collections avant insertion
    await Promise.all([
      User.deleteMany(),
      Profile.deleteMany(),
      Project.deleteMany(),
      Task.deleteMany(),
      Report.deleteMany()
    ]);

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin2026', salt);
    const userPassword = await bcrypt.hash('mern2026', salt);

    // 1. Création de 3 utilisateurs (1 admin + 2 membres)
    const admin = await User.create({
      name: 'Sami Ben Ali',
      email: 'admin@polyprojects.tn',
      password: adminPassword,
      role: 'admin',
      age: 29
    });

    const aya = await User.create({
      name: 'Aya Trabelsi',
      email: 'aya@polyprojects.tn',
      password: userPassword,
      role: 'user',
      age: 23
    });

    const youssef = await User.create({
      name: 'Youssef Gharbi',
      email: 'youssef@polyprojects.tn',
      password: userPassword,
      role: 'user',
      age: 24
    });

    // 2. Création des profils 1:1
    await Profile.create([
      {
        user: admin._id,
        poste: 'Chef de Projet Technique',
        departement: 'Direction Technique',
        telephone: '55123456',
        bio: 'Coordination des équipes MERN et suivi qualité des livrables.'
      },
      {
        user: aya._id,
        poste: 'Développeuse Front-End React',
        departement: 'Ingénierie Web',
        telephone: '22987654',
        bio: 'Passionnée par React, Redux Toolkit et les interfaces accessibles.'
      },
      {
        user: youssef._id,
        poste: 'Développeur Back-End Node.js',
        departement: 'Ingénierie Web',
        telephone: '98456123',
        bio: 'Spécialisé en APIs REST Express, MongoDB et sécurité JWT.'
      }
    ]);

    // 3. Création de 3 projets (Relation Many-to-Many avec User)
    const projet1 = await Project.create({
      title: 'Refonte Portail Client PME',
      description:
        'Développement complet du portail client en stack MERN avec authentification JWT et tableau de bord temps réel.',
      status: 'En cours',
      deadline: new Date('2026-06-30'),
      createdBy: admin._id,
      members: [admin._id, aya._id, youssef._id]
    });

    const projet2 = await Project.create({
      title: 'API Gestion de Stocks & Commandes',
      description:
        'Mise en place des endpoints REST sécurisés pour le suivi des fournisseurs et des bons de commande.',
      status: 'En cours',
      deadline: new Date('2026-07-15'),
      createdBy: youssef._id,
      members: [youssef._id, admin._id]
    });

    const projet3 = await Project.create({
      title: 'Application Mobile Suivi Congés',
      description:
        'Portail interne pour la demande et la validation des congés par les responsables RH.',
      status: 'Terminé',
      deadline: new Date('2026-04-10'),
      createdBy: aya._id,
      members: [aya._id, admin._id]
    });

    // Synchronisation côté User (N:N)
    await User.findByIdAndUpdate(admin._id, {
      projects: [projet1._id, projet2._id, projet3._id]
    });
    await User.findByIdAndUpdate(aya._id, {
      projects: [projet1._id, projet3._id]
    });
    await User.findByIdAndUpdate(youssef._id, {
      projects: [projet1._id, projet2._id]
    });

    // 4. Création des tâches (Relation 1:N avec Project)
    await Task.create([
      {
        title: 'Configurer les modèles Mongoose et .populate()',
        description: 'Créer les 5 schémas et valider les relations 1:1, 1:N et N:N.',
        status: 'Terminée',
        priority: 'Haute',
        project: projet1._id,
        assignedTo: youssef._id
      },
      {
        title: 'Intégrer Redux Toolkit et intercepteur Axios',
        description: 'Gérer la session JWT dans authSlice et injecter le header Bearer.',
        status: 'En cours',
        priority: 'Haute',
        project: projet1._id,
        assignedTo: aya._id
      },
      {
        title: 'Déployer le Back-End sur Render et Front-End sur Vercel',
        description: 'Configurer les variables d environnement et CORS_ORIGINS.',
        status: 'À faire',
        priority: 'Moyenne',
        project: projet1._id,
        assignedTo: admin._id
      },
      {
        title: 'Rédiger les validations de stock minimum',
        description: 'Bloquer toute commande dépassant la quantité disponible.',
        status: 'En cours',
        priority: 'Moyenne',
        project: projet2._id,
        assignedTo: youssef._id
      }
    ]);

    // 5. Création des comptes-rendus d'avancement (Interaction)
    await Report.create([
      {
        title: 'Avancement Sprint 1 — Base de données & Sécurité',
        content:
          'Les 5 modèles Mongoose sont en place sur Atlas. Les tests Postman sur register, login et protect sont validés à 100 %.',
        progress: 65,
        project: projet1._id,
        author: youssef._id
      },
      {
        title: 'Point Front-End — Navigation SPA & Thème Sombre',
        content:
          'Le routage avec React Router v6, le ThemeContext et les pages principales fonctionnent sans rechargement.',
        progress: 80,
        project: projet1._id,
        author: aya._id
      }
    ]);

    console.log('Données de démonstration insérées avec succès !');
    console.log('Compte Admin  : admin@polyprojects.tn / admin2026');
    console.log('Compte Membre : aya@polyprojects.tn / mern2026');
    process.exit(0);
  } catch (err) {
    console.error('Erreur lors du seed :', err.message);
    process.exit(1);
  }
}

seedDatabase();

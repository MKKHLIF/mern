# PolyProjects — Plateforme de Gestion de Projets & Équipes (MERN Stack)

Application web complète réalisée dans le cadre du **Projet MERN Stack 2025–2026** (École Polytechnique de Sousse — Département Informatique).

**Thème choisi :** Gestion d'Entreprise / PME — Gestion de projets, d'équipes, de tâches et de comptes-rendus d'avancement.

---

## Liens de Déploiement (à compléter après mise en ligne)

- **Front-End (Vercel) :** `https://votre-projet.vercel.app`
- **API Back-End (Render) :** `https://votre-api.onrender.com`
- **Sonde de santé API :** `https://votre-api.onrender.com/api/health`

---

## Architecture du Projet

```
polyprojects-mern/
├── backend/                   # API REST Express + MongoDB/Mongoose (Architecture SoC)
│   ├── config/db.js           # Connexion asynchrone à MongoDB Atlas
│   ├── models/                # 5 modèles Mongoose (User, Profile, Project, Task, Report)
│   ├── middlewares/           # protect (JWT Bearer) et adminOnly (RBAC)
│   ├── controllers/           # Logique métier asynchrone (async/await + .populate())
│   ├── routes/                # Routeurs modulaires (express.Router())
│   ├── utils/validators.js    # Fonctions de validation réutilisables
│   ├── seed.js                # Script d'insertion de données de démonstration
│   └── server.js              # Point d'entrée Express, CORS dynamique & /api/health
└── frontend/                  # SPA React + Vite
    ├── vercel.json            # Rewrite SPA pour éviter les 404 sur F5
    └── src/
        ├── context/           # ThemeContext (Mode Clair / Sombre persisté)
        ├── redux/             # Redux Toolkit (store, authSlice, uiSlice)
        ├── services/api.js    # Instance Axios + intercepteurs Bearer & 401
        ├── layouts/           # RootLayout (<Navbar />, <Outlet />, <Footer />)
        ├── components/        # Navbar, Footer, ProjectCard, ProtectedRoute, NotificationToast
        └── pages/             # Home, Login, Register, ProjectList, ProjectDetail, ProjectCreate, Profile, AdminPanel, NotFound
```

---

## Les 5 Modèles Mongoose & Relations

| # | Modèle | Rôle & Champs principaux | Relation |
|---|---|---|---|
| 1 | **User** | `name`, `email`, `password` (haché bcrypt), `role` (`user` / `admin`), `age`, `projects` | N:N avec `Project` |
| 2 | **Profile** | `user` (unique), `bio`, `poste`, `telephone` (8 chiffres), `departement` | **1:1** avec `User` |
| 3 | **Project** | `title`, `description`, `status`, `deadline`, `createdBy`, `members: [ObjectId]` | **N:N** avec `User` |
| 4 | **Task** | `title`, `description`, `status`, `priority`, `project`, `assignedTo` | **1:N** avec `Project` |
| 5 | **Report** | `title`, `content`, `progress` (0–100 %), `project`, `author` | **Interaction** (`Project` + `User`) |

Toutes les relations sont résolues dynamiquement côté contrôleurs à l'aide de `.populate()`.

---

## Principaux Endpoints de l'API

### Utilisateurs & Authentification (`/api/users`)
- `POST /api/users/register` — Inscription (hachage `bcryptjs`, création du profil 1:1, retour JWT)
- `POST /api/users/login` — Connexion (`bcrypt.compare`, retour JWT)
- `GET /api/users/profile` — Profil de l'utilisateur connecté (`protect`)
- `PUT /api/users/update-password` — Modification du mot de passe (`protect`)
- `GET /api/users` — Liste de tous les utilisateurs (`protect`, `adminOnly`)
- `PUT /api/users/:id/role` — Promouvoir/rétrograder un utilisateur (`protect`, `adminOnly`)
- `DELETE /api/users/:id` — Supprimer un utilisateur avec garde d'intégrité (`protect`, `adminOnly`)

### Profils 1:1 (`/api/profiles`)
- `GET /api/profiles/me` — Consulter son profil professionnel (`protect`)
- `PUT /api/profiles/me` — Mettre à jour son profil (`protect`)

### Projets N:N (`/api/projects`)
- `GET /api/projects` — Liste publique des projets peuplés (`createdBy`, `members`)
- `GET /api/projects/my-projects` — Mes projets (`protect`)
- `GET /api/projects/:id` — Détail d'un projet (`populate`)
- `POST /api/projects` — Créer un projet (`protect`)
- `PUT /api/projects/:id` — Modifier un projet (créateur ou admin)
- `DELETE /api/projects/:id` — Supprimer un projet (créateur ou admin)
- `POST /api/projects/:id/join` — Rejoindre l'équipe du projet (`protect`)
- `POST /api/projects/:id/leave` — Quitter l'équipe du projet (`protect`)

### Tâches 1:N (`/api/tasks`) & Comptes-rendus (`/api/reports`)
- `GET /api/tasks/project/:projectId`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
- `GET /api/reports/project/:projectId`, `POST /api/reports`, `DELETE /api/reports/:id`

---

## Installation & Lancement en Local

### 1. Back-End
```bash
cd backend
npm install
cp .env.example .env
# Remplir MONGODB_URI et JWT_SECRET dans backend/.env
npm run seed   # Optionnel : insère un admin, 2 membres, 3 projets, 4 tâches et 2 rapports
npm run dev    # Démarre l'API sur http://localhost:5000
```

**Comptes de démonstration (après `npm run seed`) :**
- **Admin :** `admin@polyprojects.tn` / `admin2026`
- **Membre :** `aya@polyprojects.tn` / `mern2026`

### 2. Front-End
```bash
cd frontend
npm install
npm run dev    # Démarre l'interface React sur http://localhost:5173
```

---

## Déploiement Cloud (Atlas + Render + Vercel)

1. **MongoDB Atlas (M0 Free) :** Créer un cluster gratuit, un utilisateur de base de données, autoriser `0.0.0.0/0` dans Network Access et copier l'URI `mongodb+srv://...`.
2. **Render (Web Service) :** Connecter le dépôt GitHub, définir `Root Directory` = `backend`, `Build Command` = `npm install`, `Start Command` = `node server.js`, et ajouter les variables `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS`.
3. **Vercel :** Importer le dépôt GitHub, définir `Root Directory` = `frontend`, Framework `Vite`, et ajouter la variable `VITE_API_URL=https://<votre-api>.onrender.com/api`.
4. **Boucler CORS :** Ajouter l'URL publique Vercel dans `CORS_ORIGINS` sur Render (sans slash final).

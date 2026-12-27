# PolyProjects (MERN Stack)

Application web de gestion de projets, d'équipes, de tâches et de comptes-rendus réalisée pour le cours **MERN Stack 2025–2026** (École Polytechnique de Sousse).

## Liens en ligne

- **Front-End (Vercel) :** https://mern-three-beryl.vercel.app
- **API Back-End (Render) :** https://mern-u7dh.onrender.com
- **Health Check :** https://mern-u7dh.onrender.com/api/health

## Stack & Modèles

- **Back-End :** Node.js, Express, MongoDB Atlas, Mongoose, JWT, `bcryptjs`
- **Front-End :** React, Vite, React Router v6, Redux Toolkit, Context API, Axios
- **5 modèles Mongoose :** `User`, `Profile` (1:1), `Project` (N:N avec `User`), `Task` (1:N avec `Project`) et `Report` (interaction `Project` + `User`), résolus avec `.populate()`.

## Lancement en local

### Back-End
```bash
cd backend
npm install
cp .env.example .env   # Ajouter MONGODB_URI et JWT_SECRET
npm run seed           # Optionnel : données de démonstration
npm run dev            # http://localhost:5000
```

Comptes de test après `npm run seed` :
- Admin : `admin@polyprojects.tn` / `admin2026`
- Membre : `aya@polyprojects.tn` / `mern2026`

### Front-End
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Home() {
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    document.title = 'Accueil — PolyProjects';
  }, []);

  return (
    <div className="home-page">
      <section className="hero-card">
        <span className="badge badge-progress">Application MERN Stack 2026</span>
        <h1>Gérez vos projets, équipes, tâches et comptes-rendus en un seul endroit</h1>
        <p className="hero-subtitle">
          PolyProjects est une plateforme collaborative conçue pour les PME : suivi des projets
          d'équipe (relation Many-to-Many), gestion des tâches (1:N), profils collaborateurs (1:1),
          rapports d'avancement et sécurité JWT.
        </p>

        <div className="hero-actions">
          <Link to="/projets" className="btn btn-primary">
            Explorer les projets
          </Link>
          {user ? (
            <Link to="/projets/nouveau" className="btn btn-secondary">
              + Créer un projet
            </Link>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              Se connecter
            </Link>
          )}
        </div>
      </section>

      <section className="features-grid">
        <div className="card">
          <h3>5 Modèles Mongoose</h3>
          <p>
            Architecture NoSQL complète : User, Profile (1:1), Project (N:N avec membres),
            Task (1:N) et Report (comptes-rendus) reliés par ObjectId et résolus via <code>.populate()</code>.
          </p>
        </div>

        <div className="card">
          <h3>Sécurité JWT & RBAC</h3>
          <p>
            Mots de passe hachés avec bcryptjs, jetons JWT signés, middleware sentinelle{' '}
            <code>protect</code>, gestion des rôles (Admin / Membre) et intercepteur Axios Bearer.
          </p>
        </div>

        <div className="card">
          <h3>SPA React + Redux Toolkit</h3>
          <p>
            Navigation fluide sans rechargement avec React Router v6, état global Redux Toolkit
            (authSlice & uiSlice) et mode sombre persisté par Context API.
          </p>
        </div>
      </section>
    </div>
  );
}

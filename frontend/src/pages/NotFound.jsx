import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="card empty-state">
      <h1>404</h1>
      <h2>Page introuvable</h2>
      <p className="text-muted">
        La route demandée n'existe pas dans l'application PolyProjects.
      </p>
      <div className="btn-row center-row">
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          &larr; Page précédente
        </button>
        <Link to="/" className="btn btn-primary">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';

// Composant réutilisable affichant une carte projet dans la grille
export default function ProjectCard({ project }) {
  const getStatusClass = (status) => {
    if (status === 'Terminé') return 'badge badge-done';
    if (status === 'En pause') return 'badge badge-pause';
    return 'badge badge-progress';
  };

  const formattedDeadline = project.deadline
    ? new Date(project.deadline).toLocaleDateString('fr-FR')
    : 'Non définie';

  return (
    <div className="card project-card">
      <div className="card-top">
        <span className={getStatusClass(project.status)}>{project.status}</span>
        <span className="members-count">
          {project.members ? project.members.length : 0} membre(s)
        </span>
      </div>

      <h3>{project.title}</h3>
      <p className="card-desc">{project.description}</p>

      <div className="card-meta">
        <small>Chef de projet : {project.createdBy?.name || 'Inconnu'}</small>
        <small>Échéance : {formattedDeadline}</small>
      </div>

      <Link to={`/projets/${project._id}`} className="card-link">
        Voir le projet &rarr;
      </Link>
    </div>
  );
}

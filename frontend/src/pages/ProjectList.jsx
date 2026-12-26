import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import ProjectCard from '../components/ProjectCard';

const STATUTS = ['Tous', 'En cours', 'Terminé', 'En pause'];

export default function ProjectList() {
  // Triptyque d'états asynchrones (Séance 7)
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtres locaux en mémoire (Séance 7 - Challenge 2)
  const [activeStatus, setActiveStatus] = useState('Tous');
  const [search, setSearch] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    document.title = 'Projets — PolyProjects';
  }, []);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        setError(null);
        const endpoint = onlyMine && user ? '/projects/my-projects' : '/projects';
        const res = await api.get(endpoint);
        setProjects(res.data);
      } catch (err) {
        setError("Impossible de contacter l'API Express. Vérifiez que le serveur est démarré.");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, [onlyMine, user]);

  // Filtrage instantané par statut et mot-clé
  const filteredProjects = projects.filter((project) => {
    const matchStatus = activeStatus === 'Tous' || project.status === activeStatus;
    const matchSearch =
      project.title.toLowerCase().includes(search.toLowerCase()) ||
      project.description.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Catalogue des Projets ({filteredProjects.length})</h2>
          <p className="text-muted">
            Consultez les projets de l'entreprise, rejoignez une équipe ou suivez l'avancement.
          </p>
        </div>

        {user && (
          <Link to="/projets/nouveau" className="btn btn-primary">
            + Nouveau Projet
          </Link>
        )}
      </div>

      {/* Barre de filtres */}
      <div className="filters-bar card">
        <div className="filter-pills">
          {STATUTS.map((statut) => (
            <button
              key={statut}
              type="button"
              className={activeStatus === statut ? 'pill active' : 'pill'}
              onClick={() => setActiveStatus(statut)}
            >
              {statut}
            </button>
          ))}

          {user && (
            <button
              type="button"
              className={onlyMine ? 'pill active' : 'pill'}
              onClick={() => setOnlyMine((prev) => !prev)}
            >
              Mes projets uniquement
            </button>
          )}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Rechercher un projet..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <p className="status-text">Chargement des projets depuis MongoDB Atlas...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredProjects.length === 0 && (
        <div className="card empty-state">
          <p>Aucun projet ne correspond à vos critères.</p>
        </div>
      )}

      {!loading && !error && filteredProjects.length > 0 && (
        <div className="card-grid">
          {filteredProjects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}

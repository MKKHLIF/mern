import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';

export default function ProjectCreate() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('En cours');
  const [deadline, setDeadline] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    document.title = 'Nouveau Projet — PolyProjects';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      setErreur('Le titre et la description sont obligatoires.');
      return;
    }

    try {
      setErreur('');
      setLoading(true);
      // L'intercepteur Axios injecte automatiquement Authorization: Bearer <token>
      const res = await api.post('/projects', {
        title,
        description,
        status,
        deadline: deadline || undefined
      });

      dispatch(showToast({ message: 'Projet créé avec succès !', type: 'success' }));
      navigate(`/projets/${res.data._id}`);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la création du projet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-header">
        <h2>Créer un nouveau projet</h2>
        <Link to="/projets" className="btn btn-secondary">
          &larr; Retour aux projets
        </Link>
      </div>

      <div className="card">
        {erreur && <div className="alert alert-error">{erreur}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="title">Titre du projet</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex : Portail RH interne"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description détaillée</label>
            <textarea
              id="description"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez les objectifs et le périmètre du projet..."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Statut initial</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="En cours">En cours</option>
                <option value="En pause">En pause</option>
                <option value="Terminé">Terminé</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="deadline">Date d'échéance (optionnelle)</label>
              <input
                id="deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Création en cours...' : 'Publier le projet'}
          </button>
        </form>
      </div>
    </div>
  );
}

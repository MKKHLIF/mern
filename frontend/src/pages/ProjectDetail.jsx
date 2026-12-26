import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  // Données chargées depuis l'API Express
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Formulaire de modification rapide du statut du projet
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('En cours');

  // Formulaire d'ajout de tâche (1:N)
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('Moyenne');

  // Formulaire d'ajout de compte-rendu d'avancement (Interaction)
  const [reportTitle, setReportTitle] = useState('');
  const [reportContent, setReportContent] = useState('');
  const [reportProgress, setReportProgress] = useState(50);

  useEffect(() => {
    async function loadProjectData() {
      try {
        setLoading(true);
        setError(null);
        // Appels parallèles avec Promise.all (Séance 3)
        const [projRes, tasksRes, reportsRes] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/tasks/project/${id}`),
          api.get(`/reports/project/${id}`)
        ]);

        setProject(projRes.data);
        setEditTitle(projRes.data.title);
        setEditDescription(projRes.data.description);
        setEditStatus(projRes.data.status);
        setTasks(tasksRes.data);
        setReports(reportsRes.data);
        document.title = `${projRes.data.title} — PolyProjects`;
      } catch (err) {
        setError(err.response?.data?.message || 'Impossible de charger ce projet.');
      } finally {
        setLoading(false);
      }
    }

    loadProjectData();
  }, [id]);

  if (loading) return <p className="status-text">Chargement du projet...</p>;
  if (error) {
    return (
      <div className="card">
        <div className="alert alert-error">{error}</div>
        <Link to="/projets" className="btn btn-secondary">
          &larr; Retour à la liste
        </Link>
      </div>
    );
  }
  if (!project) return <p>Projet introuvable.</p>;

  const isCreatorOrAdmin =
    user && (project.createdBy?._id === user._id || user.role === 'admin');

  const isMember =
    user && project.members?.some((member) => member._id === user._id);

  // Rejoindre / quitter l'équipe (Relation Many-to-Many)
  const handleToggleMembership = async () => {
    try {
      const endpoint = isMember ? `/projects/${id}/leave` : `/projects/${id}/join`;
      const res = await api.post(endpoint);
      setProject(res.data);
      dispatch(
        showToast({
          message: isMember ? 'Vous avez quitté ce projet.' : 'Vous avez rejoint ce projet !',
          type: 'success'
        })
      );
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Action impossible.',
          type: 'error'
        })
      );
    }
  };

  // Sauvegarder la modification du projet
  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/projects/${id}`, {
        title: editTitle,
        description: editDescription,
        status: editStatus
      });
      setProject(res.data);
      setEditing(false);
      dispatch(showToast({ message: 'Projet mis à jour avec succès.', type: 'success' }));
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Erreur lors de la mise à jour.',
          type: 'error'
        })
      );
    }
  };

  // Supprimer le projet
  const handleDeleteProject = async () => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce projet ainsi que ses tâches et rapports ?')) {
      return;
    }
    try {
      await api.delete(`/projects/${id}`);
      dispatch(showToast({ message: 'Projet supprimé.', type: 'info' }));
      navigate('/projets');
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Erreur lors de la suppression.',
          type: 'error'
        })
      );
    }
  };

  // Ajouter une tâche (1:N)
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      const res = await api.post('/tasks', {
        title: taskTitle,
        priority: taskPriority,
        projectId: id
      });
      setTasks([res.data, ...tasks]);
      setTaskTitle('');
      dispatch(showToast({ message: 'Tâche ajoutée au projet.', type: 'success' }));
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Erreur ajout tâche.',
          type: 'error'
        })
      );
    }
  };

  // Changer le statut d'une tâche
  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(tasks.map((t) => (t._id === taskId ? res.data : t)));
    } catch (err) {
      dispatch(showToast({ message: 'Erreur lors du changement de statut.', type: 'error' }));
    }
  };

  // Supprimer une tâche
  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t._id !== taskId));
      dispatch(showToast({ message: 'Tâche supprimée.', type: 'info' }));
    } catch (err) {
      dispatch(showToast({ message: 'Impossible de supprimer la tâche.', type: 'error' }));
    }
  };

  // Publier un compte-rendu d'avancement (Interaction)
  const handleAddReport = async (e) => {
    e.preventDefault();
    if (!reportTitle.trim() || !reportContent.trim()) return;
    try {
      const res = await api.post('/reports', {
        title: reportTitle,
        content: reportContent,
        progress: Number(reportProgress),
        projectId: id
      });
      setReports([res.data, ...reports]);
      setReportTitle('');
      setReportContent('');
      dispatch(showToast({ message: 'Compte-rendu publié !', type: 'success' }));
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Erreur lors de la publication.',
          type: 'error'
        })
      );
    }
  };

  // Supprimer un compte-rendu
  const handleDeleteReport = async (reportId) => {
    try {
      await api.delete(`/reports/${reportId}`);
      setReports(reports.filter((r) => r._id !== reportId));
      dispatch(showToast({ message: 'Rapport supprimé.', type: 'info' }));
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Action non autorisée.',
          type: 'error'
        })
      );
    }
  };

  return (
    <div className="detail-page">
      <div className="detail-back">
        <Link to="/projets">&larr; Retour au catalogue des projets</Link>
      </div>

      {/* Bloc principal du projet */}
      <section className="card project-header-card">
        {editing ? (
          <form onSubmit={handleUpdateProject} className="form-stack">
            <div className="form-group">
              <label>Titre</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows="3"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Statut</label>
              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                <option value="En cours">En cours</option>
                <option value="En pause">En pause</option>
                <option value="Terminé">Terminé</option>
              </select>
            </div>
            <div className="btn-row">
              <button type="submit" className="btn btn-primary">
                Enregistrer
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="card-top">
              <span className="badge badge-progress">{project.status}</span>
              <div className="btn-row">
                {user && project.createdBy?._id !== user._id && (
                  <button
                    type="button"
                    className={isMember ? 'btn btn-secondary' : 'btn btn-primary'}
                    onClick={handleToggleMembership}
                  >
                    {isMember ? 'Quitter le projet' : '+ Rejoindre l\'équipe'}
                  </button>
                )}

                {isCreatorOrAdmin && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEditing(true)}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={handleDeleteProject}
                    >
                      Supprimer
                    </button>
                  </>
                )}
              </div>
            </div>

            <h1>{project.title}</h1>
            <p className="detail-desc">{project.description}</p>

            <div className="meta-row">
              <span>
                <strong>Créé par :</strong> {project.createdBy?.name} ({project.createdBy?.email})
              </span>
              <span>
                <strong>Échéance :</strong>{' '}
                {project.deadline
                  ? new Date(project.deadline).toLocaleDateString('fr-FR')
                  : 'Non définie'}
              </span>
            </div>
          </>
        )}
      </section>

      {/* Section Équipe (Relation Many-to-Many N:N peuplée via .populate) */}
      <section className="card">
        <h3>Équipe du projet ({project.members?.length || 0} membres)</h3>
        <div className="members-list">
          {project.members?.map((member) => (
            <div key={member._id} className="member-chip">
              <strong>{member.name}</strong>
              <small>{member.email}</small>
            </div>
          ))}
        </div>
      </section>

      {/* Grille Tâches (1:N) et Comptes-rendus (Interaction) */}
      <div className="two-columns">
        {/* Tâches */}
        <section className="card">
          <h3>Tâches du projet ({tasks.length})</h3>

          {user && (
            <form onSubmit={handleAddTask} className="inline-form">
              <input
                type="text"
                placeholder="Nouvelle tâche..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
              >
                <option value="Basse">Basse</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Haute">Haute</option>
              </select>
              <button type="submit" className="btn btn-primary">
                Ajouter
              </button>
            </form>
          )}

          {tasks.length === 0 ? (
            <p className="text-muted">Aucune tâche enregistrée pour ce projet.</p>
          ) : (
            <ul className="item-list">
              {tasks.map((task) => (
                <li key={task._id} className="task-item">
                  <div>
                    <strong>{task.title}</strong>
                    <div className="task-meta">
                      <span className="priority-tag">Priorité : {task.priority}</span>
                      {task.assignedTo && (
                        <small>Assignée à : {task.assignedTo.name}</small>
                      )}
                    </div>
                  </div>

                  <div className="task-controls">
                    {user ? (
                      <>
                        <select
                          value={task.status}
                          onChange={(e) => handleTaskStatusChange(task._id, e.target.value)}
                        >
                          <option value="À faire">À faire</option>
                          <option value="En cours">En cours</option>
                          <option value="Terminée">Terminée</option>
                        </select>
                        <button
                          type="button"
                          className="btn-icon-danger"
                          onClick={() => handleDeleteTask(task._id)}
                          title="Supprimer la tâche"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <span className="badge badge-progress">{task.status}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Comptes-rendus d'avancement */}
        <section className="card">
          <h3>Comptes-rendus d'avancement ({reports.length})</h3>

          {user && (
            <form onSubmit={handleAddReport} className="form-stack report-form">
              <input
                type="text"
                placeholder="Titre du compte-rendu..."
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                required
              />
              <textarea
                rows="2"
                placeholder="Résumé de l'avancement, points bloquants..."
                value={reportContent}
                onChange={(e) => setReportContent(e.target.value)}
                required
              />
              <div className="progress-input-row">
                <label>Avancement : {reportProgress} %</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={reportProgress}
                  onChange={(e) => setReportProgress(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  Publier
                </button>
              </div>
            </form>
          )}

          {reports.length === 0 ? (
            <p className="text-muted">Aucun compte-rendu publié pour le moment.</p>
          ) : (
            <div className="reports-list">
              {reports.map((report) => (
                <div key={report._id} className="report-item">
                  <div className="report-top">
                    <strong>{report.title}</strong>
                    <span className="badge badge-done">{report.progress} %</span>
                  </div>
                  <p>{report.content}</p>
                  <div className="report-footer">
                    <small>
                      Par {report.author?.name || 'Membre'} —{' '}
                      {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                    </small>
                    {user &&
                      (report.author?._id === user._id || user.role === 'admin') && (
                        <button
                          type="button"
                          className="btn-link-danger"
                          onClick={() => handleDeleteReport(report._id)}
                        >
                          Supprimer
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

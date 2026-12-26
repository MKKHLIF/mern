import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUser = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  useEffect(() => {
    document.title = 'Administration — PolyProjects';

    async function fetchUsers() {
      try {
        setLoading(true);
        const res = await api.get('/users');
        setUsers(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Accès refusé ou erreur serveur.');
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      const res = await api.put(`/users/${targetUser._id}/role`, { role: newRole });
      setUsers(users.map((u) => (u._id === targetUser._id ? { ...u, role: res.data.user.role } : u)));
      dispatch(
        showToast({
          message: `Rôle de ${targetUser.name} changé en ${newRole}.`,
          type: 'success'
        })
      );
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Erreur lors du changement de rôle.',
          type: 'error'
        })
      );
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Supprimer l'utilisateur ${targetUser.name} ?`)) return;
    try {
      await api.delete(`/users/${targetUser._id}`);
      setUsers(users.filter((u) => u._id !== targetUser._id));
      dispatch(showToast({ message: 'Utilisateur supprimé.', type: 'info' }));
    } catch (err) {
      dispatch(
        showToast({
          message: err.response?.data?.message || 'Suppression impossible.',
          type: 'error'
        })
      );
    }
  };

  if (loading) return <p className="status-text">Chargement des utilisateurs...</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Panneau d'Administration (RBAC)</h2>
          <p className="text-muted">
            Gestion des comptes utilisateurs et des rôles (protégé par <code>protect</code> +{' '}
            <code>adminOnly</code>).
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Projets</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>
                  <strong>{u.name}</strong>
                </td>
                <td>{u.email}</td>
                <td>
                  <span className={u.role === 'admin' ? 'badge badge-done' : 'badge badge-progress'}>
                    {u.role}
                  </span>
                </td>
                <td>{u.projects ? u.projects.length : 0}</td>
                <td>
                  {u._id === currentUser?._id ? (
                    <small className="text-muted">Votre compte</small>
                  ) : (
                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleRole(u)}
                      >
                        {u.role === 'admin' ? 'Rétrograder' : 'Promouvoir Admin'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteUser(u)}
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';

export default function Profile() {
  const [userInfo, setUserInfo] = useState(null);
  const [poste, setPoste] = useState('');
  const [departement, setDepartement] = useState('');
  const [telephone, setTelephone] = useState('');
  const [bio, setBio] = useState('');

  // Formulaire de changement de mot de passe (Séance 4 - Exercice 1)
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    document.title = 'Mon Profil — PolyProjects';

    async function fetchProfile() {
      try {
        setLoading(true);
        const [userRes, profileRes] = await Promise.all([
          api.get('/users/profile'),
          api.get('/profiles/me')
        ]);

        setUserInfo(userRes.data);
        setPoste(profileRes.data.poste || '');
        setDepartement(profileRes.data.departement || '');
        setTelephone(profileRes.data.telephone || '');
        setBio(profileRes.data.bio || '');
      } catch (err) {
        setError('Impossible de charger les informations de votre profil.');
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.put('/profiles/me', { poste, departement, telephone, bio });
      dispatch(showToast({ message: 'Profil professionnel mis à jour !', type: 'success' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.put('/users/update-password', { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      dispatch(showToast({ message: 'Mot de passe modifié avec succès !', type: 'success' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du changement de mot de passe.');
    }
  };

  if (loading) return <p className="status-text">Chargement de votre profil...</p>;

  return (
    <div className="profile-page">
      <h2>Mon Profil Collaborateur</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="two-columns">
        {/* Formulaire Profil 1:1 */}
        <section className="card">
          <h3>Informations Professionnelles (Modèle Profile 1:1)</h3>
          {userInfo && (
            <p className="text-muted">
              Compte : <strong>{userInfo.name}</strong> ({userInfo.email}) — Rôle :{' '}
              <span className="badge badge-progress">{userInfo.role}</span>
            </p>
          )}

          <form onSubmit={handleSaveProfile} className="form-stack">
            <div className="form-group">
              <label htmlFor="poste">Poste occupé</label>
              <input
                id="poste"
                type="text"
                value={poste}
                onChange={(e) => setPoste(e.target.value)}
                placeholder="ex : Développeur Full-Stack"
              />
            </div>

            <div className="form-group">
              <label htmlFor="departement">Département</label>
              <input
                id="departement"
                type="text"
                value={departement}
                onChange={(e) => setDepartement(e.target.value)}
                placeholder="ex : Ingénierie Web"
              />
            </div>

            <div className="form-group">
              <label htmlFor="telephone">Téléphone (8 chiffres)</label>
              <input
                id="telephone"
                type="text"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="ex : 55123456"
              />
            </div>

            <div className="form-group">
              <label htmlFor="bio">Biographie (max 250 caractères)</label>
              <textarea
                id="bio"
                rows="3"
                maxLength="250"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Enregistrer le profil
            </button>
          </form>
        </section>

        {/* Mes Projets + Sécurité Mot de Passe */}
        <div className="stack-column">
          <section className="card">
            <h3>Mes Projets Assignés ({userInfo?.projects?.length || 0})</h3>
            {userInfo?.projects?.length > 0 ? (
              <ul className="item-list">
                {userInfo.projects.map((p) => (
                  <li key={p._id} className="task-item">
                    <Link to={`/projets/${p._id}`}>{p.title}</Link>
                    <span className="badge badge-progress">{p.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Vous ne participez à aucun projet pour le moment.</p>
            )}
          </section>

          <section className="card">
            <h3>Sécurité : Changer mon mot de passe</h3>
            <form onSubmit={handleUpdatePassword} className="form-stack">
              <div className="form-group">
                <label htmlFor="oldPass">Ancien mot de passe</label>
                <input
                  id="oldPass"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="newPass">Nouveau mot de passe (min. 6 caractères)</label>
                <input
                  id="newPass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-secondary">
                Mettre à jour le mot de passe
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

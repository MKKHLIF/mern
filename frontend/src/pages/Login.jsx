import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import { showToast } from '../redux/uiSlice';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Connexion — PolyProjects';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErreur('Veuillez saisir votre email et votre mot de passe.');
      return;
    }

    try {
      setErreur('');
      setLoading(true);
      const res = await api.post('/users/login', { email, password });

      // Enregistrement du jeton JWT et de l'utilisateur dans Redux + localStorage
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      dispatch(showToast({ message: `Bienvenue, ${res.data.user.name} !`, type: 'success' }));
      navigate('/projets');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Identifiants invalides.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h2>Connexion</h2>
        <p className="text-muted">Connectez-vous pour gérer vos projets et tâches.</p>

        {erreur && <div className="alert alert-error">{erreur}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="email">Adresse email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex : aya@polyprojects.tn"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        <p className="auth-footer">
          Pas encore de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}

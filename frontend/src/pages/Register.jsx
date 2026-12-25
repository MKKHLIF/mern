import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import { showToast } from '../redux/uiSlice';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Inscription — PolyProjects';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    try {
      setErreur('');
      setLoading(true);

      const payload = { name, email, password };
      if (age) payload.age = Number(age);

      const res = await api.post('/users/register', payload);
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      dispatch(showToast({ message: 'Compte créé avec succès !', type: 'success' }));
      navigate('/projets');
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h2>Créer un compte</h2>
        <p className="text-muted">Rejoignez votre équipe sur PolyProjects.</p>

        {erreur && <div className="alert alert-error">{erreur}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="name">Nom complet</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex : Aya Trabelsi"
              required
            />
          </div>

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
            <label htmlFor="age">Âge (optionnel)</label>
            <input
              id="age"
              type="number"
              min="16"
              max="100"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="ex : 23"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe (min. 6 caractères)</label>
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
            {loading ? 'Création du compte...' : "S'inscrire"}
          </button>
        </form>

        <p className="auth-footer">
          Déjà inscrit ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}

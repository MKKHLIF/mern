import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTheme } from '../context/ThemeContext';
import { logout } from '../redux/authSlice';
import { showToast } from '../redux/uiSlice';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(showToast({ message: 'Déconnexion effectuée avec succès', type: 'info' }));
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="nav-brand">
          <NavLink to="/" className="brand-link">
            PolyProjects <span className="badge-mern">MERN</span>
          </NavLink>
        </div>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Accueil
          </NavLink>
          <NavLink to="/projets" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Projets
          </NavLink>

          {user && (
            <>
              <NavLink to="/projets/nouveau" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                + Nouveau
              </NavLink>
              <NavLink to="/profil" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Mon Profil
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <button type="button" className="btn-theme" onClick={toggleTheme}>
            {theme === 'light' ? 'Mode Sombre' : 'Mode Clair'}
          </button>

          {user ? (
            <div className="user-pill">
              <span className="user-name">
                {user.name} <small className="role-tag">{user.role}</small>
              </span>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                Déconnexion
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <NavLink to="/login" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Connexion
              </NavLink>
              <NavLink to="/register" className="btn-register">
                Inscription
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

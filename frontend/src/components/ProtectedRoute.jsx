import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Composant sentinelle : protège les routes privées et les routes réservées aux admins (Séance 8)
export default function ProtectedRoute({ children, adminOnly = false }) {
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/projets" replace />;
  }

  return children;
}

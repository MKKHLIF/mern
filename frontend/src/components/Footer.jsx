import React from 'react';

export default function Footer() {
  const annee = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          <strong>PolyProjects</strong> — Plateforme de Gestion de Projets & Équipes (PME)
        </p>
        <p className="footer-sub">
          Projet MERN Stack 2025–{annee} — École Polytechnique de Sousse
        </p>
      </div>
    </footer>
  );
}

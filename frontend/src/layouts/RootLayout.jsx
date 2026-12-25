import React from 'react';
import { Outlet } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NotificationToast from '../components/NotificationToast';

export default function RootLayout() {
  const { theme } = useTheme();

  return (
    <div className={`app-wrapper ${theme}`}>
      <Navbar />
      <NotificationToast />
      <main className="container main-content">
        {/* React Router injecte ici la page active sans recharger le DOM */}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

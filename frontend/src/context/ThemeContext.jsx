import React, { createContext, useState, useContext, useEffect } from 'react';

// 1. Déclaration du canal de contexte en dehors des composants (Séance 6)
export const ThemeContext = createContext(null);

// 2. Fournisseur (Provider) qui gère l'état du thème et la persistance localStorage
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('app_theme') || 'light';
  });

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 3. Hook personnalisé sécurisé pour consommer le thème
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé à l\'intérieur d\'un <ThemeProvider>');
  }
  return context;
}

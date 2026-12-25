import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../redux/uiSlice';

// Bannière de notification pilotée par uiSlice avec nettoyage automatique du timer (Séances 5 & 6)
export default function NotificationToast() {
  const { message, type, visible } = useSelector((state) => state.ui);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!visible) return;

    const timerId = setTimeout(() => {
      dispatch(hideToast());
    }, 3500);

    // Fonction de nettoyage obligatoire pour éviter les fuites mémoire
    return () => clearTimeout(timerId);
  }, [visible, message, dispatch]);

  if (!visible) return null;

  return (
    <div className={`toast toast-${type}`}>
      <span>{message}</span>
      <button type="button" className="toast-close" onClick={() => dispatch(hideToast())}>
        ×
      </button>
    </div>
  );
}

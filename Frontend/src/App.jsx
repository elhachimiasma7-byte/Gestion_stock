import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { api } from './api';
import AuthForm from './Pages/Authentication/Authform';
import Home from './Pages/Home';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  // Retrouver la session après un rechargement de la page
  useEffect(() => {
    api('/users/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return <p className="p-6 text-center text-slate-500">Chargement…</p>;
  }

  return (
    <Routes>
        <Route
          path="/"
          element={user ? <Home user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <AuthForm onLogin={setUser} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
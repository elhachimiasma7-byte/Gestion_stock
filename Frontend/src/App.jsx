import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api, isAdmin } from './api';
import AppShell from './Navigation/NavBar';
import AuthForm from './Pages/Authentication/Authform';
import Home from './Pages/Home';
import ProductPage from './Pages/Employe/ProductPage';
import CategoriePage from './Pages/Employe/CategoriePage';
import FournisseursPage from './Pages/Employe/FournisseursPage';
import History from './Pages/Admin/History';
import BoardTable from './Pages/Admin/BoardTable';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api('/users/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f1ec]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#78736b]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#f08057]" />
          Chargement…
        </div>
      </div>
    );
  }

  const handleLogout = () => setUser(null);

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthForm onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const admin = isAdmin(user);

  return (
    <AppShell user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/produits" element={<ProductPage user={user} />} />
        <Route path="/categories" element={<CategoriePage user={user} />} />
        <Route path="/fournisseurs" element={<FournisseursPage user={user} />} />
        <Route path="/mouvements" element={<History />} />
        <Route
          path="/admin/utilisateurs"
          element={admin ? <BoardTable user={user} /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import SoftwareListPage from './pages/SoftwareList';
import SoftwareDetailPage from './pages/SoftwareDetail';
import ComparePage from './pages/Compare';
import FavoritesPage from './pages/Favorites';
import AdminPage from './pages/Admin';
import MessageCenterPage from './pages/MessageCenter';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import { useStore } from './store/useStore';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { loadCurrentUser, currentUser } = useStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const init = async () => {
      await loadCurrentUser();
      setIsLoaded(true);
    };
    init();
  }, [loadCurrentUser]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/list" element={<ProtectedRoute><SoftwareListPage /></ProtectedRoute>} />
        <Route path="/software/:id" element={<ProtectedRoute><SoftwareDetailPage /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><ComparePage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><MessageCenterPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Layout>
  );
}
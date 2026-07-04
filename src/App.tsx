import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import SoftwareListPage from './pages/SoftwareList';
import SoftwareDetailPage from './pages/SoftwareDetail';
import ComparePage from './pages/Compare';
import FavoritesPage from './pages/Favorites';
import AdminPage from './pages/Admin';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/list" element={<SoftwareListPage />} />
        <Route path="/software/:id" element={<SoftwareDetailPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Layout>
  );
}
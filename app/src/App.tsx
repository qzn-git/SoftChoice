import React, { useState } from 'react';
import HomePage from '@/pages/HomePage';
import ListPage from '@/pages/ListPage';
import ComparePage from '@/pages/ComparePage';
import FavoritesPage from '@/pages/FavoritesPage';
import DetailPage from '@/pages/DetailPage';
import ProfilePage from '@/pages/ProfilePage';
import MessageCenterPage from '@/pages/MessageCenterPage';
import SettingsPage from '@/pages/SettingsPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ChangePasswordPage from '@/pages/ChangePasswordPage';
import TabBar from '@/components/TabBar';
import { useStore } from '@/store/useStore';

type PageType = 'home' | 'list' | 'compare' | 'favorites' | 'detail' | 'profile' | 'messageCenter' | 'settings' | 'login' | 'register' | 'changePassword';

interface PageParams {
  id?: string;
  search?: string;
  category?: string;
}

export const DarkModeContext = React.createContext<{
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
}>({
  darkMode: false,
  setDarkMode: () => {},
});

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageType>('login');
  const [pageParams, setPageParams] = useState<PageParams>({});
  const { currentUser } = useStore();

  const navigateTo = (page: string, params: PageParams = {}) => {
    if (page !== 'login' && page !== 'register' && !currentUser) {
      setCurrentPage('login');
      return;
    }
    setPageParams(params);
    setCurrentPage(page as PageType);
  };

  const handleRegister = () => {
    setCurrentPage('register');
    setPageParams({});
  };

  const handleBack = () => {
    if (!currentUser) {
      setCurrentPage('login');
    } else {
      setCurrentPage('home');
    }
    setPageParams({});
  };

  const handleLoginSuccess = () => {
    setCurrentPage('home');
    setPageParams({});
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage navigateTo={navigateTo} />;
      case 'list':
        return (
          <ListPage
            navigateTo={navigateTo}
            search={pageParams.search}
            category={pageParams.category}
          />
        );
      case 'compare':
        return <ComparePage navigateTo={navigateTo} />;
      case 'favorites':
        return <FavoritesPage navigateTo={navigateTo} />;
      case 'profile':
        return <ProfilePage navigateTo={navigateTo} />;
      case 'messageCenter':
        return <MessageCenterPage onBack={() => navigateTo('profile')} />;
      case 'settings':
        return <SettingsPage onBack={() => navigateTo('profile')} />;
      case 'login':
        return <LoginPage onBack={handleBack} onSuccess={handleLoginSuccess} onRegister={handleRegister} />;
      case 'register':
        return <RegisterPage onBack={() => setCurrentPage('login')} onSuccess={() => setCurrentPage('login')} />;
      case 'changePassword':
        return <ChangePasswordPage onBack={() => navigateTo('profile')} />;
      case 'detail':
        return <DetailPage id={pageParams.id || ''} onBack={handleBack} />;
      default:
        return <LoginPage onBack={handleBack} onSuccess={handleLoginSuccess} onRegister={() => setCurrentPage('register')} />;
    }
  };

  const showTabBar = currentUser && !['detail', 'messageCenter', 'settings', 'login', 'register', 'changePassword'].includes(currentPage);

  return (
    <DarkModeContext.Provider value={{ darkMode, setDarkMode }}>
      <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {renderPage()}
        {showTabBar && <TabBar activeTab={currentPage} onTabChange={(tab) => navigateTo(tab)} />}
      </div>
    </DarkModeContext.Provider>
  );
}
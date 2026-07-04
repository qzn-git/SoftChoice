import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import AISearchDialog from './AISearchDialog';

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { favorites, compareList, searchQuery, setSearchQuery } = useStore();
  const [showAIDialog, setShowAIDialog] = useState(false);

  const navItems = [
    { path: '/', label: '首页', icon: '🏠' },
    { path: '/list', label: '软件库', icon: '📦' },
    { path: '/compare', label: '对比中心', icon: '⚖️', badge: compareList.length },
    { path: '/favorites', label: '我的收藏', icon: '❤️', badge: favorites.length },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/list?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {showAIDialog && <AISearchDialog onClose={() => setShowAIDialog(false)} />}

      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            <span className="text-xl font-bold gradient-text">SoftChoice</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  location.pathname === item.path
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => setShowAIDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl text-sm font-medium
                       hover:shadow-lg hover:shadow-primary-500/25 transition-all duration-300"
            >
              <span>🤖</span>
              <span>AI 对话推荐</span>
            </button>
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="快速搜索软件..."
                  className="w-44 px-4 py-2 pl-10 pr-8 border border-gray-200 rounded-xl text-sm
                           focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                           transition-all duration-200"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
              <button type="submit" className="btn-primary text-sm py-2">
                搜索
              </button>
            </form>
          </div>

          <div className="md:hidden flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`p-2 rounded-lg text-lg ${
                  location.pathname === item.path ? 'bg-primary-50' : ''
                }`}
              >
                {item.icon}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-gray-100 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">SoftChoice</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                智能软件推荐平台，帮您找到最适合的软件工具
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">功能</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <p>软件搜索</p>
                <p>对比分析</p>
                <p>榜单推荐</p>
                <p>AI助手</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">平台</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <p>iOS</p>
                <p>Android</p>
                <p>Windows</p>
                <p>macOS</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">关于</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <p>关于我们</p>
                <p>隐私政策</p>
                <p>用户协议</p>
                <p>联系我们</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-400">
            © 2024 SoftChoice. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
import { useContext } from 'react';
import { useStore } from '@/store/useStore';
import { DarkModeContext } from '@/App';

interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
}

export default function ProfilePage({ navigateTo }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { currentUser, favorites, compareList, logout } = useStore();

  const menuItems = [
    { icon: '❤️', label: '我的收藏', count: favorites.length, action: () => navigateTo('favorites') },
    { icon: '⚖️', label: '对比中心', count: compareList.length, action: () => navigateTo('compare') },
    { icon: '📦', label: '软件库', count: 0, action: () => navigateTo('list') },
    { icon: '🔑', label: '修改密码', count: 0, action: () => navigateTo('changePassword') },
    { icon: '💬', label: '消息中心', count: 0, action: () => navigateTo('messageCenter') },
    { icon: '⚙️', label: '设置', count: 0, action: () => navigateTo('settings') },
  ];

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <section className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 px-4 py-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <span className="text-3xl">👤</span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">
              {currentUser?.username || '用户'}
            </h2>
            <p className="text-white/80 text-sm">
              {currentUser?.role === 'admin' ? '管理员' : '普通用户'}
            </p>
          </div>
          {currentUser ? (
            <button
              onClick={logout}
              className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-lg text-sm font-medium"
            >
              退出登录
            </button>
          ) : (
            <button
              onClick={() => navigateTo('login')}
              className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-lg text-sm font-medium"
            >
              登录
            </button>
          )}
        </div>

        <div className="flex items-center justify-around mt-6 bg-white/10 backdrop-blur-sm rounded-2xl py-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{favorites.length}</div>
            <div className="text-white/70 text-xs">收藏</div>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{compareList.length}</div>
            <div className="text-white/70 text-xs">对比</div>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="text-center">
            <div className="text-2xl font-bold text-white">0</div>
            <div className="text-white/70 text-xs">下载</div>
          </div>
        </div>
      </section>

      <section className="px-4 py-4">
        <div className={`rounded-2xl shadow-sm overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          {menuItems.map((item, index) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`w-full flex items-center gap-4 px-4 py-4 transition-colors ${
                index !== menuItems.length - 1 ? (darkMode ? 'border-b border-gray-700' : 'border-b border-gray-50') : ''
              } ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className={`flex-1 text-left font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{item.label}</span>
              {item.count > 0 && (
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-400'}`}>{item.count}</span>
              )}
              <span className={darkMode ? 'text-gray-600' : 'text-gray-300'}>›</span>
            </button>
          ))}
        </div>
      </section>

      <section className="px-4 py-4">
        <div className={`text-center text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          <p>SoftChoice v1.0.0</p>
          <p className="mt-1">智能软件推荐平台</p>
        </div>
      </section>
    </div>
  );
}
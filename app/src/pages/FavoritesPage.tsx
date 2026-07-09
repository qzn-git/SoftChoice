import { useMemo, useContext } from 'react';
import { softwareList } from '@shared/data/software';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import { DarkModeContext } from '@/App';

interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
}

export default function FavoritesPage({ navigateTo }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { favorites } = useStore();

  const favoriteSoftware = useMemo(() => {
    return softwareList.filter((s) => favorites.includes(s.id));
  }, [favorites]);

  if (favoriteSoftware.length === 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-6xl mb-4">❤️</div>
        <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-700'}`}>收藏列表为空</h3>
        <p className={`text-center px-8 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>浏览软件时点击心形图标即可收藏</p>
        <button
          onClick={() => navigateTo('list')}
          className="mt-6 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl font-medium"
        >
          浏览软件库
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 ${darkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-100'}`}>
        <div className="flex items-center justify-between">
          <div>
            <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>我的收藏</span>
          </div>
          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            {favoriteSoftware.length > 0
              ? `已收藏 ${favoriteSoftware.length} 款软件`
              : '还没有收藏任何软件'}
          </span>
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="grid grid-cols-3 gap-3">
          {favoriteSoftware.map((software) => (
            <SoftwareCard
              key={software.id}
              software={software}
              onSelect={() => navigateTo('detail', { id: software.id })}
              darkMode={darkMode}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
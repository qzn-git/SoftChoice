import { useNavigate } from 'react-router-dom';
import { softwareList } from '@/data/software';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useStore();

  const favoriteSoftware = softwareList.filter((s) => favorites.includes(s.id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">我的收藏</h1>
          <p className="text-gray-500 mt-1">
            {favoriteSoftware.length > 0
              ? `已收藏 ${favoriteSoftware.length} 款软件`
              : '还没有收藏任何软件'}
          </p>
        </div>
      </div>

      {favoriteSoftware.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-6xl block mb-4">❤️</span>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">收藏列表为空</h3>
          <p className="text-gray-500 mb-6">浏览软件时点击心形图标即可收藏</p>
          <button onClick={() => navigate('/list')} className="btn-primary">
            浏览软件库
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoriteSoftware.map((sw) => (
            <div key={sw.id} className="relative">
              <SoftwareCard software={sw} />
              <button
                onClick={() => toggleFavorite(sw.id)}
                className="absolute top-3 right-3 p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                title="取消收藏"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
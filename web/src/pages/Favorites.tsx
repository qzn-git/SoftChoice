import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import { softwareAPI } from '@/api';
import { Software } from '@/types';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { favorites } = useStore();
  const [favoriteSoftware, setFavoriteSoftware] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavoriteSoftware();
  }, [favorites]);

  const loadFavoriteSoftware = async () => {
    setLoading(true);
    try {
      if (favorites.length === 0) {
        setFavoriteSoftware([]);
        return;
      }
      const result = await softwareAPI.getAll({ ids: favorites.join(',') });
      if (result.success && result.data) {
        const sortedSoftware = favorites
          .map(id => result.data.list?.find(s => s.id === id))
          .filter(Boolean) as Software[];
        setFavoriteSoftware(sortedSoftware);
      }
    } catch (err) {
      console.error('加载收藏软件失败:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-20 flex justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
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
        <div className="grid grid-cols-3 lg:grid-cols-3 gap-1.5 sm:gap-4">
          {favoriteSoftware.map((sw) => (
            <SoftwareCard key={sw.id} software={sw} />
          ))}
        </div>
      )}
    </div>
  );
}
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Software } from '@/types';
import { useStore } from '@/store/useStore';

interface Props {
  software: Software;
  showCompare?: boolean;
}

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
  'bg-indigo-500', 'bg-teal-500', 'bg-orange-500', 'bg-red-500',
  'bg-cyan-500', 'bg-amber-500', 'bg-lime-500', 'bg-rose-500',
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitial(name: string): string {
  return name.charAt(0);
}

export default function SoftwareCard({ software, showCompare = true }: Props) {
  const navigate = useNavigate();
  const { favorites, compareList, toggleFavorite, toggleCompare } = useStore();
  const isFavorite = favorites.includes(software.id);
  const isCompared = compareList.includes(software.id);
  const [imgError, setImgError] = useState(false);

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) stars.push('★');
      else if (i === fullStars && hasHalf) stars.push('⭑');
      else stars.push('☆');
    }
    return stars.join('');
  };

  return (
    <div className="card-hover bg-white rounded-2xl p-3 sm:p-5 border border-gray-100 relative group h-full cursor-pointer" onClick={() => navigate(`/software/${software.id}`)}>
      <div className="flex justify-between gap-1 mb-1.5 sm:hidden">
        <button
          onClick={(e) => { e.stopPropagation(); toggleFavorite(software.id); }}
          className={`p-1.5 rounded-lg transition-all duration-200 ${
            isFavorite
              ? 'bg-red-50 text-red-500'
              : 'bg-gray-50 text-gray-400'
          }`}
          title={isFavorite ? '取消收藏' : '收藏'}
        >
          <svg className="w-3.5 h-3.5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        {showCompare && (
          <button
            onClick={(e) => { e.stopPropagation(); toggleCompare(software.id); }}
            className={`p-1.5 rounded-lg transition-all duration-200 ${
              isCompared
                ? 'bg-primary-50 text-primary-600'
                : 'bg-gray-50 text-gray-400'
            }`}
            title={isCompared ? '取消对比' : '加入对比'}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-4">
        {imgError ? (
          <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${getAvatarColor(software.name)} flex items-center justify-center shrink-0`}>
            <span className="text-white text-xl font-bold">{getInitial(software.name)}</span>
          </div>
        ) : (
          <img
            src={software.logo}
            alt={software.name}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover bg-gray-50 shrink-0"
            onError={() => setImgError(true)}
          />
        )}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <Link to={`/software/${software.id}`} className="hover:text-primary-600 transition-colors" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 text-xs sm:text-base leading-tight line-clamp-2 sm:truncate">{software.name}</h3>
          </Link>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2 sm:line-clamp-1 hidden sm:block">{software.shortDescription}</p>
          <div className="flex items-center gap-1.5 mt-1.5 sm:mt-2.5 flex-wrap justify-center sm:justify-start">
            <span className="text-yellow-500 text-xs sm:text-sm font-medium">{renderStars(software.rating)}</span>
            <span className="text-[10px] sm:text-xs text-gray-400">{software.rating}</span>
            <span className="text-[10px] sm:text-xs text-gray-400 hidden sm:inline">{software.reviewCount ? software.reviewCount.toLocaleString() : '0'} 评价</span>
          </div>
          <div className="flex items-center gap-1 mt-1 sm:mt-2 flex-wrap justify-center sm:justify-start">
            <span
              className={`px-1.5 py-0.5 text-[10px] sm:text-xs rounded-md font-medium ${
                software.price === '免费'
                  ? 'bg-green-50 text-green-600'
                  : software.price === '买断'
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-purple-50 text-purple-600'
              }`}
            >
              {software.priceValue}
            </span>
            {software.hasAds && (
              <span className="px-1.5 py-0.5 bg-orange-50 text-orange-600 text-[10px] sm:text-xs rounded-md">含广告</span>
            )}
          </div>
        </div>
      </div>

      <div className="hidden sm:flex absolute top-3 right-3 gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); toggleFavorite(software.id); }}
          className={`p-2 rounded-lg transition-all duration-200 ${
            isFavorite
              ? 'bg-red-50 text-red-500'
              : 'bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-400'
          }`}
          title={isFavorite ? '取消收藏' : '收藏'}
        >
          <svg className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        {showCompare && (
          <button
            onClick={(e) => { e.stopPropagation(); toggleCompare(software.id); }}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isCompared
                ? 'bg-primary-50 text-primary-600'
                : 'bg-gray-50 text-gray-400 hover:bg-primary-50 hover:text-primary-500'
            }`}
            title={isCompared ? '取消对比' : '加入对比'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
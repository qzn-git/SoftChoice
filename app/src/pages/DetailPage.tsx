import { useState, useContext, useEffect } from 'react';
import { softwareList } from '@shared/data/software';
import { useStore } from '@/store/useStore';
import { DarkModeContext } from '@/App';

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

interface Props {
  id: string;
  onBack: () => void;
}

export default function DetailPage({ id, onBack }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { favorites, compareList, toggleFavorite, toggleCompare } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [imgError, setImgError] = useState<Set<string>>(new Set());
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  
  const software = softwareList.find((s) => s.id === id);
  const isFavorite = favorites.includes(id);
  const isCompared = compareList.includes(id);

  if (!software) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-5xl mb-4">📭</div>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>软件不存在</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm"
        >
          返回
        </button>
      </div>
    );
  }

  const alternatives = software.alternatives.map((aid) => softwareList.find((s) => s.id === aid)).filter(Boolean);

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
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 ${darkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-100'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`p-2 -ml-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <svg className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>软件详情</span>
        </div>
      </header>

      <div className={`px-4 py-6 ${darkMode ? 'bg-gray-800' : 'bg-gradient-to-br from-primary-50 via-white to-accent-50'}`}>
        <div className="flex items-start gap-4">
          {imgError.has(id) ? (
            <div
              className={`w-20 h-20 rounded-2xl shadow-lg flex items-center justify-center ${getAvatarColor(software.name)}`}
            >
              <span className="text-white text-3xl font-bold">{getInitial(software.name)}</span>
            </div>
          ) : (
            <img
              src={software.logo}
              alt={software.name}
              className="w-20 h-20 rounded-2xl object-cover shadow-lg"
              onError={() => setImgError((prev) => new Set([...prev, id]))}
            />
          )}
          <div className="flex-1">
            <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.name}</h1>
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{software.shortDescription}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-yellow-500">{renderStars(software.rating)}</span>
              <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{software.rating}</span>
              <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                ({software.reviewCount.toLocaleString()}条评价)
              </span>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <span
                className={`px-2 py-1 rounded-md text-xs font-medium ${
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
                <span className="px-2 py-1 bg-orange-50 text-orange-600 text-xs rounded-md">含广告</span>
              )}
              {software.requiresVPN && (
                <span className="px-2 py-1 bg-red-50 text-red-600 text-xs rounded-md">需VPN</span>
              )}
              {software.openSource && (
                <span className="px-2 py-1 bg-teal-50 text-teal-600 text-xs rounded-md">开源</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={() => toggleFavorite(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              isFavorite
                ? 'bg-red-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-200 border border-gray-600'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {isFavorite ? '已收藏' : '收藏'}
          </button>
          <button
            onClick={() => toggleCompare(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              isCompared
                ? 'bg-primary-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-200 border border-gray-600'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            {isCompared ? '已对比' : '对比'}
          </button>
          <a
            href={software.downloadLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium transition-all duration-200 ${
              darkMode
                ? 'bg-gray-700 text-gray-200 border border-gray-600'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            下载
          </a>
        </div>
      </div>

      <div className="px-4 py-3">
        <div className={`flex gap-1 p-1 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeTab === 'overview'
                ? darkMode
                  ? 'bg-gray-700 text-blue-400'
                  : 'bg-white text-primary-600 shadow-sm'
                : darkMode
                ? 'text-gray-500'
                : 'text-gray-500'
            }`}
          >
            概览
          </button>
          <button
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeTab === 'details'
                ? darkMode
                  ? 'bg-gray-700 text-blue-400'
                  : 'bg-white text-primary-600 shadow-sm'
                : darkMode
                ? 'text-gray-500'
                : 'text-gray-500'
            }`}
          >
            详情
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeTab === 'reviews'
                ? darkMode
                  ? 'bg-gray-700 text-blue-400'
                  : 'bg-white text-primary-600 shadow-sm'
                : darkMode
                ? 'text-gray-500'
                : 'text-gray-500'
            }`}
          >
            评价
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="px-4">
          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>软件简介</h3>
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {software.description}
            </p>
          </div>

          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>能力评估</h3>
            <div className="space-y-3">
              {[
                { label: '易用性', value: software.capabilities.usability },
                { label: '功能性', value: software.capabilities.functionality },
                { label: '安全性', value: software.capabilities.security },
                { label: '性价比', value: software.capabilities.valueForMoney },
                { label: '设计质量', value: software.capabilities.designQuality },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{item.label}</span>
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>{item.value}/10</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                      style={{ width: `${item.value * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>适用平台</h3>
            <div className="flex flex-wrap gap-2">
              {software.platform.map((p) => (
                <span
                  key={p}
                  className={`px-3 py-1.5 text-xs rounded-full ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-50 text-gray-700'}`}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>标签</h3>
            <div className="flex flex-wrap gap-2">
              {software.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 bg-primary-50 text-primary-600 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {alternatives.length > 0 && (
            <div className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>同类推荐</h3>
              <div className="space-y-3">
                {alternatives.map((alt) => (
                  <div
                    key={alt?.id}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                  >
                    {alt && imgError.has(alt.id) ? (
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${getAvatarColor(alt.name)}`}
                      >
                        <span className="text-white text-lg font-bold">{getInitial(alt.name)}</span>
                      </div>
                    ) : (
                      <img
                        src={alt?.logo}
                        alt={alt?.name}
                        className="w-10 h-10 rounded-lg object-cover"
                        onError={() => alt && setImgError((prev) => new Set([...prev, alt.id]))}
                      />
                    )}
                    <div className="flex-1">
                      <p className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{alt?.name}</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{alt?.shortDescription}</p>
                    </div>
                    <svg className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'details' && (
        <div className="px-4">
          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="space-y-3">
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>开发者</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.developer}</span>
              </div>
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>版本</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.version}</span>
              </div>
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>下载量</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.downloadCount}</span>
              </div>
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>发布日期</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.releaseDate}</span>
              </div>
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>更新日期</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.lastUpdateDate}</span>
              </div>
              <div className={`flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>应用大小</span>
                <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.appSize}</span>
              </div>
            </div>
          </div>

          <div className={`rounded-2xl p-4 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>优点</h3>
            <div className="space-y-2">
              {software.pros.map((pro, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{pro}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>缺点</h3>
            <div className="space-y-2">
              {software.cons.map((con, index) => (
                <div key={index} className="flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">✗</span>
                  <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{con}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="px-4">
          <div className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{software.rating}</span>
                  <span className="text-yellow-500 text-xl">{renderStars(software.rating)}</span>
                </div>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>基于 {software.reviewCount.toLocaleString()} 条评价</p>
              </div>
              <div className="text-right">
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>好评率</div>
                <div className="text-lg font-bold text-green-600">
                  {Math.round((software.rating / 5) * 100)}%
                </div>
              </div>
            </div>

            <div className={`flex items-center justify-center gap-4 py-8 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              {[5, 4, 3, 2, 1].map((star) => {
                let percentage: number;
                const rating = software.rating;
                if (star === 5) {
                  percentage = Math.round(30 + rating * 14);
                } else if (star === 4) {
                  percentage = Math.round(25 + (rating - 3) * 5);
                } else if (star === 3) {
                  percentage = Math.round(20 - (rating - 3) * 3);
                } else if (star === 2) {
                  percentage = Math.round(15 - (rating - 2) * 4);
                } else {
                  percentage = Math.round(10 - (rating - 1) * 3);
                }
                percentage = Math.max(0, Math.min(100, percentage));
                return (
                  <div key={star} className="text-center">
                    <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{star}星</div>
                    <div className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{percentage}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
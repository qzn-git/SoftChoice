import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import RadarChart from '@/components/RadarChart';
import { softwareAPI } from '@/api';
import { Software, CapabilityRadar } from '@/types';

type ViewMode = 'table' | 'radar' | 'detail';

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

function SoftwareIcon({ name, logo, size }: { name: string; logo: string; size?: 'sm' | 'md' }) {
  const [imgError, setImgError] = useState(false);
  const sizeClass = size === 'md' ? 'w-14 h-14 rounded-xl' : 'w-7 h-7 rounded-lg';
  const textSize = size === 'md' ? 'text-xl' : 'text-xs';
  if (imgError) {
    return (
      <div className={`${sizeClass} ${getAvatarColor(name)} flex items-center justify-center shrink-0`}>
        <span className={`text-white ${textSize} font-bold`}>{getInitial(name)}</span>
      </div>
    );
  }
  return (
    <img
      src={logo}
      alt={name}
      className={`${sizeClass} bg-gray-50 shrink-0`}
      onError={() => setImgError(true)}
    />
  );
}

export default function ComparePage() {
  const navigate = useNavigate();
  const { compareList, removeFromCompare, clearCompare } = useStore();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [software, setSoftware] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSoftwareData();
  }, [compareList]);

  const loadSoftwareData = async () => {
    setLoading(true);
    try {
      if (compareList.length === 0) {
        setSoftware([]);
        return;
      }
      const result = await softwareAPI.getAll({ ids: compareList.join(',') });
      if (result.success && result.data) {
        const sortedSoftware = compareList
          .map(id => result.data.list?.find(s => s.id === id))
          .filter(Boolean) as Software[];
        setSoftware(sortedSoftware);
      }
    } catch (err) {
      console.error('加载对比软件失败:', err);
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

  if (software.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-20 text-center">
        <span className="text-6xl block mb-4">⚖️</span>
        <h2 className="text-xl font-bold text-gray-700 mb-2">对比列表为空</h2>
        <p className="text-gray-500 mb-6">在软件列表或详情页中，点击对比图标将软件加入对比</p>
        <button onClick={() => navigate('/list')} className="btn-primary">
          浏览软件库
        </button>
      </div>
    );
  }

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

  const getBestValue = (field: keyof CapabilityRadar) => {
    const values = software.map((s) => s.capabilities[field]);
    return Math.max(...values);
  };

  const capabilityFields: { key: keyof CapabilityRadar; label: string }[] = [
    { key: 'usability', label: '易用性' },
    { key: 'functionality', label: '功能性' },
    { key: 'security', label: '安全性' },
    { key: 'valueForMoney', label: '性价比' },
    { key: 'designQuality', label: '界面设计' },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">对比中心</h1>
          <p className="text-gray-500 mt-1">共对比 {software.length} 款软件（最多6款）</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearCompare}
            className="text-sm text-red-500 hover:text-red-600 font-medium"
          >
            清空对比
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {software.map((sw) => (
          <div
            key={sw.id}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2"
          >
            <SoftwareIcon name={sw.name} logo={sw.logo} />
            <span className="text-sm font-medium text-gray-700">{sw.name}</span>
            <button
              onClick={() => removeFromCompare(sw.id)}
              className="text-gray-400 hover:text-red-500 ml-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
          {([
            { key: 'table' as ViewMode, label: '📊 表格视图' },
            { key: 'radar' as ViewMode, label: '🎯 雷达图' },
            { key: 'detail' as ViewMode, label: '📝 详情视图' },
          ]).map((mode) => (
            <button
              key={mode.key}
              onClick={() => setViewMode(mode.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === mode.key
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left p-3 sm:p-4 font-semibold text-gray-700 bg-gray-50/50 whitespace-nowrap">对比项</th>
                {software.map((sw) => (
                <th key={sw.id} className="text-center p-3 sm:p-4 font-semibold text-gray-700 bg-gray-50/50 min-w-[120px] sm:min-w-[160px]">
                  <div className="flex flex-col items-center gap-2">
                    <SoftwareIcon name={sw.name} logo={sw.logo} />
                    {sw.name}
                  </div>
                </th>
              ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">评分</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center">
                    <span className="text-yellow-500">{renderStars(sw.rating)}</span>
                    <span className="ml-1 font-semibold">{sw.rating}</span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">价格</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center">
                    <span className={`font-medium ${
                      sw.price === '免费' ? 'text-green-600' : 'text-gray-700'
                    }`}>{sw.priceValue}</span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">平台</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center text-gray-700">
                    {sw.platform.join(' / ')}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">分类</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center text-gray-700">{sw.category}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">下载量</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center text-gray-700">{sw.downloadCount}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">有无广告</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center">
                    <span className={sw.hasAds ? 'text-orange-500' : 'text-green-500'}>
                      {sw.hasAds ? '含广告' : '无广告'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">开源</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center">
                    <span className={sw.openSource ? 'text-green-500' : 'text-gray-400'}>
                      {sw.openSource ? '是' : '否'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-50">
                <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">科学上网</td>
                {software.map((sw) => (
                  <td key={sw.id} className="p-3 sm:p-4 text-center">
                    <span className={sw.requiresVPN ? 'text-orange-500' : 'text-green-500'}>
                      {sw.requiresVPN ? '需要' : '不需要'}
                    </span>
                  </td>
                ))}
              </tr>
              {capabilityFields.map((field) => (
                <tr key={field.key} className="border-b border-gray-50">
                  <td className="p-3 sm:p-4 text-gray-500 font-medium whitespace-nowrap">{field.label}</td>
                  {software.map((sw) => {
                    const val = sw.capabilities[field.key];
                    const isBest = val === getBestValue(field.key);
                    return (
                      <td key={sw.id} className="p-3 sm:p-4 text-center">
                        <span className={`font-semibold ${isBest ? 'text-green-600' : 'text-gray-700'}`}>
                          {val.toFixed(1)}
                        </span>
                        {isBest && <span className="ml-1 text-xs text-green-500">🏆</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === 'radar' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">能力雷达图对比</h3>
          <RadarChart
            data={software.map((sw) => ({
              name: sw.name,
              capabilities: sw.capabilities,
            }))}
            height={450}
          />
          <div className="mt-4 p-4 bg-gray-50 rounded-xl text-sm text-gray-500">
            <p>💡 雷达图直观展示各软件在易用性、功能性、安全性、性价比和界面设计五个维度的表现。面积越大，综合能力越强。</p>
          </div>
        </div>
      )}

      {viewMode === 'detail' && (
        <div className="space-y-6">
          {software.map((sw) => (
            <div key={sw.id} className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-start gap-4 mb-4">
                <SoftwareIcon name={sw.name} logo={sw.logo} size="md" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{sw.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{sw.shortDescription}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{sw.description}</p>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <h4 className="text-sm font-semibold text-green-700 mb-2">✅ 优点</h4>
                  <ul className="space-y-1">
                    {sw.pros.map((pro, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-1.5">
                        <span className="text-green-500">✓</span> {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-red-600 mb-2">⚠️ 缺点</h4>
                  <ul className="space-y-1">
                    {sw.cons.map((con, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-1.5">
                        <span className="text-red-400">✗</span> {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
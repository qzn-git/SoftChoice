import { useState, useMemo, useContext } from 'react';
import { softwareList } from '@shared/data/software';
import { useStore } from '@/store/useStore';
import type { Software } from '@shared/types';
import RadarChart from '@/components/RadarChart';
import { DarkModeContext } from '@/App';

type ViewMode = 'table' | 'radar' | 'detail';

interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
}

export default function ComparePage({ navigateTo }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { compareList, toggleCompare, clearCompare } = useStore();
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const software = useMemo(() => {
    return compareList
      .map((id) => softwareList.find((s) => s.id === id))
      .filter(Boolean) as Software[];
  }, [compareList]);

  if (software.length === 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-6xl mb-4">⚖️</div>
        <p className={`text-center px-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>对比列表为空</p>
        <p className={`text-sm text-center px-8 mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>在软件列表或详情页中，点击对比图标将软件加入对比</p>
        <button
          onClick={() => navigateTo('list')}
          className="mt-6 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl font-medium"
        >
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

  const capabilityFields = [
    { key: 'usability' as const, label: '易用性' },
    { key: 'functionality' as const, label: '功能性' },
    { key: 'security' as const, label: '安全性' },
    { key: 'valueForMoney' as const, label: '性价比' },
    { key: 'designQuality' as const, label: '界面设计' },
  ];

  const getBestValue = (field: keyof Software['capabilities']) => {
    const values = software.map((s) => s.capabilities[field]);
    return Math.max(...values);
  };

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 ${darkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-100'}`}>
        <div className="flex items-center justify-between mb-3">
          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>对比中心</span>
          <button
            onClick={clearCompare}
            className="text-xs text-red-500 hover:text-red-600 font-medium"
          >
            清空对比
          </button>
        </div>
        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>共对比 {software.length} 款软件（最多6款）</p>
      </header>

      <div className="px-4 py-3">
        <div className="flex flex-wrap gap-2 mb-4">
          {software.map((sw) => (
            <div
              key={sw.id}
              className={`flex items-center gap-2 border rounded-xl px-3 py-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
            >
              <img
                src={sw.logo}
                alt={sw.name}
                className="w-7 h-7 rounded-lg bg-gray-50"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239CA3AF"><text y="18" font-size="14">${sw.name.charAt(0)}</text></svg>`;
                }}
              />
              <span className={`text-sm font-medium ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{sw.name}</span>
              <button
                onClick={() => toggleCompare(sw.id)}
                className={`ml-1 ${darkMode ? 'text-gray-500 hover:text-red-400' : 'text-gray-400 hover:text-red-500'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className={`flex rounded-xl p-1 mb-4 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          {([
            { key: 'table' as ViewMode, label: '📊 表格视图' },
            { key: 'radar' as ViewMode, label: '🎯 雷达图' },
            { key: 'detail' as ViewMode, label: '📝 详情视图' },
          ]).map((mode) => (
            <button
              key={mode.key}
              onClick={() => setViewMode(mode.key)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                viewMode === mode.key
                  ? darkMode
                    ? 'bg-gray-700 text-blue-400'
                    : 'bg-white text-primary-600 shadow-sm'
                  : darkMode
                  ? 'text-gray-500 hover:text-gray-300'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {viewMode === 'table' && (
          <div className={`rounded-2xl border overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                    <th className={`text-left p-3 font-semibold whitespace-nowrap w-24 ${darkMode ? 'text-gray-300 bg-gray-700/50' : 'text-gray-700 bg-gray-50/50'}`}>对比项</th>
                    {software.map((sw) => (
                      <th key={sw.id} className={`text-center p-3 font-semibold min-w-[100px] ${darkMode ? 'text-gray-300 bg-gray-700/50' : 'text-gray-700 bg-gray-50/50'}`}>
                        <div className="flex flex-col items-center gap-2">
                          <img
                            src={sw.logo}
                            alt={sw.name}
                            className="w-10 h-10 rounded-lg bg-gray-50"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239CA3AF"><text y="18" font-size="14">${sw.name.charAt(0)}</text></svg>`;
                            }}
                          />
                          <span className={`truncate max-w-[80px] ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>{sw.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>评分</td>
                    {software.map((sw) => (
                      <td key={sw.id} className="p-3 text-center">
                        <span className="text-yellow-500">{renderStars(sw.rating)}</span>
                        <span className={`ml-1 font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{sw.rating}</span>
                      </td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>价格</td>
                    {software.map((sw) => (
                      <td key={sw.id} className="p-3 text-center">
                        <span className={`font-medium ${
                          sw.price === '免费' ? 'text-green-500' : darkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>{sw.priceValue}</span>
                      </td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>平台</td>
                    {software.map((sw) => (
                      <td key={sw.id} className={`p-3 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {sw.platform.join(' / ')}
                      </td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>分类</td>
                    {software.map((sw) => (
                      <td key={sw.id} className={`p-3 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{sw.category}</td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>下载量</td>
                    {software.map((sw) => (
                      <td key={sw.id} className={`p-3 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{sw.downloadCount}</td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>有无广告</td>
                    {software.map((sw) => (
                      <td key={sw.id} className="p-3 text-center">
                        <span className={sw.hasAds ? 'text-orange-500' : 'text-green-500'}>
                          {sw.hasAds ? '含广告' : '无广告'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>开源</td>
                    {software.map((sw) => (
                      <td key={sw.id} className="p-3 text-center">
                        <span className={sw.openSource ? 'text-green-500' : darkMode ? 'text-gray-500' : 'text-gray-400'}>
                          {sw.openSource ? '是' : '否'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                    <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>科学上网</td>
                    {software.map((sw) => (
                      <td key={sw.id} className="p-3 text-center">
                        <span className={sw.requiresVPN ? 'text-orange-500' : 'text-green-500'}>
                          {sw.requiresVPN ? '需要' : '不需要'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  {capabilityFields.map((field) => (
                    <tr key={field.key} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                      <td className={`p-3 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{field.label}</td>
                      {software.map((sw) => {
                        const val = sw.capabilities[field.key];
                        const isBest = val === getBestValue(field.key);
                        return (
                          <td key={sw.id} className="p-3 text-center">
                            <span className={`font-semibold ${isBest ? 'text-green-500' : darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                              {val.toFixed(1)}
                            </span>
                            {isBest && <span className="ml-1 text-xs">🏆</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === 'radar' && (
          <div className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            <h3 className={`text-base font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>能力雷达图对比</h3>
            <RadarChart
              data={software.map((sw) => ({
                name: sw.name,
                capabilities: sw.capabilities,
              }))}
              height={350}
              darkMode={darkMode}
            />
            <div className={`mt-3 p-3 rounded-xl text-xs ${darkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-50 text-gray-500'}`}>
              <p>💡 雷达图直观展示各软件在易用性、功能性、安全性、性价比和界面设计五个维度的表现。面积越大，综合能力越强。</p>
            </div>
          </div>
        )}

        {viewMode === 'detail' && (
          <div className="space-y-4">
            {software.map((sw) => (
              <div key={sw.id} className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div className="flex items-start gap-3 mb-3">
                  <img
                    src={sw.logo}
                    alt={sw.name}
                    className="w-12 h-12 rounded-xl bg-gray-50"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239CA3AF"><text y="18" font-size="14">${sw.name.charAt(0)}</text></svg>`;
                    }}
                  />
                  <div className="flex-1">
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{sw.name}</h3>
                    <p className={`text-xs mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{sw.shortDescription}</p>
                  </div>
                </div>
                <p className={`text-xs leading-relaxed mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{sw.description}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h4 className="text-xs font-semibold text-green-500 mb-1.5">✅ 优点</h4>
                    <ul className="space-y-1">
                      {sw.pros.map((pro, i) => (
                        <li key={i} className={`text-xs flex items-start gap-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          <span className="text-green-500">✓</span> {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-red-500 mb-1.5">⚠️ 缺点</h4>
                    <ul className="space-y-1">
                      {sw.cons.map((con, i) => (
                        <li key={i} className={`text-xs flex items-start gap-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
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
    </div>
  );
}
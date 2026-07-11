import { useState, useContext } from 'react';
import { softwareList, scenarios, rankings } from '@shared/data/software';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import AISearchDialog from '@/components/AISearchDialog';
import { DarkModeContext } from '@/App';

interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
}

export default function HomePage({ navigateTo }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { setSearchQuery } = useStore();
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigateTo('list', { search: query });
  };

  const handleScenarioClick = (category: string) => {
    navigateTo('list', { category });
  };

  const handleSoftwareClick = (id: string) => {
    navigateTo('detail', { id });
  };

  const hotList = softwareList
    .filter((s) => rankings[0]?.softwareIds.includes(s.id))
    .slice(0, 4);

  const editorPick = softwareList
    .filter((s) => rankings[2]?.softwareIds.includes(s.id))
    .slice(0, 4);

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      {showAIDialog && <AISearchDialog onClose={() => setShowAIDialog(false)} navigateTo={navigateTo} />}

      <section className={`relative overflow-hidden ${darkMode ? 'bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'}`}>
        <div className="absolute inset-0 overflow-hidden">
          <div className={`absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20 blur-3xl ${darkMode ? 'bg-blue-900' : 'bg-blue-200'}`} />
          <div className={`absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl ${darkMode ? 'bg-purple-900' : 'bg-purple-200'}`} />
        </div>
        <div className="relative px-4 pt-8 pb-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <span className="text-white text-lg font-bold">S</span>
            </div>
            <span className="text-xl font-bold">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">SoftChoice</span>
            </span>
          </div>

          <h1 className={`text-2xl font-extrabold leading-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            找到最适合你的
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">软件工具</span>
          </h1>
          <p className={`mt-2 text-sm leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            SoftChoice智能软件推荐平台，基于多维数据分析，帮你从海量软件中精准筛选。
          </p>

          <button
            onClick={() => setShowAIDialog(true)}
            className="mt-4 w-full py-3.5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-lg shadow-purple-200"
          >
            <span className="text-lg">🤖</span>
            <span>AI 对话推荐</span>
          </button>

          <div className="mt-3 relative">
            <input
              type="text"
              placeholder="快速搜索软件名称..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={`w-full px-4 py-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'bg-white border border-gray-200'}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch((e.target as HTMLInputElement).value);
              }}
            />
            <svg className={`absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <button
            onClick={() => navigateTo('list')}
            className="mt-3 w-full py-3.5 bg-blue-600 text-white rounded-xl text-sm font-medium"
          >
            浏览全部软件
          </button>
        </div>
      </section>

      <section className={`px-4 py-4 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>按场景选软件</h2>
          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>点击场景快速查找</span>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {scenarios?.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => handleScenarioClick(scenario.category)}
              className={`rounded-xl p-3 border transition-all duration-200 text-center ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-100'}`}
            >
              <span className="text-xl block mb-1">{scenario.icon}</span>
              <span className={`text-[10px] font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{scenario.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>今日热门</h2>
            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>基于实时数据和用户行为排序</p>
          </div>
          <button onClick={() => navigateTo('list')} className="text-xs text-blue-500 font-medium">
            查看全部 →
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {hotList.map((sw) => (
            <SoftwareCard key={sw.id} software={sw} onSelect={() => handleSoftwareClick(sw.id)} darkMode={darkMode} />
          ))}
        </div>
      </section>

      <section className="px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">编辑精选</h2>
            <p className="text-xs text-gray-400">经过专业评测的优质软件</p>
          </div>
          <button onClick={() => navigateTo('list')} className="text-xs text-blue-500 font-medium">
            查看全部 →
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {editorPick.map((sw) => (
            <SoftwareCard key={sw.id} software={sw} onSelect={() => handleSoftwareClick(sw.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import AISearchDialog from '@/components/AISearchDialog';
import { scenarios, collections, rankings } from '@/data/software';
import { softwareAPI } from '@/api';
import { Software } from '@/types';

export default function HomePage() {
  const navigate = useNavigate();
  const { setSearchQuery } = useStore();
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [hotList, setHotList] = useState<Software[]>([]);
  const [editorPick, setEditorPick] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSoftwareData();
  }, []);

  const loadSoftwareData = async () => {
    setLoading(true);
    try {
      const result = await softwareAPI.getAll({ limit: 20 });
      if (result.success && result.data) {
        const allSoftware = result.data.list || [];
        const hotIds = rankings[0].softwareIds;
        const editorIds = rankings[2].softwareIds;
        setHotList(allSoftware.filter(s => hotIds.includes(s.id)).slice(0, 6));
        setEditorPick(allSoftware.filter(s => editorIds.includes(s.id)).slice(0, 6));
      }
    } catch (err) {
      console.error('加载软件数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleScenarioClick = (scenario: (typeof scenarios)[0]) => {
    navigate(`/list?category=${scenario.category}`);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigate(`/list?search=${encodeURIComponent(query)}`);
  };

  return (
    <div>
      {showAIDialog && <AISearchDialog onClose={() => setShowAIDialog(false)} />}

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200 rounded-full opacity-20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-200 rounded-full opacity-20 blur-3xl" />
        </div>
        <div className="relative w-full max-w-7xl mx-auto px-4 py-10 sm:py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              找到最适合你的
              <span className="gradient-text">软件工具</span>
            </h1>
            <p className="mt-3 sm:mt-5 text-sm sm:text-lg text-gray-500 leading-relaxed">
              SoftChoice 智能软件推荐平台，基于多维数据分析，帮你从海量软件中精准筛选。
              支持场景化搜索、多维度对比、AI智能推荐，让选择不再困难。
            </p>
            <div className="mt-5 sm:mt-8 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={() => setShowAIDialog(true)}
                className="flex-1 sm:flex-[1.6] flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 sm:py-1 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl text-sm sm:text-base font-medium
                         hover:shadow-xl hover:shadow-primary-500/30 transition-all duration-300"
              >
                <span className="text-xl sm:text-2xl shrink-0">🤖</span>
                <div className="text-left">
                  <div className="font-semibold">AI 对话推荐</div>
                  <div className="text-xs sm:text-sm text-white/80 sm:whitespace-nowrap">用自然语言描述需求，AI帮你精准推荐</div>
                </div>
                <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              <div className="relative flex-1 sm:flex-[1] min-w-0 flex">
                <input
                  type="text"
                  placeholder="快速搜索软件名称..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="input-field pl-4 pr-10 py-2.5 sm:py-1 text-sm sm:text-base w-full h-full"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch((e.target as HTMLInputElement).value);
                  }}
                />
                <button
                  onClick={() => handleSearch(searchInput)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
              <button onClick={() => navigate('/list')} className="btn-primary py-2.5 sm:py-2.5 text-sm sm:text-base">
                浏览全部软件
              </button>
            </div>
            <div className="mt-3 sm:mt-4 flex flex-wrap gap-1.5 sm:gap-2">
              <span className="text-xs sm:text-sm text-gray-400">热门搜索：</span>
              {['视频剪辑', '笔记工具', '即时通讯', '修图设计'].map((q) => (
                <button
                  key={q}
                  onClick={() => handleSearch(q)}
                  className="text-xs sm:text-sm text-primary-500 hover:text-primary-600 hover:underline"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">按场景选软件</h2>
          <span className="text-xs sm:text-sm text-gray-400">点击场景快速查找</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => handleScenarioClick(scenario)}
              className="card-hover bg-white rounded-xl p-2 sm:p-4 border border-gray-100 text-center"
            >
              <span className="text-xl sm:text-3xl block mb-1 sm:mb-2">{scenario.icon}</span>
              <span className="text-[10px] sm:text-sm font-medium text-gray-700">{scenario.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">今日热门</h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-0.5 sm:mt-1">基于实时数据和用户行为排序</p>
          </div>
          <button onClick={() => navigate('/list?sort=hot')} className="text-xs sm:text-sm text-primary-500 hover:text-primary-600 font-medium">
            查看全部 →
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {hotList.map((sw) => (
              <SoftwareCard key={sw.id} software={sw} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-8 sm:py-12">
        <div className="w-full max-w-7xl mx-auto px-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">推荐合集</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
            {collections.map((col) => (
              <div
                key={col.id}
                onClick={() => navigate(`/list?collection=${col.id}`)}
                className="card-hover bg-gradient-to-br from-gray-50 to-white rounded-2xl p-3 sm:p-5 border border-gray-100 cursor-pointer"
              >
                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{col.coverImage ? <img src={col.coverImage} alt="" className="w-10 h-10 sm:w-12 sm:h-12" /> : '📦'}</div>
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{col.title}</h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-1.5">{col.description}</p>
                <div className="mt-2 sm:mt-3 flex items-center gap-1 text-xs sm:text-sm text-primary-500 font-medium">
                  查看合集
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">编辑精选</h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-0.5 sm:mt-1">经过专业评测的优质软件</p>
          </div>
          <button onClick={() => navigate('/list?sort=rating')} className="text-xs sm:text-sm text-primary-500 hover:text-primary-600 font-medium">
            查看全部 →
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {editorPick.map((sw) => (
              <SoftwareCard key={sw.id} software={sw} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
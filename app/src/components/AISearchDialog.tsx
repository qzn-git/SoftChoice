import { useState } from 'react';
import { softwareList } from '@shared/data/software';

interface Props {
  onClose: () => void;
}

export default function AISearchDialog({ onClose }: Props) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<typeof softwareList>([]);

  const handleSearch = () => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    
    setTimeout(() => {
      const filtered = softwareList.filter((s) => {
        const queryLower = query.toLowerCase();
        return (
          s.name.toLowerCase().includes(queryLower) ||
          s.shortDescription.toLowerCase().includes(queryLower) ||
          s.description.toLowerCase().includes(queryLower) ||
          s.tags.some((tag) => tag.toLowerCase().includes(queryLower))
        );
      });
      setResults(filtered.slice(0, 6));
      setIsSearching(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl p-4 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <span className="font-semibold text-gray-900">AI智能推荐</span>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="relative mb-4">
          <input
            type="text"
            placeholder="描述你的需求，我来推荐合适的软件..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <button
          onClick={handleSearch}
          disabled={!query.trim() || isSearching}
          className="w-full py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSearching ? '正在分析...' : '开始分析'}
        </button>

        <div className="mt-4 space-y-3">
          <p className="text-xs text-gray-400">热门问题示例：</p>
          <div className="flex flex-wrap gap-2">
            {['好用的笔记软件', '免费的视频剪辑工具', '效率办公软件推荐', '照片编辑软件'].map((example) => (
              <button
                key={example}
                onClick={() => setQuery(example)}
                className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs rounded-full hover:bg-gray-200 transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {results.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-medium text-gray-900 mb-3">为你推荐：</p>
            <div className="space-y-3">
              {results.map((software) => (
                <div
                  key={software.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                >
                  <img
                    src={software.logo}
                    alt={software.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">{software.name}</p>
                    <p className="text-xs text-gray-500 line-clamp-1">{software.shortDescription}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] rounded-md font-medium ${
                    software.price === '免费'
                      ? 'bg-green-50 text-green-600'
                      : 'bg-blue-50 text-blue-600'
                  }`}>
                    {software.priceValue}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="h-8" />
      </div>
    </div>
  );
}
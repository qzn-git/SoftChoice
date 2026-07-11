import { useState, useMemo, useRef, useEffect, useContext } from 'react';
import { softwareList, collections } from '@shared/data/software';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import AISearchDialog from '@/components/AISearchDialog';
import { DarkModeContext } from '@/App';

interface CascadingSelectProps {
  value: string;
  onChange: (value: string) => void;
  groups: { label: string; children: { value: string; label: string }[] }[];
}

function CascadingSelect({ value, onChange, groups }: CascadingSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveGroup(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedLabel = groups.flatMap((g) => g.children).find((c) => c.value === value)?.label || '全部分类';

  const activeGroupData = groups.find((g) => g.label === activeGroup);
  const activeChildren = activeGroupData?.children || [];

  const handlePrimaryClick = (groupLabel: string, children: { value: string; label: string }[]) => {
    if (children.length === 0) {
      setOpen(false);
      setActiveGroup(null);
      return;
    }
    setActiveGroup(groupLabel);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => { setOpen(!open); setActiveGroup(null); }}
        className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-[10px] text-left focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between"
      >
        <span className="truncate">{selectedLabel}</span>
        <svg className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden flex">
          <div className="w-32 border-r border-gray-100 max-h-48 overflow-y-auto">
            <button
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className={`w-full text-left px-2 py-1.5 text-[10px] hover:bg-blue-50 transition-colors ${
                value === '' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
              }`}
            >
              全部分类
            </button>
            {groups.map((g) => (
              <button
                key={g.label}
                onClick={() => handlePrimaryClick(g.label, g.children)}
                onMouseEnter={() => { if (g.children.length > 0) setActiveGroup(g.label); }}
                className={`w-full text-left px-2 py-1.5 text-[10px] hover:bg-blue-50 flex items-center justify-between transition-colors ${
                  activeGroup === g.label ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                }`}
              >
                <span className="truncate">{g.label}</span>
                {g.children.length > 0 && (
                  <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          {activeGroup && activeChildren.length > 0 && (
            <div className="w-32 max-h-48 overflow-y-auto">
              {activeChildren.map((c) => (
                <button
                  key={c.value}
                  onClick={() => {
                    onChange(c.value);
                    setOpen(false);
                    setActiveGroup(null);
                  }}
                  className={`w-full text-left px-2 py-1.5 text-[10px] hover:bg-blue-50 transition-colors ${
                    c.value === value ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface Props {
  navigateTo: (page: string, params?: Record<string, string>) => void;
  search?: string;
  category?: string;
  collection?: string;
}

const platforms: { value: string; label: string }[] = [
  { value: '', label: '全部平台' },
  { value: 'iOS', label: 'iOS' },
  { value: 'Android', label: 'Android' },
  { value: 'Windows', label: 'Windows' },
  { value: 'macOS', label: 'macOS' },
  { value: 'Web', label: 'Web' },
  { value: '小程序', label: '小程序' },
];

const priceTypes: { value: string; label: string }[] = [
  { value: '', label: '全部价格' },
  { value: '免费', label: '免费' },
  { value: '订阅', label: '订阅' },
  { value: '买断', label: '买断' },
  { value: '免费增值', label: '免费增值' },
];

const sortOptions: { value: string; label: string }[] = [
  { value: 'rating', label: '综合评分' },
  { value: 'hot', label: '热度最高' },
  { value: 'reviewCount', label: '好评率' },
  { value: 'releaseDate', label: '最新上架' },
];

export default function ListPage({ navigateTo, search, category, collection }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const {
    searchQuery,
    setSearchQuery,
    selectedPlatform,
    setSelectedPlatform,
    selectedCategory,
    setSelectedCategory,
    selectedPriceType,
    setSelectedPriceType,
    sortBy,
    setSortBy,
    categories,
    userSoftwares,
    deletedSoftwareIds,
  } = useStore();

  const [showAIDialog, setShowAIDialog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [inputValue, setInputValue] = useState(search || searchQuery || '');
  const [minRating, setMinRating] = useState(0);
  const [noAdsOnly, setNoAdsOnly] = useState(false);
  const [noVpnOnly, setNoVpnOnly] = useState(false);
  const [openSourceOnly, setOpenSourceOnly] = useState(false);

  const effectiveCategory = category || selectedCategory;
  const effectiveSearch = searchQuery;
  const collectionFromUrl = collection;

  const primaryCategories = useMemo(() => {
    const primaryCats = categories.filter(c => !c.parentId);
    return [
      { value: '', label: '全部分类', children: [] },
      ...primaryCats.map(p => ({
        value: p.name,
        label: p.name,
        children: categories.filter(c => c.parentId === p.id).map(c => c.name),
      })),
    ];
  }, [categories]);

  const filteredSoftware = useMemo(() => {
    let result = [...softwareList, ...userSoftwares].filter((s) => !deletedSoftwareIds.includes(s.id));

    if (collectionFromUrl) {
      const collectionData = collections.find((c) => c.id === collectionFromUrl);
      if (collectionData) {
        result = result.filter((s) => collectionData.softwareIds.includes(s.id));
      }
    }

    if (effectiveSearch) {
      const q = effectiveSearch.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q)) ||
          s.category.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }

    if (selectedPlatform) {
      result = result.filter((s) => s.platform.includes(selectedPlatform as any));
    }

    if (effectiveCategory) {
      result = result.filter((s) => s.category === effectiveCategory);
    }

    if (selectedPriceType) {
      result = result.filter((s) => s.price === selectedPriceType);
    }

    if (minRating > 0) {
      result = result.filter((s) => s.rating >= minRating);
    }

    if (noAdsOnly) {
      result = result.filter((s) => !s.hasAds);
    }

    if (noVpnOnly) {
      result = result.filter((s) => !s.requiresVPN);
    }

    if (openSourceOnly) {
      result = result.filter((s) => s.openSource);
    }

    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'hot':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'reviewCount':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'releaseDate':
        result.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
    }

    return result;
  }, [
    effectiveSearch,
    selectedPlatform,
    effectiveCategory,
    selectedPriceType,
    sortBy,
    minRating,
    noAdsOnly,
    noVpnOnly,
    openSourceOnly,
    collectionFromUrl,
    userSoftwares,
    deletedSoftwareIds,
  ]);

  const handleSoftwareClick = (id: string) => {
    navigateTo('detail', { id });
  };

  const handleResetFilters = () => {
    setSelectedPlatform('');
    setSelectedCategory('');
    setSelectedPriceType('');
    setMinRating(0);
    setNoAdsOnly(false);
    setNoVpnOnly(false);
    setOpenSourceOnly(false);
  };

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {showAIDialog && <AISearchDialog onClose={() => setShowAIDialog(false)} navigateTo={navigateTo} />}

      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 ${darkMode ? 'bg-gray-800/95 border-gray-700' : 'bg-white/95 border-gray-100'}`}>
        <div className="relative">
          <input
            type="text"
            placeholder="快速搜索软件名称..."
            className={`w-full pl-4 pr-12 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? 'bg-gray-700 border border-gray-600 text-white placeholder-gray-500' : 'bg-gray-50 border border-gray-200'}`}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setSearchQuery((e.target as HTMLInputElement).value);
            }}
          />
          <button
            onClick={() => setSearchQuery(inputValue)}
            className={`absolute right-2 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-gray-400 hover:text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          {inputValue && (
            <button
              onClick={() => { setInputValue(''); setSearchQuery(''); }}
              className={`absolute right-7 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </header>

      <div className={`border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h3 className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>筛选条件</h3>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}
              >
                <span className="text-xs">{showFilters ? '▲' : '▼'}</span>
              </button>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-xs text-blue-500 hover:text-blue-600"
            >
              重置
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="px-4 pb-4">
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>平台</label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className={`w-full mt-1 px-3 py-2 rounded-lg text-[10px] focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none ${darkMode ? 'bg-gray-700 border border-gray-600 text-white' : 'bg-gray-50 border border-gray-200'}`}
                >
                  {platforms.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>分类</label>
                <CascadingSelect
                  value={effectiveCategory}
                  onChange={setSelectedCategory}
                  groups={primaryCategories.filter((p) => p.value !== '').map((p) => ({
                    label: p.label,
                    children: p.children.map((c) => ({ value: c, label: c })),
                  }))}
                />
              </div>
              <div>
                <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>价格</label>
                <select
                  value={selectedPriceType}
                  onChange={(e) => setSelectedPriceType(e.target.value)}
                  className={`w-full mt-1 px-3 py-2 rounded-lg text-[10px] focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none ${darkMode ? 'bg-gray-700 border border-gray-600 text-white' : 'bg-gray-50 border border-gray-200'}`}
                >
                  {priceTypes.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className={`text-[10px] font-medium uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                最低评分: {minRating}
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full mt-1.5 accent-blue-500"
              />
            </div>

            <div className="flex justify-between">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noAdsOnly}
                  onChange={(e) => setNoAdsOnly(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-blue-500"
                />
                <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>无广告</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noVpnOnly}
                  onChange={(e) => setNoVpnOnly(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-blue-500"
                />
                <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>无需科学上网</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openSourceOnly}
                  onChange={(e) => setOpenSourceOnly(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-blue-500"
                />
                <span className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>仅开源软件</span>
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
            共 <strong>{filteredSoftware.length}</strong> 款
          </span>
          <div className={`flex rounded-lg p-0.5 ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value)}
                className={`px-2 py-1 text-[10px] font-medium rounded-md transition-all whitespace-nowrap ${
                  sortBy === opt.value
                    ? (darkMode ? 'bg-gray-700 text-blue-400' : 'bg-white text-blue-600 shadow-sm')
                    : (darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700')
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        {filteredSoftware.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <span className="text-5xl block mb-4">🔍</span>
            <h3 className={`text-base font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-700'}`}>没有找到匹配的软件</h3>
            <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>试试调整筛选条件或搜索关键词</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filteredSoftware.map((sw) => (
              <SoftwareCard key={sw.id} software={sw} onSelect={() => handleSoftwareClick(sw.id)} darkMode={darkMode} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import AISearchDialog from '@/components/AISearchDialog';
import CascadingSelect from '@/components/CascadingSelect';
import MiniSelect from '@/components/MiniSelect';
import { softwareAPI } from '@/api';
import { Software } from '@/types';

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

export default function SoftwareListPage() {
  const [searchParams] = useSearchParams();
  const searchFromUrl = searchParams.get('search') || '';
  const categoryFromUrl = searchParams.get('category') || '';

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
  } = useStore();

  const [softwareList, setSoftwareList] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);

  const dynamicPrimaryCategories = useMemo(() => {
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

  const [showFilters, setShowFilters] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [noAdsOnly, setNoAdsOnly] = useState(false);
  const [noVpnOnly, setNoVpnOnly] = useState(false);
  const [openSourceOnly, setOpenSourceOnly] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const effectiveCategory = categoryFromUrl || selectedCategory;

  useEffect(() => {
    if (searchFromUrl) {
      setSearchQuery(searchFromUrl);
      setInputValue(searchFromUrl);
    }
  }, [searchFromUrl]);

  useEffect(() => {
    loadSoftwareData();
  }, [searchQuery, selectedPlatform, effectiveCategory, selectedPriceType, sortBy]);

  const loadSoftwareData = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedPlatform) params.platform = selectedPlatform;
      if (effectiveCategory) params.category = effectiveCategory;
      if (selectedPriceType) params.price = selectedPriceType;
      if (sortBy) params.sort = sortBy;
      
      const result = await softwareAPI.getAll({ ...params, limit: 100 });
      if (result.success && result.data) {
        setSoftwareList(result.data.list || []);
      }
    } catch (err) {
      console.error('加载软件列表失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSoftware = useMemo(() => {
    let result = [...softwareList];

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

    return result;
  }, [softwareList, minRating, noAdsOnly, noVpnOnly, openSourceOnly]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {showAIDialog && <AISearchDialog onClose={() => setShowAIDialog(false)} />}

      <div className="relative mb-4 max-w-[400px]">
        <input
          type="text"
          placeholder="快速搜索软件名称..."
          className="input-field pl-4 pr-16 py-2.5 text-sm w-full"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setSearchQuery((e.target as HTMLInputElement).value);
          }}
        />
        <button
          onClick={() => setSearchQuery(inputValue)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-500 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        {inputValue && (
          <button
            onClick={() => { setInputValue(''); setSearchQuery(''); }}
            className="absolute right-9 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-gray-900">筛选条件</h3>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden text-gray-400 hover:text-gray-600"
                >
                  <span className="text-xs">{showFilters ? '▲' : '▼'}</span>
                </button>
              </div>
              <button
                onClick={() => {
                  setSelectedPlatform('');
                  setSelectedCategory('');
                  setSelectedPriceType('');
                  setMinRating(0);
                  setNoAdsOnly(false);
                  setNoVpnOnly(false);
                  setOpenSourceOnly(false);
                }}
                className="text-xs text-primary-500 hover:text-primary-600"
              >
                重置
              </button>
            </div>

            <div className={`${showFilters ? '' : 'hidden'} lg:block`}>
            <div className="space-y-5">
              <div className="flex gap-2 lg:block lg:space-y-3">
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">平台</label>
                  <div className="lg:hidden">
                    <MiniSelect
                      value={selectedPlatform}
                      onChange={setSelectedPlatform}
                      options={platforms}
                    />
                  </div>
                  <select
                    value={selectedPlatform}
                    onChange={(e) => setSelectedPlatform(e.target.value)}
                    className="hidden lg:block input-field mt-1.5 text-sm"
                  >
                    {platforms.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">分类</label>
                  <CascadingSelect
                    value={effectiveCategory}
                    onChange={setSelectedCategory}
                    groups={dynamicPrimaryCategories.filter((p) => p.value !== '').map((p) => ({
                      label: p.label,
                      children: p.children.map((c) => ({ value: c, label: c })),
                    }))}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">价格</label>
                  <div className="lg:hidden">
                    <MiniSelect
                      value={selectedPriceType}
                      onChange={setSelectedPriceType}
                      options={priceTypes}
                    />
                  </div>
                  <select
                    value={selectedPriceType}
                    onChange={(e) => setSelectedPriceType(e.target.value)}
                    className="hidden lg:block input-field mt-1.5 text-sm"
                  >
                    {priceTypes.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                  最低评分: {minRating}
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-full mt-1.5 accent-primary-500"
                />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noAdsOnly}
                    onChange={(e) => setNoAdsOnly(e.target.checked)}
                    className="w-3 h-3 rounded accent-primary-500"
                  />
                  <span className="text-[10px] lg:text-xs text-gray-600">无广告</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noVpnOnly}
                    onChange={(e) => setNoVpnOnly(e.target.checked)}
                    className="w-3 h-3 rounded accent-primary-500"
                  />
                  <span className="text-[10px] lg:text-xs text-gray-600">无需科学上网</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openSourceOnly}
                    onChange={(e) => setOpenSourceOnly(e.target.checked)}
                    className="w-3 h-3 rounded accent-primary-500"
                  />
                  <span className="text-[10px] lg:text-xs text-gray-600">仅开源软件</span>
                </label>
              </div>
            </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <span className="text-sm text-gray-500">
              共 <strong>{filteredSoftware.length}</strong> 款
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">排序：</span>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-all whitespace-nowrap ${
                      sortBy === opt.value
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500" />
            </div>
          ) : filteredSoftware.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl block mb-4">🔍</span>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">没有找到匹配的软件</h3>
              <p className="text-gray-500">试试调整筛选条件或搜索关键词</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-1.5 sm:gap-4">
              {filteredSoftware.map((sw) => (
                <SoftwareCard key={sw.id} software={sw} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
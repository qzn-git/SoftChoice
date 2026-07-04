import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { softwareList, collections } from '@/data/software';
import { useStore } from '@/store/useStore';
import SoftwareCard from '@/components/SoftwareCard';
import { Platform, Category, PriceType } from '@/types';

const platforms: { value: string; label: string }[] = [
  { value: '', label: '全部平台' },
  { value: 'iOS', label: 'iOS' },
  { value: 'Android', label: 'Android' },
  { value: 'Windows', label: 'Windows' },
  { value: 'macOS', label: 'macOS' },
  { value: 'Web', label: 'Web' },
  { value: '小程序', label: '小程序' },
];

const categories: { value: string; label: string }[] = [
  { value: '', label: '全部分类' },
  { value: '文档处理', label: '文档处理' },
  { value: '即时通讯', label: '即时通讯' },
  { value: '修图设计', label: '修图设计' },
  { value: '视频剪辑', label: '视频剪辑' },
  { value: '视频播放', label: '视频播放' },
  { value: '笔记工具', label: '笔记工具' },
  { value: '项目管理', label: '项目管理' },
  { value: '代码开发', label: '代码开发' },
  { value: '财务管理', label: '财务管理' },
  { value: '社交交友', label: '社交交友' },
  { value: '浏览器', label: '浏览器' },
  { value: '安全工具', label: '安全工具' },
  { value: '游戏娱乐', label: '游戏娱乐' },
  { value: '音乐音频', label: '音乐音频' },
  { value: '云存储', label: '云存储' },
  { value: '阅读学习', label: '阅读学习' },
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
  const collectionFromUrl = searchParams.get('collection') || '';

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
    userSoftwares,
  } = useStore();

  const [showFilters, setShowFilters] = useState(true);
  const [minRating, setMinRating] = useState(0);
  const [noAdsOnly, setNoAdsOnly] = useState(false);
  const [noVpnOnly, setNoVpnOnly] = useState(false);
  const [openSourceOnly, setOpenSourceOnly] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);

  const effectiveCategory = categoryFromUrl || selectedCategory;
  const effectiveSearch = searchFromUrl || searchQuery;

  const filteredSoftware = useMemo(() => {
    let result = [...softwareList, ...userSoftwares];

    if (collectionFromUrl) {
      const collection = collections.find((c) => c.id === collectionFromUrl);
      if (collection) {
        result = result.filter((s) => collection.softwareIds.includes(s.id));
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
      result = result.filter((s) => s.platform.includes(selectedPlatform as Platform));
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
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">软件库</h1>
        <p className="text-gray-500 mt-1">
          {effectiveSearch
            ? `搜索 "${effectiveSearch}" 的结果`
            : `共 ${filteredSoftware.length} 款软件`}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className={`lg:w-64 shrink-0 ${showFilters ? '' : 'hidden lg:block'}`}>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">筛选条件</h3>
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

            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">平台</label>
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="input-field mt-1.5 text-sm"
                >
                  {platforms.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">分类</label>
                <select
                  value={effectiveCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-field mt-1.5 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">价格</label>
                <select
                  value={selectedPriceType}
                  onChange={(e) => setSelectedPriceType(e.target.value)}
                  className="input-field mt-1.5 text-sm"
                >
                  {priceTypes.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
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

              <div className="space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noAdsOnly}
                    onChange={(e) => setNoAdsOnly(e.target.checked)}
                    className="rounded accent-primary-500"
                  />
                  <span className="text-sm text-gray-700">无广告</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noVpnOnly}
                    onChange={(e) => setNoVpnOnly(e.target.checked)}
                    className="rounded accent-primary-500"
                  />
                  <span className="text-sm text-gray-700">无需科学上网</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openSourceOnly}
                    onChange={(e) => setOpenSourceOnly(e.target.checked)}
                    className="rounded accent-primary-500"
                  />
                  <span className="text-sm text-gray-700">仅开源软件</span>
                </label>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden btn-outline text-sm py-1.5 px-3"
              >
                {showFilters ? '隐藏筛选' : '显示筛选'}
              </button>
              <span className="text-sm text-gray-500">
                共 <strong>{filteredSoftware.length}</strong> 款
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">排序：</span>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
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

          {filteredSoftware.length === 0 ? (
            <div className="text-center py-20">
              <span className="text-6xl block mb-4">🔍</span>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">没有找到匹配的软件</h3>
              <p className="text-gray-500">试试调整筛选条件或搜索关键词</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { softwareList, priceTrackings } from '@/data/software';
import { useStore } from '@/store/useStore';
import RadarChart from '@/components/RadarChart';
import SoftwareCard from '@/components/SoftwareCard';
import { Software } from '@/types';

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

export default function SoftwareDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { favorites, compareList, toggleFavorite, toggleCompare, userSoftwares } = useStore();
  const [imgError, setImgError] = useState(false);

  const software = softwareList.find((s) => s.id === id) || userSoftwares.find((s) => s.id === id);

  if (!software) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <span className="text-6xl block mb-4">😕</span>
        <h2 className="text-xl font-bold text-gray-700 mb-2">软件未找到</h2>
        <button onClick={() => navigate('/')} className="btn-primary mt-4">返回首页</button>
      </div>
    );
  }

  const isFav = favorites.includes(software.id);
  const isComp = compareList.includes(software.id);
  const priceTracking = priceTrackings.find((p) => p.softwareId === software.id);
  const alternatives = software.alternatives
    .map((id) => softwareList.find((s) => s.id === id))
    .filter(Boolean) as Software[];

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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link to="/list" className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          ← 返回软件库
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-start gap-5">
              {imgError ? (
                <div className={`w-20 h-20 rounded-2xl ${getAvatarColor(software.name)} flex items-center justify-center shrink-0`}>
                  <span className="text-white text-3xl font-bold">{getInitial(software.name)}</span>
                </div>
              ) : (
                <img
                  src={software.logo}
                  alt={software.name}
                  className="w-20 h-20 rounded-2xl object-cover bg-gray-50 shrink-0"
                  onError={() => setImgError(true)}
                />
              )}
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">{software.name}</h1>
                <p className="text-gray-500 mt-1.5">{software.shortDescription}</p>
                <div className="flex items-center gap-4 mt-3 flex-wrap">
                  <span className="text-yellow-500 text-lg font-medium">{renderStars(software.rating)}</span>
                  <span className="text-lg font-semibold text-gray-900">{software.rating}</span>
                  <span className="text-sm text-gray-400">{software.reviewCount.toLocaleString()} 评价</span>
                  <span className="text-sm text-gray-400">{software.downloadCount} 下载</span>
                </div>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  {software.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg">
                      {tag}
                    </span>
                  ))}
                  <span className={`px-2.5 py-1 text-xs rounded-lg font-medium ${
                    software.price === '免费'
                      ? 'bg-green-50 text-green-600'
                      : software.price === '买断'
                      ? 'bg-blue-50 text-blue-600'
                      : 'bg-purple-50 text-purple-600'
                  }`}>
                    {software.priceValue}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => toggleFavorite(software.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isFav
                    ? 'bg-red-50 text-red-500 border border-red-200'
                    : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-500'
                }`}
              >
                <svg className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {isFav ? '已收藏' : '收藏'}
              </button>
              <button
                onClick={() => toggleCompare(software.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isComp
                    ? 'bg-primary-50 text-primary-600 border border-primary-200'
                    : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-primary-50 hover:text-primary-500'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                {isComp ? '已加入对比' : '加入对比'}
              </button>
              <a
                href={software.officialSite}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm py-2.5"
              >
                访问官网
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">软件介绍</h2>
            <p className="text-gray-600 leading-relaxed">{software.description}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">能力雷达图</h2>
            <RadarChart
              data={[{ name: software.name, capabilities: software.capabilities }]}
              height={300}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-green-700 mb-3">✅ 优点</h2>
              <ul className="space-y-2">
                {software.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-red-600 mb-3">⚠️ 缺点</h2>
              <ul className="space-y-2">
                {software.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-red-400 mt-0.5">✗</span>
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {alternatives.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">替代软件</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {alternatives.map((alt) => (
                  <SoftwareCard key={alt.id} software={alt} showCompare={false} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">基本信息</h3>
            <div className="space-y-3">
              <InfoRow label="开发商" value={software.developer} />
              <InfoRow label="版本" value={software.version} />
              <InfoRow label="发布日期" value={software.releaseDate} />
              <InfoRow label="最近更新" value={software.lastUpdateDate} />
              <InfoRow label="下载量" value={software.downloadCount} />
              <InfoRow label="安装包大小" value={software.appSize} />
              <InfoRow label="平台" value={software.platform.join(' / ')} />
              <InfoRow label="类别" value={software.category} />
              <InfoRow label="价格" value={software.priceValue} />
              {software.openSource && (
                <>
                  <InfoRow label="开源协议" value={software.openSourceLicense || '未知'} />
                  {software.repoUrl && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">代码仓库</span>
                      <a href={software.repoUrl} target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline truncate ml-2">
                        {software.repoUrl.replace('https://', '')}
                      </a>
                    </div>
                  )}
                </>
              )}
              <InfoRow label="广告" value={software.hasAds ? '含广告' : '无广告'} />
              <InfoRow label="科学上网" value={software.requiresVPN ? '需要' : '不需要'} />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">系统要求</h3>
            <div className="space-y-2">
              {software.systemRequirements.map((req, i) => (
                <div key={i} className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                  {req}
                </div>
              ))}
            </div>
          </div>

          {priceTracking && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">💰 价格追踪</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">历史最低</span>
                  <span className="text-green-600 font-semibold">¥{priceTracking.lowestPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">历史最高</span>
                  <span className="text-red-500 font-semibold">¥{priceTracking.highestPrice}</span>
                </div>
                {priceTracking.blackFridayDeal && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">黑五促销</span>
                    <span className="text-orange-500 font-semibold">有折扣</span>
                  </div>
                )}
              </div>
              {priceTracking.tip && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                  💡 {priceTracking.tip}
                </div>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">下载渠道</h3>
            <a
              href={software.downloadLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center btn-primary text-sm mb-2"
            >
              官方下载
            </a>
            <a
              href={software.officialSite}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center btn-outline text-sm"
            >
              访问官网
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-900 font-medium text-right ml-2">{value}</span>
    </div>
  );
}
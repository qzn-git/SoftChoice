import { useState } from 'react';
import { softwareList } from '@/data/software';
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

function SoftwareIcon({ name, logo }: { name: string; logo: string }) {
  const [imgError, setImgError] = useState(false);
  if (imgError) {
    return (
      <div className={`w-7 h-7 rounded-lg ${getAvatarColor(name)} flex items-center justify-center`}>
        <span className="text-white text-xs font-bold">{getInitial(name)}</span>
      </div>
    );
  }
  return (
    <img
      src={logo}
      alt={name}
      className="w-7 h-7 rounded-lg bg-gray-50"
      onError={() => setImgError(true)}
    />
  );
}

export default function AdminPage() {
  const [softwares, setSoftwares] = useState<Software[]>(softwareList);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState('');

  const filtered = softwares.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.category.includes(filter)
  );

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该软件吗？')) {
      setSoftwares((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setShowAddForm(false);
  };

  const handleFieldChange = (id: string, field: keyof Software, value: string) => {
    setSoftwares((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">后台管理</h1>
          <p className="text-gray-500 mt-1">管理软件库、审核内容</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="搜索软件..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-field w-48 text-sm"
          />
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setEditingId(null);
            }}
            className="btn-primary text-sm"
          >
            + 添加软件
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="text-3xl font-bold text-primary-600">{softwares.length}</div>
          <div className="text-sm text-gray-500 mt-1">软件总数</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="text-3xl font-bold text-green-600">
            {softwares.filter((s) => s.price === '免费').length}
          </div>
          <div className="text-sm text-gray-500 mt-1">免费软件</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="text-3xl font-bold text-purple-600">
            {new Set(softwares.map((s) => s.category)).size}
          </div>
          <div className="text-sm text-gray-500 mt-1">分类数量</div>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">添加新软件</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input placeholder="软件名称" className="input-field text-sm" />
            <input placeholder="分类" className="input-field text-sm" />
            <input placeholder="价格" className="input-field text-sm" />
            <input placeholder="开发商" className="input-field text-sm" />
            <input placeholder="版本号" className="input-field text-sm" />
            <input placeholder="下载链接" className="input-field text-sm" />
          </div>
          <textarea
            placeholder="软件简介..."
            className="input-field mt-3 text-sm"
            rows={3}
          />
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => setShowAddForm(false)} className="btn-outline text-sm">
              取消
            </button>
            <button className="btn-primary text-sm">确认添加</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left p-4 font-semibold text-gray-700">ID</th>
                <th className="text-left p-4 font-semibold text-gray-700">名称</th>
                <th className="text-left p-4 font-semibold text-gray-700">分类</th>
                <th className="text-left p-4 font-semibold text-gray-700">价格</th>
                <th className="text-left p-4 font-semibold text-gray-700">评分</th>
                <th className="text-left p-4 font-semibold text-gray-700">平台</th>
                <th className="text-left p-4 font-semibold text-gray-700">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sw) => (
                <tr key={sw.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="p-4 text-gray-400 font-mono text-xs">{sw.id}</td>
                  <td className="p-4">
                    {editingId === sw.id ? (
                      <input
                        value={sw.name}
                        onChange={(e) => handleFieldChange(sw.id, 'name', e.target.value)}
                        className="input-field text-sm py-1"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <SoftwareIcon name={sw.name} logo={sw.logo} />
                        <span className="font-medium text-gray-900">{sw.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    {editingId === sw.id ? (
                      <input
                        value={sw.category}
                        onChange={(e) => handleFieldChange(sw.id, 'category', e.target.value)}
                        className="input-field text-sm py-1 w-24"
                      />
                    ) : (
                      <span className="text-gray-600">{sw.category}</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      sw.price === '免费'
                        ? 'bg-green-50 text-green-600'
                        : sw.price === '买断'
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-purple-50 text-purple-600'
                    }`}>
                      {sw.price}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-yellow-500 mr-1">★</span>
                    <span className="font-medium text-gray-700">{sw.rating}</span>
                  </td>
                  <td className="p-4 text-gray-600">{sw.platform.slice(0, 2).join(', ')}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      {editingId === sw.id ? (
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded-lg hover:bg-green-100"
                        >
                          保存
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEdit(sw.id)}
                          className="text-xs px-2 py-1 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100"
                        >
                          编辑
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(sw.id)}
                        className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
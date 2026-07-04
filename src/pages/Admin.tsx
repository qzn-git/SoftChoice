import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { softwareList } from '@/data/software';
import { Software } from '@/types';
import { useStore } from '@/store/useStore';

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
  const navigate = useNavigate();
  const { currentUser, users, loginLogs, addUser, deleteUser, getTodayLoginLogs } = useStore();
  const [softwares, setSoftwares] = useState<Software[]>(softwareList);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'software' | 'users' | 'logs'>('software');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addUserError, setAddUserError] = useState('');
  const [addUserSuccess, setAddUserSuccess] = useState('');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">需要管理员权限</h1>
        <p className="text-gray-500 mb-6">请使用管理员账号登录后访问此页面</p>
        <button
          onClick={() => navigate('/login')}
          className="btn-primary text-sm"
        >
          前往登录
        </button>
      </div>
    );
  }

  const todayLogs = getTodayLoginLogs();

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

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserError('');
    setAddUserSuccess('');

    if (newUsername.trim().length < 3) {
      setAddUserError('用户名至少需要3个字符');
      return;
    }
    if (newPassword.length < 4) {
      setAddUserError('密码至少需要4个字符');
      return;
    }

    const result = addUser({
      id: `user-${Date.now()}`,
      username: newUsername.trim(),
      password: newPassword,
      role: 'user',
      createdAt: new Date().toISOString(),
    });

    if (result.success) {
      setAddUserSuccess(result.message);
      setNewUsername('');
      setNewPassword('');
    } else {
      setAddUserError(result.message);
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('确定要删除该用户吗？')) {
      deleteUser(userId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">后台管理</h1>
          <p className="text-gray-500 mt-1">管理软件库、用户和登录日志</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            👤 {currentUser.username}（管理员）
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
            {users.filter((u) => u.role === 'user').length}
          </div>
          <div className="text-sm text-gray-500 mt-1">普通用户数</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="text-3xl font-bold text-amber-600">{todayLogs.length}</div>
          <div className="text-sm text-gray-500 mt-1">今日登录次数</div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {(['software', 'users', 'logs'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab === 'software' ? '📦 软件管理' : tab === 'users' ? '👥 用户管理' : '📋 登录日志'}
          </button>
        ))}
      </div>

      {activeTab === 'software' && (
        <>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="搜索软件..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="input-field w-48 text-sm"
              />
            </div>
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
        </>
      )}

      {activeTab === 'users' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900">用户列表</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50">
                        <th className="text-left p-4 font-semibold text-gray-700">用户名</th>
                        <th className="text-left p-4 font-semibold text-gray-700">角色</th>
                        <th className="text-left p-4 font-semibold text-gray-700">注册时间</th>
                        <th className="text-left p-4 font-semibold text-gray-700">最后登录</th>
                        <th className="text-left p-4 font-semibold text-gray-700">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded-full ${user.role === 'admin' ? 'bg-amber-500' : 'bg-primary-500'} flex items-center justify-center`}>
                                <span className="text-white text-xs font-bold">
                                  {user.username.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span className="font-medium text-gray-900">{user.username}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              user.role === 'admin'
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-blue-50 text-blue-600'
                            }`}>
                              {user.role === 'admin' ? '管理员' : '普通用户'}
                            </span>
                          </td>
                          <td className="p-4 text-gray-600">
                            {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                          </td>
                          <td className="p-4 text-gray-600">
                            {user.lastLoginAt
                              ? new Date(user.lastLoginAt).toLocaleString('zh-CN')
                              : '从未登录'}
                          </td>
                          <td className="p-4">
                            {user.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-xs px-2 py-1 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                              >
                                删除
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">添加普通用户</h3>
                <form onSubmit={handleAddUser} className="space-y-3">
                  {addUserError && (
                    <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-xl">{addUserError}</div>
                  )}
                  {addUserSuccess && (
                    <div className="bg-green-50 text-green-600 text-sm px-4 py-2 rounded-xl">{addUserSuccess}</div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">用户名</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="至少3个字符"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm
                               focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">密码</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="至少4个字符"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm
                               focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-primary-500 text-white rounded-xl text-sm font-medium
                             hover:bg-primary-600 transition-all duration-200"
                  >
                    添加用户
                  </button>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">今日登录日志</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date().toLocaleDateString('zh-CN')} · 共 {todayLogs.length} 条记录
            </p>
          </div>
          {todayLogs.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <div className="text-4xl mb-2">📋</div>
              <p>今日暂无登录记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left p-4 font-semibold text-gray-700">用户名</th>
                    <th className="text-left p-4 font-semibold text-gray-700">登录时间</th>
                    <th className="text-left p-4 font-semibold text-gray-700">IP地址</th>
                  </tr>
                </thead>
                <tbody>
                  {todayLogs.slice().reverse().map((log) => (
                    <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="p-4">
                        <span className="font-medium text-gray-900">{log.username}</span>
                      </td>
                      <td className="p-4 text-gray-600">
                        {new Date(log.loginTime).toLocaleTimeString('zh-CN')}
                      </td>
                      <td className="p-4 text-gray-500 font-mono text-xs">{log.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
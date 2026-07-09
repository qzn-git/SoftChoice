import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Software, User, LoginLog } from '@/types';
import { useStore } from '@/store/useStore';
import { softwareAPI, userAPI } from '@/api';
import { ConfirmModal } from '@/components/ConfirmModal';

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



function SoftwareIcon({ name, logo, className }: { name: string; logo: string; className?: string }) {
  const [imgError, setImgError] = useState(false);
  if (imgError) {
    return (
      <div className={`w-7 h-7 rounded-lg ${getAvatarColor(name)} flex items-center justify-center ${className || ''}`}>
        <span className="text-white text-xs font-bold">{getInitial(name)}</span>
      </div>
    );
  }
  return (
    <img
      src={logo}
      alt={name}
      className={`w-7 h-7 rounded-lg bg-gray-50 ${className || ''}`}
      onError={() => setImgError(true)}
    />
  );
}

export default function AdminPage() {
  const navigate = useNavigate();
  const {
    currentUser,
    users,
    addUser,
    deleteUser,
    updateUserPassword,
    categories,
    addCategory,
    deleteCategory,
    updateCategory,
    addUserSoftware,
    removeUserSoftware,
    userSoftwares,
    loadUsers,
    loadCategories,
    loadFeedbacks,
  } = useStore();

  const [softwares, setSoftwares] = useState<Software[]>([]);
  const [todayLogs, setTodayLogs] = useState<LoginLog[]>([]);
  const [activeTab, setActiveTab] = useState<'software' | 'category' | 'users' | 'logs'>('software');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addUserError, setAddUserError] = useState('');
  const [addUserSuccess, setAddUserSuccess] = useState('');
  
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: '确认',
    onConfirm: () => {},
  });

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [userToChangePassword, setUserToChangePassword] = useState<User | null>(null);
  const [newUserPassword, setNewUserPassword] = useState('');
  const [changePasswordError, setChangePasswordError] = useState('');
  const [changePasswordSuccess, setChangePasswordSuccess] = useState('');

  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [newCategoryPrimary, setNewCategoryPrimary] = useState('');
  const [newCategorySecondary, setNewCategorySecondary] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [addCategoryError, setAddCategoryError] = useState('');
  const [addCategorySuccess, setAddCategorySuccess] = useState('');

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSoftware, setSelectedSoftware] = useState<Software | null>(null);

  const [newSoftwareName, setNewSoftwareName] = useState('');
  const [newSoftwareCategory, setNewSoftwareCategory] = useState('');
  const [newSoftwarePrice, setNewSoftwarePrice] = useState('');
  const [newSoftwareDeveloper, setNewSoftwareDeveloper] = useState('');
  const [newSoftwareVersion, setNewSoftwareVersion] = useState('');
  const [newSoftwareDownloadLink, setNewSoftwareDownloadLink] = useState('');
  const [newSoftwareDescription, setNewSoftwareDescription] = useState('');
  const [newSoftwarePlatform, setNewSoftwarePlatform] = useState<string[]>([]);
  const [newSoftwareRating, setNewSoftwareRating] = useState('');
  const [addSoftwareError, setAddSoftwareError] = useState('');
  const [addSoftwareSuccess, setAddSoftwareSuccess] = useState('');



  const PLATFORM_OPTIONS = [
    { value: 'iOS', label: 'iOS' },
    { value: 'Android', label: 'Android' },
    { value: 'Web', label: 'Web' },
    { value: 'Windows', label: 'Windows' },
    { value: 'macOS', label: 'macOS' },
    { value: 'Linux', label: 'Linux' },
    { value: '小程序', label: '小程序' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [softwareResult, logsResult] = await Promise.all([
        softwareAPI.getAll({ limit: 100, sort: 'id' }),
        useStore.getState().getTodayLoginLogs(),
      ]);
      
      if (softwareResult.success && softwareResult.data) {
        const allSoftwares = [...softwareResult.data.list, ...userSoftwares];
        allSoftwares.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
        setSoftwares(allSoftwares);
      } else {
        setSoftwares([...userSoftwares]);
      }
      
      setTodayLogs(logsResult);
      await loadUsers();
      await loadCategories();
      await loadFeedbacks();
    } catch (error) {
      console.error('加载数据失败:', error);
    }
  };

  const filtered = softwares.filter((s) =>
    s.name.toLowerCase().includes(filter.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((s) => s.id)));
    }
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    const currentSelectedIds = new Set(selectedIds);
    setConfirmModal({
      isOpen: true,
      title: '确认删除',
      message: `确定要删除选中的 ${currentSelectedIds.size} 款软件吗？`,
      confirmText: '删除',
      onConfirm: () => {
        setSoftwares((prev) => prev.filter((s) => !currentSelectedIds.has(s.id)));
        currentSelectedIds.forEach((id) => {
          if (userSoftwares.some((s) => s.id === id)) {
            removeUserSoftware(id);
          }
        });
        setSelectedIds(new Set());
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleAddUser = async () => {
    setAddUserError('');
    setAddUserSuccess('');

    if (!newUsername.trim()) {
      setAddUserError('用户名不能为空');
      return;
    }
    if (!newPassword) {
      setAddUserError('密码不能为空');
      return;
    }

    const result = await addUser({
      id: `user-${Date.now()}`,
      username: newUsername.trim(),
      password: newPassword,
      role: 'user',
      createdAt: new Date().toISOString(),
    });

    if (result.success) {
      setAddUserSuccess(result.message);
      setAddUserError('');
      setNewUsername('');
      setNewPassword('');
      setTimeout(() => setAddUserSuccess(''), 300);
    } else {
      setAddUserError(result.message);
      setAddUserSuccess('');
      setTimeout(() => setAddUserError(''), 300);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setConfirmModal({
      isOpen: true,
      title: '确认删除',
      message: '确定要删除该用户吗？',
      confirmText: '删除',
      onConfirm: () => {
        deleteUser(userId);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleDeleteLog = async (logId: string) => {
    setConfirmModal({
      isOpen: true,
      title: '确认删除',
      message: '确定要删除这条登录日志吗？',
      confirmText: '删除',
      onConfirm: async () => {
        const result = await userAPI.deleteLoginLog(logId);
        if (result.success) {
          setTodayLogs(todayLogs.filter(log => log.id !== logId));
        }
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleClearAllLogs = async () => {
    setConfirmModal({
      isOpen: true,
      title: '确认清除',
      message: '确定要清除所有登录日志吗？此操作不可恢复！',
      confirmText: '清除',
      onConfirm: async () => {
        const result = await userAPI.deleteAllLoginLogs();
        if (result.success) {
          setTodayLogs([]);
        }
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleOpenChangePassword = (user: User) => {
    setUserToChangePassword(user);
    setShowChangePasswordModal(true);
  };

  const handleChangePassword = async () => {
    if (!userToChangePassword || !newUserPassword) {
      setChangePasswordError('请填写新密码');
      return;
    }

    const result = await updateUserPassword(userToChangePassword.id, newUserPassword);

    if (result.success) {
      setChangePasswordSuccess(result.message);
      setNewUserPassword('');
      setTimeout(() => {
        setShowChangePasswordModal(false);
        setChangePasswordSuccess('');
        setUserToChangePassword(null);
      }, 1500);
    } else {
      setChangePasswordError(result.message);
    }
  };

  const handleAddCategory = async () => {
    setAddCategoryError('');
    setAddCategorySuccess('');

    if (!newCategoryPrimary.trim()) {
      setAddCategoryError('一级分类不能为空');
      return;
    }

    const categoryName = newCategorySecondary.trim() 
      ? `${newCategoryPrimary.trim()}/${newCategorySecondary.trim()}`
      : newCategoryPrimary.trim();

    const result = await addCategory(categoryName, newCategoryDesc.trim());

    if (result.success) {
      setAddCategorySuccess(result.message);
      setNewCategoryPrimary('');
      setNewCategorySecondary('');
      setNewCategoryDesc('');
      setShowAddCategoryForm(false);
    } else {
      setAddCategoryError(result.message);
    }
  };

  const handleUpdateCategory = async () => {
    if (!editingCategoryId) {
      setAddCategoryError('分类ID不存在');
      return;
    }

    const categoryToEdit = categories.find(c => c.id === editingCategoryId);
    const isPrimary = !categoryToEdit?.parentId;
    
    if (isPrimary && !newCategoryPrimary.trim()) {
      setAddCategoryError('一级分类不能为空');
      return;
    }
    
    if (!isPrimary && !newCategorySecondary.trim()) {
      setAddCategoryError('二级分类不能为空');
      return;
    }

    const categoryName = isPrimary ? newCategoryPrimary.trim() : newCategorySecondary.trim();

    const result = await updateCategory(editingCategoryId, categoryName, newCategoryDesc.trim());

    if (result.success) {
      setAddCategorySuccess(result.message);
      setAddCategoryError('');
      setTimeout(() => {
        setEditingCategoryId(null);
        setNewCategoryPrimary('');
        setNewCategorySecondary('');
        setNewCategoryDesc('');
        setShowAddCategoryForm(false);
        setAddCategorySuccess('');
      }, 1000);
    } else {
      setAddCategoryError(result.message);
      setAddCategorySuccess('');
    }
  };

  const getParentCategoryName = (parentId: string | null | undefined): string => {
    if (!parentId) return '';
    const parent = categories.find((c) => c.id === parentId);
    return parent?.name || '';
  };

  const handleDeleteCategory = (categoryId: string) => {
    setConfirmModal({
      isOpen: true,
      title: '确认删除',
      message: '确定要删除该分类吗？',
      confirmText: '删除',
      onConfirm: () => {
        deleteCategory(categoryId);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleEditCategory = (category: typeof categories[0]) => {
    setEditingCategoryId(category.id);
    const isPrimary = category.parentId === null || category.parentId === undefined;
    setNewCategoryPrimary(isPrimary ? category.name : getParentCategoryName(category.parentId));
    setNewCategorySecondary(isPrimary ? '' : category.name);
    setNewCategoryDesc(category.description || '');
    setShowAddCategoryForm(true);
  };

  const handleAddSoftware = () => {
    setAddSoftwareError('');
    setAddSoftwareSuccess('');

    if (!newSoftwareName.trim()) {
      setAddSoftwareError('软件名称不能为空');
      return;
    }
    if (!newSoftwareCategory) {
      setAddSoftwareError('请选择分类');
      return;
    }
    if (!newSoftwarePrice) {
      setAddSoftwareError('请选择价格类型');
      return;
    }

    const allIds = softwares.map(s => parseInt(s.id, 10)).filter(id => !isNaN(id));
    const maxId = allIds.length > 0 ? Math.max(...allIds) : 0;
    const newId = (maxId + 1).toString();

    const platforms = newSoftwarePlatform.length > 0 ? newSoftwarePlatform : ['Web'];
    const rating = parseFloat(newSoftwareRating) || 0;

    const newSoftware: Software = {
      id: newId,
      name: newSoftwareName.trim(),
      logo: '',
      shortDescription: newSoftwareDescription.slice(0, 50) || '暂无简介',
      description: newSoftwareDescription || '暂无详细描述',
      platform: platforms as Software['platform'],
      category: newSoftwareCategory as Software['category'],
      tags: [newSoftwareCategory],
      price: newSoftwarePrice as Software['price'],
      priceValue: newSoftwarePrice === '免费' ? '0' : '',
      hasAds: false,
      rating: rating,
      reviewCount: 0,
      releaseDate: new Date().toISOString(),
      lastUpdateDate: new Date().toISOString(),
      developer: newSoftwareDeveloper.trim() || '未知',
      version: newSoftwareVersion.trim() || '1.0.0',
      downloadCount: '0',
      downloadLink: newSoftwareDownloadLink.trim() || '#',
      officialSite: newSoftwareDownloadLink.trim() || '#',
      appSize: '',
      systemRequirements: [],
      screenshots: [],
      pros: [],
      cons: [],
      requiresVPN: false,
      openSource: false,
      capabilities: {
        usability: 50,
        functionality: 50,
        security: 50,
        valueForMoney: 50,
        designQuality: 50,
      },
      alternatives: [],
    };

    addUserSoftware(newSoftware);
    setSoftwares([...softwares, newSoftware]);
    setAddSoftwareSuccess('软件添加成功');

    setNewSoftwareName('');
    setNewSoftwareCategory('');
    setNewSoftwarePrice('');
    setNewSoftwareDeveloper('');
    setNewSoftwareVersion('');
    setNewSoftwareDownloadLink('');
    setNewSoftwareDescription('');
    setNewSoftwarePlatform([]);
    setNewSoftwareRating('');

    setTimeout(() => {
      setShowAddForm(false);
      setAddSoftwareSuccess('');
    }, 1500);
  };

  const handleViewDetail = (software: Software) => {
    setSelectedSoftware(software);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedSoftware(null);
  };

  const handleDeleteSoftware = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: '确认删除',
      message: '确定要删除该软件吗？',
      confirmText: '删除',
      onConfirm: () => {
        setSoftwares(softwares.filter(s => s.id !== id));
        if (userSoftwares.some(s => s.id === id)) {
          removeUserSoftware(id);
        }
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  const togglePlatform = (platform: string) => {
    setNewSoftwarePlatform(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4 sm:mb-6 flex-wrap gap-2 sm:gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900">后台管理</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">管理软件库、用户和登录日志</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm text-gray-500">
            👤 {currentUser?.username}（管理员）
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-5">
          <div className="text-2xl sm:text-3xl font-bold text-primary-600">{softwares.length}</div>
          <div className="text-xs sm:text-sm text-gray-500 mt-1">软件总数</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-5">
          <div className="text-2xl sm:text-3xl font-bold text-green-600">
            {softwares.filter((s) => s.price === '免费').length}
          </div>
          <div className="text-xs sm:text-sm text-gray-500 mt-1">免费软件</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-5">
          <div className="text-2xl sm:text-3xl font-bold text-purple-600">
            {users.filter((u) => u.role === 'user').length}
          </div>
          <div className="text-xs sm:text-sm text-gray-500 mt-1">普通用户数</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-5">
          <div className="text-2xl sm:text-3xl font-bold text-amber-600">{todayLogs.length}</div>
          <div className="text-xs sm:text-sm text-gray-500 mt-1">今日登录次数</div>
        </div>
      </div>

      <div className="flex items-center gap-1 mb-4 sm:mb-6 flex-wrap">
        {(['software', 'category', 'users', 'logs'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium transition-all duration-200 ${
              activeTab === tab
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab === 'software' ? '📦 软件管理' : tab === 'category' ? '📁 分类管理' : tab === 'users' ? '👥 用户管理' : '📋 登录日志'}
          </button>
        ))}
      </div>

      {activeTab === 'software' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">📦</span>
              <h3 className="text-base font-semibold text-gray-900">软件管理</h3>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                {softwares.length} 款软件
              </span>
            </div>
            <div className="flex-1 sm:flex-none sm:max-w-md w-full">
              <input
                type="text"
                placeholder="搜索软件..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setFilter(e.target.value);
                }}
                className="input-field text-sm w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              {selectedIds.size > 0 && (
                <>
                  <span className="text-xs text-gray-500">已选择 {selectedIds.size} 项</span>
                  <button
                    onClick={handleBatchDelete}
                    className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-1"
                  >
                    <span>🗑️</span>
                    批量删除
                  </button>
                </>
              )}
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-primary text-sm flex items-center gap-1"
              >
                <span>➕</span>
                添加软件
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <th className="w-10 px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filtered.length && filtered.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded accent-primary-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">软件名称</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">一级分类</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">二级分类</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">价格</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">评分</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">平台</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((software) => (
                  <tr key={software.id} className="border-b border-gray-50 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(software.id)}
                        onChange={() => toggleSelect(software.id)}
                        className="w-4 h-4 rounded accent-primary-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-400 font-mono">#{software.id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                          <SoftwareIcon name={software.name} logo={software.logo} />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{software.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full">
                        {software.primaryCategory}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">{software.secondaryCategory}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                        software.price === '免费'
                          ? 'bg-green-100 text-green-600'
                          : software.price === '买断'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-purple-100 text-purple-600'
                      }`}>
                        {software.price}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        {software.rating}
                        <span>⭐</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 relative group">
                      <div className="flex flex-wrap gap-1">
                        {software.platform.slice(0, 3).map((p) => (
                          <span key={p} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                            {p}
                          </span>
                        ))}
                        {software.platform.length > 3 && (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-400 text-xs rounded-full">
                            +{software.platform.length - 3}
                          </span>
                        )}
                      </div>
                      {software.platform.length > 3 && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                          {software.platform.join(', ')}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetail(software)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
                        >
                          <span>👁️</span>
                          详情
                        </button>
                        <button
                          onClick={() => handleDeleteSoftware(software.id)}
                          className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1"
                        >
                          <span>🗑️</span>
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📦</span>
              </div>
              <p className="text-gray-400 text-sm">暂无软件数据</p>
              <p className="text-gray-300 text-xs mt-1">点击上方按钮添加新软件</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-4 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">👥</span>
              <h3 className="text-base font-semibold text-gray-900">添加新用户</h3>
            </div>
            {addUserError && (
              <div className="mb-3 px-3 py-2 bg-red-100 text-red-600 text-sm rounded-lg flex items-center gap-2">
                <span>✕</span>
                {addUserError}
              </div>
            )}
            {addUserSuccess && (
              <div className="mb-3 px-3 py-2 bg-green-100 text-green-600 text-sm rounded-lg flex items-center gap-2">
                <span>✓</span>
                {addUserSuccess}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="请输入用户名"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="input-field text-sm"
              />
              <input
                type="password"
                placeholder="请输入密码"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field text-sm"
              />
              <button
                onClick={handleAddUser}
                className="btn-primary text-sm whitespace-nowrap"
              >
                + 添加用户
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">📋</span>
                <h3 className="text-base font-semibold text-gray-900">用户管理</h3>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {users.length} 位用户
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">用户信息</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">角色</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">创建时间</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full ${getAvatarColor(user.username)} flex items-center justify-center shadow-md`}>
                            <span className="text-white text-sm font-bold">{getInitial(user.username)}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-900">{user.username}</span>
                            <p className="text-xs text-gray-400">ID: {user.id.slice(-6)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin'
                            ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700'
                            : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-600'
                        }`}>
                          {user.role === 'admin' ? '👑 管理员' : '👤 普通用户'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-500">
                          {new Date(user.createdAt).toLocaleString('zh-CN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenChangePassword(user)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
                          >
                            <span>🔑</span>
                            修改密码
                          </button>
                          {user.role !== 'admin' && (
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1"
                            >
                              <span>🗑️</span>
                              删除
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'category' && (
        <div className="space-y-4">
          {showAddCategoryForm && (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-100 p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🏷️</span>
                  <h3 className="text-base font-semibold text-gray-900">{editingCategoryId ? '编辑分类' : '添加新分类'}</h3>
                </div>
                <button
                  onClick={() => {
                    setShowAddCategoryForm(false);
                    setEditingCategoryId(null);
                    setNewCategoryPrimary('');
                    setNewCategorySecondary('');
                    setNewCategoryDesc('');
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
              {addCategoryError && (
                <div className="mb-3 px-3 py-2 bg-red-100 text-red-600 text-sm rounded-lg flex items-center gap-2">
                  <span>✕</span>
                  {addCategoryError}
                </div>
              )}
              {addCategorySuccess && (
                <div className="mb-3 px-3 py-2 bg-green-100 text-green-600 text-sm rounded-lg flex items-center gap-2">
                  <span>✓</span>
                  {addCategorySuccess}
                </div>
              )}
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">一级分类 *</label>
                    <input
                      type="text"
                      placeholder="如：教育学习"
                      value={newCategoryPrimary}
                      onChange={(e) => setNewCategoryPrimary(e.target.value)}
                      className="input-field text-sm w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">二级分类</label>
                    <input
                      type="text"
                      placeholder="如：笔记工具"
                      value={newCategorySecondary}
                      onChange={(e) => setNewCategorySecondary(e.target.value)}
                      className="input-field text-sm w-full"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="描述（可选）"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  className="input-field text-sm"
                />
                <button
                  onClick={editingCategoryId ? handleUpdateCategory : handleAddCategory}
                  className="w-full btn-primary text-sm"
                >
                  {editingCategoryId ? '💾 保存修改' : '➕ 添加分类'}
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">📁</span>
                <h3 className="text-base font-semibold text-gray-900">分类管理</h3>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {categories.length} 个分类
                </span>
              </div>
              {!showAddCategoryForm && (
                <button
                  onClick={() => {
                    setShowAddCategoryForm(true);
                    setEditingCategoryId(null);
                    setNewCategoryPrimary('');
                    setNewCategorySecondary('');
                    setNewCategoryDesc('');
                  }}
                  className="btn-primary text-sm"
                >
                  + 添加分类
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">一级分类</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">二级分类</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">描述</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">软件数量</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.filter((c) => !c.parentId).map((primaryCat) => (
                    <>
                      <tr
                        key={primaryCat.id}
                        className="border-b border-gray-50 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-colors cursor-pointer"
                        onClick={() => {
                          const expanded = expandedCategories.includes(primaryCat.id);
                          setExpandedCategories(expanded
                            ? expandedCategories.filter((id) => id !== primaryCat.id)
                            : [...expandedCategories, primaryCat.id]
                          );
                        }}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-sm">{expandedCategories.includes(primaryCat.id) ? '▼' : '▶'}</span>
                            <span className="text-sm font-medium text-gray-900">{primaryCat.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-400">-</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-500">{primaryCat.description || '-'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full">
                            📦 {primaryCat.softwareCount}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEditCategory(primaryCat); }}
                              className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
                            >
                              <span>✏️</span>
                              编辑
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteCategory(primaryCat.id); }}
                              className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1"
                            >
                              <span>🗑️</span>
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedCategories.includes(primaryCat.id) && categories
                        .filter((c) => c.parentId === primaryCat.id)
                        .map((secondaryCat) => (
                          <tr
                            key={secondaryCat.id}
                            className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 pl-12">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center text-gray-500">
                                  📂
                                </span>
                                <span className="text-sm text-gray-700">{primaryCat.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-600 bg-gray-50 px-2 py-1 rounded-lg">{secondaryCat.name}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-500">{secondaryCat.description || '-'}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2 py-1 bg-green-50 text-green-600 text-xs rounded-full">
                                📦 {secondaryCat.softwareCount}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleEditCategory(secondaryCat)}
                                  className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
                                >
                                  <span>✏️</span>
                                  编辑
                                </button>
                                <button
                                  onClick={() => handleDeleteCategory(secondaryCat.id)}
                                  className="px-3 py-1.5 bg-red-50 text-red-600 text-xs rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1"
                                >
                                  <span>🗑️</span>
                                  删除
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔐</span>
              <h3 className="text-base font-semibold text-gray-900">登录日志</h3>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                {new Date().toLocaleDateString('zh-CN')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 text-xs rounded-full">
                📊 今日 {todayLogs.length} 次登录
              </span>
              <button
                onClick={handleClearAllLogs}
                className="px-3 py-1 text-xs bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors"
              >
                🗑️ 清除全部
              </button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {todayLogs.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">📋</span>
                </div>
                <p className="text-gray-400 text-sm">暂无登录记录</p>
                <p className="text-gray-300 text-xs mt-1">登录系统后将会记录在此处</p>
              </div>
            ) : (
              <div className="p-2 sm:p-4 space-y-2">
                {todayLogs.slice().reverse().map((log) => (
                  <div 
                    key={log.id} 
                    className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full ${getAvatarColor(log.username)} flex items-center justify-center shadow-md`}>
                        <span className="text-white text-sm font-bold">{getInitial(log.username)}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{log.username}</span>
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <span>🌐 {log.ip}</span>
                          <span>·</span>
                          <span>ID: {log.id.slice(-6)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm font-medium text-gray-900">
                          <span>🕐</span>
                          {new Date(log.loginTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(log.loginTime).toLocaleDateString('zh-CN')}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteLog(log.id);
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="删除此日志"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-lg font-semibold text-gray-900">添加软件</h2>
              <button
                onClick={() => setShowAddForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              {addSoftwareError && (
                <div className="px-3 py-2 bg-red-50 text-red-600 text-sm rounded-lg">
                  {addSoftwareError}
                </div>
              )}
              {addSoftwareSuccess && (
                <div className="px-3 py-2 bg-green-50 text-green-600 text-sm rounded-lg">
                  {addSoftwareSuccess}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">软件名称 *</label>
                <input
                  type="text"
                  value={newSoftwareName}
                  onChange={(e) => setNewSoftwareName(e.target.value)}
                  placeholder="输入软件名称"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">分类 *</label>
                <select
                  value={newSoftwareCategory}
                  onChange={(e) => setNewSoftwareCategory(e.target.value)}
                  className="input-field text-sm w-full"
                >
                  <option value="">请选择分类</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">价格类型 *</label>
                <select
                  value={newSoftwarePrice}
                  onChange={(e) => setNewSoftwarePrice(e.target.value)}
                  className="input-field text-sm w-full"
                >
                  <option value="">请选择价格类型</option>
                  <option value="免费">免费</option>
                  <option value="订阅">订阅</option>
                  <option value="买断">买断</option>
                  <option value="免费增值">免费增值</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">平台</label>
                <div className="flex flex-wrap gap-1 sm:gap-2">
                  {PLATFORM_OPTIONS.map((p) => (
                    <button
                      key={p.value}
                      onClick={() => togglePlatform(p.value)}
                      className={`px-2 sm:px-3 py-1 text-xs rounded-lg transition-all ${
                        newSoftwarePlatform.includes(p.value)
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">开发者</label>
                <input
                  type="text"
                  value={newSoftwareDeveloper}
                  onChange={(e) => setNewSoftwareDeveloper(e.target.value)}
                  placeholder="输入开发者名称"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">版本号</label>
                <input
                  type="text"
                  value={newSoftwareVersion}
                  onChange={(e) => setNewSoftwareVersion(e.target.value)}
                  placeholder="如 1.0.0"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">下载链接</label>
                <input
                  type="url"
                  value={newSoftwareDownloadLink}
                  onChange={(e) => setNewSoftwareDownloadLink(e.target.value)}
                  placeholder="输入官方下载链接"
                  className="input-field text-sm w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">简介描述</label>
                <textarea
                  value={newSoftwareDescription}
                  onChange={(e) => setNewSoftwareDescription(e.target.value)}
                  placeholder="输入软件简介"
                  rows={3}
                  className="input-field text-sm w-full resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">评分</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={newSoftwareRating}
                  onChange={(e) => setNewSoftwareRating(e.target.value)}
                  placeholder="0-5"
                  className="input-field text-sm w-full"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                >
                  取消
                </button>
                <button
                  onClick={handleAddSoftware}
                  className="flex-1 px-4 py-2 text-sm btn-primary"
                >
                  添加软件
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedSoftware && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-lg font-semibold text-gray-900">{selectedSoftware.name}</h2>
              <button
                onClick={handleCloseDetailModal}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center">
                  <SoftwareIcon name={selectedSoftware.name} logo={selectedSoftware.logo} size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedSoftware.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      selectedSoftware.price === '免费'
                        ? 'bg-green-100 text-green-600'
                        : selectedSoftware.price === '买断'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-purple-100 text-purple-600'
                    }`}>
                      {selectedSoftware.price}
                    </span>
                    <span className="text-xs text-gray-400">|</span>
                    <span className="text-xs text-gray-500">{selectedSoftware.rating} ⭐</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-3 sm:p-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">分类信息</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-lg p-3">
                    <span className="text-xs text-gray-500">一级分类</span>
                    <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.primaryCategory}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3">
                    <span className="text-xs text-gray-500">二级分类</span>
                    <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.secondaryCategory}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <span className="text-xs text-gray-500">开发者</span>
                  <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.developer}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <span className="text-xs text-gray-500">版本</span>
                  <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.version}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <span className="text-xs text-gray-500">评分</span>
                  <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.rating} / 5.0</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <span className="text-xs text-gray-500">评价数</span>
                  <p className="text-sm font-medium text-gray-900 mt-1">{selectedSoftware.reviewCount || 0} 条</p>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-3">
                <span className="text-xs text-gray-500">支持平台</span>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedSoftware.platform.map((p) => (
                    <span key={p} className="px-2 py-0.5 bg-white text-xs text-gray-600 rounded-full border border-gray-200">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs text-gray-500">简介</span>
                <p className="text-sm text-gray-600 mt-1">{selectedSoftware.description}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500">下载链接</span>
                <a href={selectedSoftware.downloadLink} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary-500 mt-1 hover:underline">
                  {selectedSoftware.downloadLink}
                </a>
              </div>
              <button
                onClick={handleCloseDetailModal}
                className="w-full px-4 py-2 text-sm btn-outline"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {showChangePasswordModal && userToChangePassword && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">修改密码</h2>
              <button
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setUserToChangePassword(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              {changePasswordError && (
                <div className="px-3 py-2 bg-red-50 text-red-600 text-sm rounded-lg">
                  {changePasswordError}
                </div>
              )}
              {changePasswordSuccess && (
                <div className="px-3 py-2 bg-green-50 text-green-600 text-sm rounded-lg">
                  {changePasswordSuccess}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">用户名</label>
                <p className="text-sm font-medium text-gray-900">{userToChangePassword.username}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">新密码</label>
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="输入新密码"
                  className="input-field text-sm w-full"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowChangePasswordModal(false);
                    setUserToChangePassword(null);
                  }}
                  className="flex-1 px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                >
                  取消
                </button>
                <button
                  onClick={handleChangePassword}
                  className="flex-1 px-4 py-2 text-sm btn-primary"
                >
                  修改密码
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
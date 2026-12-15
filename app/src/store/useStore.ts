import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Software, Feedback } from '@shared/types';
import { hashPassword, verifyPassword } from '@/utils/password';

interface CategoryItem {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  parentId?: string;
  softwareCount?: number;
  createdAt: string;
}

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: '影音娱乐', icon: '🎬', description: '视频、音频、游戏娱乐类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-1-1', name: '视频剪辑', icon: '✂️', description: '视频编辑、特效制作、剪辑', parentId: 'cat-1', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-1-2', name: '视频播放', icon: '🎞️', description: '视频播放器、媒体中心', parentId: 'cat-1', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-1-3', name: '游戏娱乐', icon: '🎮', description: '游戏、娱乐软件', parentId: 'cat-1', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-1-4', name: '音乐音频', icon: '🎵', description: '音乐播放、音频编辑、录音', parentId: 'cat-1', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-2', name: '社交通讯', icon: '💬', description: '社交、通讯类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-2-1', name: '即时通讯', icon: '💭', description: '聊天、社交、团队协作', parentId: 'cat-2', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-2-2', name: '社交交友', icon: '👥', description: '社交网络、交友平台', parentId: 'cat-2', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-3', name: '新闻阅读', icon: '📰', description: '新闻、阅读类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-3-1', name: '浏览器', icon: '🌐', description: '网页浏览、隐私保护', parentId: 'cat-3', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-3-2', name: '阅读学习', icon: '📚', description: '电子书、阅读器、学习工具', parentId: 'cat-3', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-6', name: '金融理财', icon: '💰', description: '金融、理财类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-6-1', name: '财务管理', icon: '📊', description: '记账、理财、财务分析', parentId: 'cat-6', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-7', name: '教育学习', icon: '📝', description: '教育、学习类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-7-1', name: '笔记工具', icon: '📒', description: '笔记、知识管理、待办事项', parentId: 'cat-7', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-7-2', name: '文档处理', icon: '📄', description: '文档编辑、表格处理、演示文稿', parentId: 'cat-7', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-8', name: '商务办公', icon: '💼', description: '商务、办公类软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-8-1', name: '项目管理', icon: '📋', description: '任务管理、项目协作、进度追踪', parentId: 'cat-8', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-8-2', name: '云存储', icon: '☁️', description: '云盘、文件同步、备份', parentId: 'cat-8', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-8-3', name: '代码开发', icon: '💻', description: '代码编辑器、IDE、开发工具', parentId: 'cat-8', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-8-4', name: '修图设计', icon: '🎨', description: '图片编辑、平面设计、UI设计', parentId: 'cat-8', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-9', name: '便捷生活', icon: '🔧', description: '便捷生活类工具软件', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-9-1', name: '安全工具', icon: '🔒', description: '杀毒软件、VPN、密码管理', parentId: 'cat-9', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-9-2', name: 'AI工具', icon: '🤖', description: 'AI助手、AI编程、AI写作', parentId: 'cat-9', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-9-3', name: '出行导航', icon: '🗺️', description: '出行、导航类软件', parentId: 'cat-9', softwareCount: 0, createdAt: '2024-01-01' },
  { id: 'cat-9-4', name: '购物比价', icon: '🛒', description: '购物、比价类软件', parentId: 'cat-9', softwareCount: 0, createdAt: '2024-01-01' },
];

interface LegacyStoredUser extends User {
  password?: string;
}

// 旧版本把 users/currentUser 一起写进 zustand 持久化数据，启动时先清掉，避免明文密码残留
function purgePersistedAccountData() {
  try {
    const raw = localStorage.getItem('softchoice-app-store');
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
    const state = parsed?.state;
    if (!state) return;
    if ('users' in state || 'currentUser' in state) {
      delete state.users;
      delete state.currentUser;
      localStorage.setItem('softchoice-app-store', JSON.stringify(parsed));
    }
  } catch { /* ignore */ }
}

function loadUsers(): User[] {
  purgePersistedAccountData();
  try {
    const stored = localStorage.getItem('softchoice_app_users');
    if (stored) {
      const users = JSON.parse(stored) as LegacyStoredUser[];
      const hasLegacyPassword = users.some((user) => typeof user.password === 'string');
      const sanitized = users
        .filter((user) => {
          if (typeof user.password === 'string') {
            console.warn(`[安全] 用户 ${user.username} 的密码为旧版明文存储，无法安全迁移，已移除该账号，请重新注册。`);
            return false;
          }
          return typeof user.passwordHash === 'string' && user.passwordHash.length > 0;
        })
        .map((user) => {
          delete user.password;
          return user;
        });
      if (hasLegacyPassword) {
        saveUsers(sanitized);
      }
      return sanitized;
    }
  } catch { /* ignore */ }
  return [];
}

function saveUsers(users: User[]) {
  localStorage.setItem('softchoice_app_users', JSON.stringify(users));
}

function toSessionUser(user: User): User {
  const sessionUser = { ...user };
  delete sessionUser.passwordHash;
  return sessionUser;
}

function loadCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem('softchoice_app_current_user');
    if (stored) {
      const user = JSON.parse(stored) as LegacyStoredUser;
      if (typeof user.password === 'string' || !user.id) {
        localStorage.removeItem('softchoice_app_current_user');
        return null;
      }
      return toSessionUser(user);
    }
  } catch { /* ignore */ }
  return null;
}

function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem('softchoice_app_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('softchoice_app_current_user');
  }
}

function loadUserSoftwares(): Software[] {
  try {
    const stored = localStorage.getItem('softchoice_user_softwares');
    if (stored) return JSON.parse(stored) as Software[];
  } catch { /* ignore */ }
  return [];
}

function loadDeletedSoftwareIds(): string[] {
  try {
    const stored = localStorage.getItem('softchoice_deleted_software_ids');
    if (stored) return JSON.parse(stored) as string[];
  } catch { /* ignore */ }
  return [];
}

function loadFeedbacks(): Feedback[] {
  try {
    const stored = localStorage.getItem('softchoice_app_feedbacks');
    if (stored) return JSON.parse(stored) as Feedback[];
  } catch { /* ignore */ }
  return [];
}

function saveFeedbacks(feedbacks: Feedback[]) {
  localStorage.setItem('softchoice_app_feedbacks', JSON.stringify(feedbacks));
}

interface AppState {
  favorites: string[];
  compareList: string[];
  searchQuery: string;
  selectedCategory: string;
  selectedPlatform: string;
  selectedPriceType: string;
  sortBy: string;
  categories: CategoryItem[];
  userSoftwares: Software[];
  deletedSoftwareIds: string[];
  currentUser: User | null;
  users: User[];
  feedbacks: Feedback[];
  darkMode: boolean;
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedPlatform: (platform: string) => void;
  setSelectedPriceType: (priceType: string) => void;
  setSortBy: (sort: string) => void;
  setDarkMode: (darkMode: boolean) => void;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  register: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  submitFeedback: (type: string, content: string, email?: string) => { success: boolean; message: string };
  replyFeedback: (feedbackId: string, content: string) => { success: boolean; message: string };
  resolveFeedback: (feedbackId: string) => void;
}

export const useStore = create(
  persist<AppState>(
    (set, get) => ({
  favorites: [],
  compareList: [],
  searchQuery: '',
  selectedCategory: '',
  selectedPlatform: '',
  selectedPriceType: '',
  sortBy: 'rating',
  categories: INITIAL_CATEGORIES,
  userSoftwares: loadUserSoftwares(),
  deletedSoftwareIds: loadDeletedSoftwareIds(),
  currentUser: loadCurrentUser(),
  users: loadUsers(),
  feedbacks: loadFeedbacks(),
  darkMode: false,

  toggleFavorite: (id) =>
    set((state) => ({
      favorites: state.favorites.includes(id)
        ? state.favorites.filter((f) => f !== id)
        : [...state.favorites, id],
    })),

  toggleCompare: (id) =>
    set((state) => {
      if (state.compareList.includes(id)) {
        return { compareList: state.compareList.filter((c) => c !== id) };
      }
      if (state.compareList.length >= 6) {
        return state;
      }
      return { compareList: [...state.compareList, id] };
    }),

  clearCompare: () => set({ compareList: [] }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),
  setSelectedPriceType: (priceType) => set({ selectedPriceType: priceType }),
  setSortBy: (sort) => set({ sortBy: sort }),
  setDarkMode: (darkMode) => set({ darkMode }),

  login: async (username, password) => {
    const { users } = get();
    const user = users.find((u) => u.username === username);

    if (!user?.passwordHash) {
      return { success: false, message: '用户名或密码错误' };
    }

    let isPasswordValid = false;
    try {
      isPasswordValid = await verifyPassword(password, user.passwordHash);
    } catch {
      return { success: false, message: '当前运行环境无法安全校验密码，请更新系统 WebView 后重试' };
    }

    if (!isPasswordValid) {
      return { success: false, message: '用户名或密码错误' };
    }

    const now = new Date().toISOString();
    const updatedUser = { ...user, lastLoginAt: now };
    const updatedUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
    const sessionUser = toSessionUser(updatedUser);

    saveUsers(updatedUsers);
    saveCurrentUser(sessionUser);
    set({ currentUser: sessionUser, users: updatedUsers });
    return { success: true, message: '登录成功' };
  },

  logout: () => {
    saveCurrentUser(null);
    set({ currentUser: null });
  },

  register: async (username, password) => {
    const { users } = get();
    if (username.trim().length < 3) {
      return { success: false, message: '用户名至少需要3个字符' };
    }
    if (password.length < 4) {
      return { success: false, message: '密码至少需要4个字符' };
    }
    if (users.some((u) => u.username === username.trim())) {
      return { success: false, message: '该用户名已被注册' };
    }

    let passwordHash: string;
    try {
      passwordHash = await hashPassword(password);
    } catch {
      return { success: false, message: '当前运行环境无法安全保存密码，请更新系统 WebView 后重试' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      username: username.trim(),
      passwordHash,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    set({ users: updatedUsers });
    return { success: true, message: '注册成功，请登录' };
  },

  changePassword: async (oldPassword, newPassword) => {
    const { currentUser, users } = get();
    if (!currentUser) {
      return { success: false, message: '请先登录' };
    }

    const storedUser = users.find((u) => u.id === currentUser.id);
    if (!storedUser?.passwordHash) {
      return { success: false, message: '账号信息异常，请重新登录' };
    }

    let isOldPasswordValid = false;
    try {
      isOldPasswordValid = await verifyPassword(oldPassword, storedUser.passwordHash);
    } catch {
      return { success: false, message: '当前运行环境无法安全校验密码，请更新系统 WebView 后重试' };
    }

    if (!isOldPasswordValid) {
      return { success: false, message: '原密码错误' };
    }
    if (newPassword.length < 4) {
      return { success: false, message: '新密码至少需要4个字符' };
    }
    if (newPassword === oldPassword) {
      return { success: false, message: '新密码不能与原密码相同' };
    }

    let passwordHash: string;
    try {
      passwordHash = await hashPassword(newPassword);
    } catch {
      return { success: false, message: '当前运行环境无法安全保存密码，请更新系统 WebView 后重试' };
    }

    const updatedUser: User = { ...storedUser, passwordHash };
    const updatedUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    const sessionUser = toSessionUser(updatedUser);

    saveUsers(updatedUsers);
    saveCurrentUser(sessionUser);
    set({ currentUser: sessionUser, users: updatedUsers });
    return { success: true, message: '密码修改成功' };
  },

  submitFeedback: (type, content, email) => {
    const { currentUser, feedbacks } = get();
    if (!currentUser) {
      return { success: false, message: '请先登录' };
    }
    if (!content.trim()) {
      return { success: false, message: '请输入反馈内容' };
    }

    const newFeedback: Feedback = {
      id: `feedback-${Date.now()}`,
      userId: currentUser.id,
      username: currentUser.username,
      type: type as any,
      content: content.trim(),
      email,
      createdAt: new Date().toISOString(),
      replies: [],
      status: 'pending',
    };

    const updatedFeedbacks = [...feedbacks, newFeedback];
    saveFeedbacks(updatedFeedbacks);
    set({ feedbacks: updatedFeedbacks });
    return { success: true, message: '反馈提交成功' };
  },

  replyFeedback: (feedbackId, content) => {
    const { currentUser, feedbacks } = get();
    if (!currentUser) {
      return { success: false, message: '请先登录' };
    }
    if (!content.trim()) {
      return { success: false, message: '请输入回复内容' };
    }

    const updatedFeedbacks = feedbacks.map((f) => {
      if (f.id === feedbackId) {
        return {
          ...f,
          replies: [
            ...f.replies,
            {
              id: `reply-${Date.now()}`,
              content: content.trim(),
              createdAt: new Date().toISOString(),
              adminUsername: currentUser.role === 'admin' ? currentUser.username : undefined,
              userId: currentUser.id,
              username: currentUser.username,
            },
          ],
          status: 'replied' as const,
        };
      }
      return f;
    });

    saveFeedbacks(updatedFeedbacks);
    set({ feedbacks: updatedFeedbacks });
    return { success: true, message: '回复成功' };
  },

  resolveFeedback: (feedbackId) => {
    const { feedbacks } = get();
    const updatedFeedbacks = feedbacks.map((f) => {
      if (f.id === feedbackId) {
        return { ...f, status: 'resolved' as const };
      }
      return f;
    });
    saveFeedbacks(updatedFeedbacks);
    set({ feedbacks: updatedFeedbacks });
  },
    }),
    {
      name: 'softchoice-app-store',
      // 账号数据只通过 loadUsers/loadCurrentUser 读取，避免密码摘要（以及旧版明文密码）进入持久化状态
      partialize: (state) => ({ ...state, users: [], currentUser: null }),
      // 兼容旧版本已写入的 users/currentUser，读取时直接丢弃，不做明文比对
      merge: (persistedState, currentState) => {
        const persisted = { ...(persistedState as Partial<AppState> | undefined) };
        delete persisted.users;
        delete persisted.currentUser;
        return { ...currentState, ...persisted };
      },
    }
  )
);
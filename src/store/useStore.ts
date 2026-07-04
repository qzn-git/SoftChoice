import { create } from 'zustand';
import { Software, UserProfile, IdentityTag, User, UserRole, LoginLog } from '@/types';

const ADMIN_USER: User = {
  id: 'admin-001',
  username: 'admin',
  password: '12345',
  role: 'admin',
  createdAt: '2024-01-01',
};

function loadUsers(): User[] {
  try {
    const stored = localStorage.getItem('softchoice_users');
    if (stored) {
      const users = JSON.parse(stored) as User[];
      const hasAdmin = users.some((u) => u.username === 'admin');
      if (!hasAdmin) users.push(ADMIN_USER);
      return users;
    }
  } catch { /* ignore */ }
  return [ADMIN_USER];
}

function saveUsers(users: User[]) {
  localStorage.setItem('softchoice_users', JSON.stringify(users));
}

function loadLoginLogs(): LoginLog[] {
  try {
    const stored = localStorage.getItem('softchoice_login_logs');
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [];
}

function saveLoginLogs(logs: LoginLog[]) {
  localStorage.setItem('softchoice_login_logs', JSON.stringify(logs));
}

function loadCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem('softchoice_current_user');
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return null;
}

function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem('softchoice_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('softchoice_current_user');
  }
}

interface AppState {
  favorites: string[];
  compareList: string[];
  userProfile: UserProfile;
  searchQuery: string;
  selectedPlatform: string;
  selectedCategory: string;
  selectedPriceType: string;
  sortBy: string;
  userSoftwares: Software[];
  currentUser: User | null;
  users: User[];
  loginLogs: LoginLog[];
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedPlatform: (platform: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedPriceType: (priceType: string) => void;
  setSortBy: (sort: string) => void;
  updateUserIdentity: (tags: IdentityTag[]) => void;
  addUserSoftware: (software: Software) => void;
  removeUserSoftware: (id: string) => void;
  login: (username: string, password: string) => { success: boolean; message: string };
  logout: () => void;
  register: (username: string, password: string) => { success: boolean; message: string };
  addUser: (user: User) => { success: boolean; message: string };
  deleteUser: (userId: string) => void;
  getTodayLoginLogs: () => LoginLog[];
}

export const useStore = create<AppState>((set, get) => ({
  favorites: [],
  compareList: [],
  userProfile: {
    identityTags: ['普通用户'],
    favorites: [],
    compareList: [],
  },
  searchQuery: '',
  selectedPlatform: '',
  selectedCategory: '',
  selectedPriceType: '',
  sortBy: 'rating',
  userSoftwares: [],
  currentUser: loadCurrentUser(),
  users: loadUsers(),
  loginLogs: loadLoginLogs(),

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

  removeFromCompare: (id) =>
    set((state) => ({
      compareList: state.compareList.filter((c) => c !== id),
    })),

  clearCompare: () => set({ compareList: [] }),

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedPriceType: (priceType) => set({ selectedPriceType: priceType }),
  setSortBy: (sortBy) => set({ sortBy }),

  updateUserIdentity: (tags) =>
    set((state) => ({
      userProfile: { ...state.userProfile, identityTags: tags },
    })),

  addUserSoftware: (software) =>
    set((state) => ({
      userSoftwares: [...state.userSoftwares, software],
    })),

  removeUserSoftware: (id) =>
    set((state) => ({
      userSoftwares: state.userSoftwares.filter((s) => s.id !== id),
    })),

  login: (username, password) => {
    const { users, loginLogs } = get();
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) {
      return { success: false, message: '用户名或密码错误' };
    }

    const now = new Date().toISOString();
    const updatedUser = { ...user, lastLoginAt: now };
    const updatedUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
    const newLog: LoginLog = {
      id: `log-${Date.now()}`,
      username: user.username,
      loginTime: now,
      ip: '127.0.0.1',
    };
    const updatedLogs = [...loginLogs, newLog];

    saveCurrentUser(updatedUser);
    saveUsers(updatedUsers);
    saveLoginLogs(updatedLogs);

    set({ currentUser: updatedUser, users: updatedUsers, loginLogs: updatedLogs });
    return { success: true, message: '登录成功' };
  },

  logout: () => {
    saveCurrentUser(null);
    set({ currentUser: null });
  },

  register: (username, password) => {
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

    const newUser: User = {
      id: `user-${Date.now()}`,
      username: username.trim(),
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    set({ users: updatedUsers });
    return { success: true, message: '注册成功，请登录' };
  },

  addUser: (user) => {
    const { users } = get();
    if (users.some((u) => u.username === user.username)) {
      return { success: false, message: '该用户名已存在' };
    }
    const updatedUsers = [...users, user];
    saveUsers(updatedUsers);
    set({ users: updatedUsers });
    return { success: true, message: '添加用户成功' };
  },

  deleteUser: (userId) => {
    const { users, currentUser } = get();
    const userToDelete = users.find((u) => u.id === userId);
    if (!userToDelete) return;
    if (userToDelete.role === 'admin') return;
    const updatedUsers = users.filter((u) => u.id !== userId);
    saveUsers(updatedUsers);
    if (currentUser?.id === userId) {
      saveCurrentUser(null);
      set({ users: updatedUsers, currentUser: null });
    } else {
      set({ users: updatedUsers });
    }
  },

  getTodayLoginLogs: () => {
    const { loginLogs } = get();
    const today = new Date().toISOString().slice(0, 10);
    return loginLogs.filter((log) => log.loginTime.slice(0, 10) === today);
  },
}));
import { create } from 'zustand';
import { Software, UserProfile, IdentityTag, User, LoginLog, CategoryItem, Feedback } from '@/types';
import { authAPI, softwareAPI, userAPI, feedbackAPI, profileAPI, categoriesAPI } from '@/api';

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
  categories: CategoryItem[];
  currentUser: User | null;
  users: User[];
  loginLogs: LoginLog[];
  feedbacks: Feedback[];
  isLoading: boolean;

  toggleFavorite: (id: string) => Promise<void>;
  toggleCompare: (id: string) => Promise<void>;
  removeFromCompare: (id: string) => void;
  clearCompare: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedPlatform: (platform: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedPriceType: (priceType: string) => void;
  setSortBy: (sort: string) => void;
  updateUserIdentity: (tags: IdentityTag[]) => Promise<void>;
  addUserSoftware: (software: Software) => Promise<void>;
  removeUserSoftware: (id: string) => Promise<void>;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  register: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  addUser: (user: User) => Promise<{ success: boolean; message: string }>;
  deleteUser: (userId: string) => Promise<void>;
  updateUserPassword: (userId: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  getTodayLoginLogs: () => Promise<LoginLog[]>;
  addCategory: (name: string, description?: string) => Promise<{ success: boolean; message: string }>;
  deleteCategory: (id: string) => Promise<void>;
  updateCategory: (id: string, name: string, description?: string) => Promise<{ success: boolean; message: string }>;
  submitFeedback: (type: string, content: string, email?: string) => Promise<{ success: boolean; message: string }>;
  replyFeedback: (feedbackId: string, content: string) => Promise<{ success: boolean; message: string }>;
  loadCurrentUser: () => Promise<void>;
  loadCategories: () => Promise<void>;
  loadUsers: () => Promise<void>;
  loadFeedbacks: () => Promise<void>;
  loadUserProfile: () => Promise<void>;
}

export const useStore = create<AppState>()((set, get) => ({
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
  categories: [],
  currentUser: null,
  users: [],
  loginLogs: [],
  feedbacks: [],
  isLoading: false,

  toggleFavorite: async (id) => {
    const result = await profileAPI.toggleFavorite(id);
    if (result.success) {
      const { favorites } = get();
      const newFavorites = favorites.includes(id)
        ? favorites.filter((f) => f !== id)
        : [...favorites, id];
      set({ favorites: newFavorites });
      await get().loadUserProfile();
    }
  },

  toggleCompare: async (id) => {
    const { compareList } = get();
    if (compareList.includes(id)) {
      set({ compareList: compareList.filter((c) => c !== id) });
      await profileAPI.toggleCompare(id);
      return;
    }
    if (compareList.length >= 6) {
      return;
    }
    const result = await profileAPI.toggleCompare(id);
    if (result.success) {
      set({ compareList: [...compareList, id] });
    }
  },

  removeFromCompare: (id) => {
    set((state) => ({
      compareList: state.compareList.filter((c) => c !== id),
    }));
  },

  clearCompare: async () => {
    await profileAPI.clearCompare();
    set({ compareList: [] });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedPriceType: (priceType) => set({ selectedPriceType: priceType }),
  setSortBy: (sortBy) => set({ sortBy }),

  updateUserIdentity: async (tags) => {
    await profileAPI.update({ identityTags: tags });
    set((state) => ({
      userProfile: { ...state.userProfile, identityTags: tags },
    }));
  },

  addUserSoftware: async (software) => {
    const result = await softwareAPI.create(software);
    if (result.success) {
      set((state) => ({
        userSoftwares: [...state.userSoftwares, software],
      }));
    }
  },

  removeUserSoftware: async (id) => {
    const result = await softwareAPI.delete(id);
    if (result.success) {
      set((state) => ({
        userSoftwares: state.userSoftwares.filter((s) => s.id !== id),
      }));
    }
  },

  login: async (username, password) => {
    const result = await authAPI.login(username, password);
    if (result.success && result.user) {
      set({ currentUser: result.user });
      await get().loadUserProfile();
      await get().loadCategories();
    }
    return { success: result.success, message: result.message };
  },

  logout: async () => {
    await authAPI.logout();
    set({ currentUser: null, favorites: [], compareList: [], userProfile: { identityTags: ['普通用户'], favorites: [], compareList: [] } });
  },

  register: async (username, password) => {
    const result = await authAPI.register(username, password);
    return { success: result.success, message: result.message };
  },

  changePassword: async (oldPassword, newPassword) => {
    const result = await authAPI.changePassword(oldPassword, newPassword);
    return { success: result.success, message: result.message };
  },

  addUser: async (user) => {
    const result = await userAPI.create(user.username, user.password, user.role);
    if (result.success) {
      await get().loadUsers();
    }
    return { success: result.success, message: result.message };
  },

  deleteUser: async (userId) => {
    const result = await userAPI.delete(userId);
    if (result.success) {
      await get().loadUsers();
    }
  },

  updateUserPassword: async (userId, newPassword) => {
    const result = await userAPI.updatePassword(userId, newPassword);
    return { success: result.success, message: result.message };
  },

  getTodayLoginLogs: async () => {
    const result = await userAPI.getTodayLoginLogs();
    if (result.success) {
      set({ loginLogs: result.data });
    }
    return result.data || [];
  },

  addCategory: async (name, description) => {
    const result = await categoriesAPI.create(name, description);
    if (result.success) {
      await get().loadCategories();
    }
    return { success: result.success, message: result.message };
  },

  deleteCategory: async (id) => {
    const result = await categoriesAPI.delete(id);
    if (result.success) {
      await get().loadCategories();
    }
  },

  updateCategory: async (id, name, description) => {
    const result = await categoriesAPI.update(id, name, description);
    if (result.success) {
      await get().loadCategories();
    }
    return { success: result.success, message: result.message };
  },

  submitFeedback: async (type, content, email) => {
    const result = await feedbackAPI.create(type, content, email);
    if (result.success) {
      await get().loadFeedbacks();
    }
    return { success: result.success, message: result.message };
  },

  replyFeedback: async (feedbackId, content) => {
    const result = await feedbackAPI.reply(feedbackId, content);
    if (result.success) {
      await get().loadFeedbacks();
    }
    return { success: result.success, message: result.message };
  },

  loadCurrentUser: async () => {
    const result = await authAPI.getCurrentUser();
    if (result.success && result.data) {
      set({ currentUser: result.data });
      await get().loadUserProfile();
      await get().loadCategories();
    }
  },

  loadCategories: async () => {
    const result = await softwareAPI.getCategories();
    if (result.success) {
      set({ categories: result.data });
    }
  },

  loadUsers: async () => {
    const result = await userAPI.getAll();
    if (result.success) {
      set({ users: result.data });
    }
  },

  loadFeedbacks: async () => {
    const current = get();
    if (current.currentUser?.role === 'admin') {
      const result = await feedbackAPI.getAll();
      if (result.success) {
        set({ feedbacks: result.data.map((f: any) => ({ ...f, userId: f.user_id })) });
      }
    } else {
      const result = await feedbackAPI.getByUser();
      if (result.success) {
        set({ feedbacks: result.data.map((f: any) => ({ ...f, userId: f.user_id })) });
      }
    }
  },

  loadUserProfile: async () => {
    const result = await profileAPI.get();
    if (result.success && result.data) {
      set({
        userProfile: {
          identityTags: result.data.identityTags || ['普通用户'],
          favorites: result.data.favorites || [],
          compareList: result.data.compareList || [],
        },
        favorites: result.data.favorites || [],
        compareList: result.data.compareList || [],
      });
    }
  },
}));
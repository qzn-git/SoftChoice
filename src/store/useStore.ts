import { create } from 'zustand';
import { Software, UserProfile, IdentityTag } from '@/types';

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
}

export const useStore = create<AppState>((set) => ({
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
}));
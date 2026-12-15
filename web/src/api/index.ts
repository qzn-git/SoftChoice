const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3001/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  token?: string;
  user?: any;
}

export async function request<T>(url: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('softchoice_token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      return { success: false, message: `HTTP error! status: ${response.status}` };
    }

    return response.json();
  } catch (error) {
    console.error('Request error:', error);
    return { success: false, message: '网络请求失败，请检查后端服务是否启动' };
  }
}

export const authAPI = {
  login: async (username: string, password: string): Promise<ApiResponse<{ user: any }>> => {
    const result = await request<{ user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (result.success && result.token) {
      localStorage.setItem('softchoice_token', result.token);
    }
    return result;
  },

  register: async (username: string, password: string): Promise<ApiResponse> => {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  logout: async (): Promise<ApiResponse> => {
    const result = await request('/auth/logout', { method: 'POST' });
    localStorage.removeItem('softchoice_token');
    return result;
  },

  changePassword: async (oldPassword: string, newPassword: string): Promise<ApiResponse> => {
    return request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  },

  getCurrentUser: async (): Promise<ApiResponse<{ user: any }>> => {
    return request('/auth/current-user');
  },
};

export const softwareAPI = {
  getAll: async (params: {
    search?: string;
    platform?: string;
    category?: string;
    price?: string;
    sort?: string;
    page?: number;
    limit?: number;
    ids?: string;
  }): Promise<ApiResponse<{ list: any[]; total: number }>> => {
    const queryString = new URLSearchParams(params as any).toString();
    return request(`/software?${queryString}`);
  },

  getById: async (id: string): Promise<ApiResponse<any>> => {
    return request(`/software/${id}`);
  },

  create: async (data: any): Promise<ApiResponse> => {
    return request('/software', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: any): Promise<ApiResponse> => {
    return request(`/software/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<ApiResponse> => {
    return request(`/software/${id}`, {
      method: 'DELETE',
    });
  },

  getCategories: async (): Promise<ApiResponse<any[]>> => {
    return request('/software/category/list');
  },

  getStats: async (): Promise<ApiResponse<any[]>> => {
    return request('/software/stats/categories');
  },
};

export const userAPI = {
  getAll: async (): Promise<ApiResponse<any[]>> => {
    return request('/users');
  },

  create: async (username: string, password: string, role?: string): Promise<ApiResponse> => {
    return request('/users', {
      method: 'POST',
      body: JSON.stringify({ username, password, role }),
    });
  },

  updatePassword: async (id: string, password: string): Promise<ApiResponse> => {
    return request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ password }),
    });
  },

  delete: async (id: string): Promise<ApiResponse> => {
    return request(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  getLoginLogs: async (): Promise<ApiResponse<any[]>> => {
    return request('/users/login-logs');
  },

  getTodayLoginLogs: async (): Promise<ApiResponse<any[]>> => {
    return request('/users/login-logs/today');
  },

  deleteLoginLog: async (id: string): Promise<ApiResponse> => {
    return request(`/users/login-logs/${id}`, {
      method: 'DELETE',
    });
  },

  deleteAllLoginLogs: async (): Promise<ApiResponse> => {
    return request('/users/login-logs', {
      method: 'DELETE',
    });
  },
};

export const feedbackAPI = {
  create: async (type: string, content: string, email?: string): Promise<ApiResponse> => {
    return request('/feedback', {
      method: 'POST',
      body: JSON.stringify({ type, content, email }),
    });
  },

  getAll: async (status?: string): Promise<ApiResponse<any[]>> => {
    const queryString = status ? `?status=${status}` : '';
    return request(`/feedback${queryString}`);
  },

  getByUser: async (): Promise<ApiResponse<any[]>> => {
    return request('/feedback/user');
  },

  reply: async (id: string, content: string): Promise<ApiResponse> => {
    return request(`/feedback/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  updateStatus: async (id: string, status: string): Promise<ApiResponse> => {
    return request(`/feedback/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

export const profileAPI = {
  get: async (): Promise<ApiResponse<any>> => {
    return request('/profile');
  },

  update: async (data: { identityTags?: string[]; favorites?: string[]; compareList?: string[] }): Promise<ApiResponse> => {
    return request('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  toggleFavorite: async (softwareId: string): Promise<ApiResponse<{ favorites: string[] }>> => {
    return request(`/profile/favorite/${softwareId}`, {
      method: 'POST',
    });
  },

  toggleCompare: async (softwareId: string): Promise<ApiResponse<{ compareList: string[] }>> => {
    return request(`/profile/compare/${softwareId}`, {
      method: 'POST',
    });
  },

  clearCompare: async (): Promise<ApiResponse> => {
    return request('/profile/compare', {
      method: 'DELETE',
    });
  },
};

export const aiAPI = {
  // AI 密钥只保存在后端，前端仅调用后端代理接口
  chat: async (message: string): Promise<ApiResponse<{ content: string }>> => {
    return request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};

export const categoriesAPI = {
  getAll: async (): Promise<ApiResponse<any[]>> => {
    return request('/categories');
  },

  create: async (name: string, description?: string, parentId?: string): Promise<ApiResponse> => {
    return request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description, parentId }),
    });
  },

  update: async (id: string, name: string, description?: string): Promise<ApiResponse> => {
    return request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    });
  },

  delete: async (id: string): Promise<ApiResponse> => {
    return request(`/categories/${id}`, {
      method: 'DELETE',
    });
  },
};
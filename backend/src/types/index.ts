export interface Software {
  id: string;
  name: string;
  logo: string;
  shortDescription: string;
  description: string;
  platform: string;
  category: string;
  tags: string;
  price: string;
  priceValue: string;
  hasAds: boolean;
  rating: number;
  reviewCount: number;
  releaseDate: string;
  lastUpdateDate: string;
  developer: string;
  version: string;
  downloadCount: string;
  downloadLink: string;
  officialSite: string;
  appSize: string;
  systemRequirements: string;
  screenshots: string;
  pros: string;
  cons: string;
  requiresVPN: boolean;
  openSource: boolean;
  openSourceLicense?: string;
  repoUrl?: string;
  usability: number;
  functionality: number;
  security: number;
  valueForMoney: number;
  designQuality: number;
  alternatives: string;
  createdAt: string;
  updatedAt: string;
}

export interface CapabilityRadar {
  usability: number;
  functionality: number;
  security: number;
  valueForMoney: number;
  designQuality: number;
}

export type Platform = 'iOS' | 'Android' | 'Web' | 'Windows' | 'macOS' | 'Linux' | '小程序';

export type Category = 
  | '文档处理'
  | '即时通讯'
  | '修图设计'
  | '视频剪辑'
  | '笔记工具'
  | '项目管理'
  | '代码开发'
  | '财务管理'
  | '社交交友'
  | '浏览器'
  | '安全工具'
  | '视频播放'
  | '游戏娱乐'
  | '音乐音频'
  | '云存储'
  | '阅读学习'
  | 'AI工具'
  | '购物比价';

export interface CategoryItem {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  parentId?: string;
  softwareCount: number;
  createdAt: string;
  updatedAt: string;
}

export type PriceType = '免费' | '订阅' | '买断' | '免费增值';

export interface UserProfile {
  userId: string;
  identityTags: string;
  favorites: string;
  compareList: string;
  createdAt: string;
  updatedAt: string;
}

export type IdentityTag = '学生' | '设计师' | '程序员' | '财务' | '普通用户';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt?: string;
}

export type UserRole = 'admin' | 'user';

export interface LoginLog {
  id: string;
  userId: string;
  username: string;
  loginTime: string;
  ip: string;
}

export interface Feedback {
  id: string;
  userId: string;
  username: string;
  type: string;
  content: string;
  email?: string;
  createdAt: string;
  status: 'pending' | 'replied' | 'resolved';
}

export interface FeedbackReply {
  id: string;
  feedbackId: string;
  userId: string;
  username: string;
  adminUsername?: string;
  content: string;
  createdAt: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: Partial<User>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}
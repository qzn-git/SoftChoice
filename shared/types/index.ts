export interface Software {
  id: string;
  name: string;
  logo: string;
  shortDescription: string;
  description: string;
  platform: Platform[];
  category: Category;
  primaryCategory?: string;
  secondaryCategory?: string;
  tags: string[];
  price: PriceType;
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
  systemRequirements: string[];
  screenshots: string[];
  pros: string[];
  cons: string[];
  requiresVPN: boolean;
  openSource: boolean;
  openSourceLicense?: string;
  repoUrl?: string;
  capabilities: CapabilityRadar;
  alternatives: string[];
  isAlternativeOf?: string[];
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
}

export type PriceType = '免费' | '订阅' | '买断' | '免费增值';

export interface UserProfile {
  identityTags: IdentityTag[];
  favorites: string[];
  compareList: string[];
}

export type IdentityTag = '学生' | '设计师' | '程序员' | '财务' | '普通用户';

export interface Scenario {
  id: string;
  name: string;
  icon: string;
  category: Category;
}

export interface RankingItem {
  type: '今日热门' | '本周飙升' | '编辑精选' | '小白入门榜' | '极客发烧榜';
  softwareIds: string[];
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  softwareIds: string[];
  coverImage: string;
}

export interface PriceHistory {
  date: string;
  price: number;
}

export interface PriceTracking {
  softwareId: string;
  history: PriceHistory[];
  lowestPrice: number;
  highestPrice: number;
  blackFridayDeal: boolean;
  tip: string;
}

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt?: string;
  // 仅离线端（app/）使用：加盐 PBKDF2 摘要，任何情况下都不保存明文密码
  passwordHash?: string;
}

export interface LoginLog {
  id: string;
  username: string;
  loginTime: string;
  ip: string;
}

export type FeedbackType = 'bug' | 'feature' | 'suggest' | 'other';

export interface FeedbackReply {
  id: string;
  content: string;
  createdAt: string;
  adminUsername?: string;
  userId: string;
  username: string;
}

export interface Feedback {
  id: string;
  userId: string;
  username: string;
  type: FeedbackType;
  content: string;
  email?: string;
  createdAt: string;
  replies: FeedbackReply[];
  status: 'pending' | 'replied' | 'resolved';
}
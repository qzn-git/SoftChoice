export interface Software {
  id: string;
  name: string;
  logo: string;
  shortDescription: string;
  description: string;
  platform: Platform[];
  category: Category;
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

export type PriceType = '免费' | '订阅' | '买断' | '免费增值';

export interface UserProfile {
  identityTags: IdentityTag[];
  favorites: string[];
  compareList: string[];
}

export type IdentityTag = '学生' | '设计师' | '程序员' | '财务' | '普通用户';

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

export interface Scenario {
  id: string;
  name: string;
  icon: string;
  category: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
  createdAt: string;
  lastLoginAt?: string;
  // 仅保存加盐 PBKDF2 摘要，不保存明文密码
  passwordHash?: string;
}
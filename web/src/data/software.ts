import { softwareList as sharedSoftwareList } from '@shared/data/software';

export const scenarios = [
  { id: 's1', name: '学习笔记', icon: '📝', category: '笔记工具' },
  { id: 's2', name: '修图设计', icon: '🎨', category: '修图设计' },
  { id: 's3', name: '视频剪辑', icon: '🎬', category: '视频剪辑' },
  { id: 's4', name: '代码开发', icon: '💻', category: '代码开发' },
  { id: 's5', name: '项目管理', icon: '📋', category: '项目管理' },
  { id: 's6', name: '即时通讯', icon: '💬', category: '即时通讯' },
  { id: 's7', name: '浏览器', icon: '🌐', category: '浏览器' },
  { id: 's8', name: 'AI工具', icon: '🤖', category: 'AI工具' },
];

export const collections = [
  { id: 'col-1', title: '效率工具合集', description: '提升工作效率的必备工具', coverImage: '' },
  { id: 'col-2', title: '设计工具精选', description: '设计师必备的创意工具', coverImage: '' },
  { id: 'col-3', title: '开发者工具', description: '程序员的神兵利器', coverImage: '' },
  { id: 'col-4', title: '学习必备', description: '学生党必备学习工具', coverImage: '' },
];

export const rankings = [
  { type: '今日热门' as const, softwareIds: ['1', '5', '10', '14', '17', '21'] },
  { type: '本周飙升' as const, softwareIds: ['16', '20', '8', '19', '22', '24'] },
  { type: '编辑精选' as const, softwareIds: ['2', '7', '11', '15', '23', '27'] },
  { type: '小白入门榜' as const, softwareIds: ['6', '12', '18', '21', '26', '3'] },
  { type: '极客发烧榜' as const, softwareIds: ['2', '7', '11', '14', '19', '16'] },
];

export const softwareList = sharedSoftwareList;
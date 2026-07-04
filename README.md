# SoftChoice - 智能软件推荐平台

基于多维数据分析的智能软件推荐网站，帮助用户从海量软件中精准筛选最适合的工具。支持场景化搜索、多维度对比、雷达图可视化、价格追踪等功能。

## 功能概览

### 智能引导与筛选
- **场景化入口**：按使用场景快速查找（如"想找记账工具"、"想找视频剪辑"）
- **精细化筛选**：平台、分类、价格类型、最低评分、有无广告、是否需要科学上网、是否开源
- **多维度排序**：综合评分、热度最高、好评率、最新上架

### 软件详情与对比
- **详情页**：基础信息、开发商、版本号、下载量、系统要求、优缺点分析
- **对比中心**：支持勾选 4-6 款软件进行对比，差异化高亮优劣势项
- **三种视图**：表格视图（参数直观对比）、雷达图（五维能力对比）、详情视图（深度评测）
- **雷达图**：易用性、功能性、安全性、性价比、界面设计五个维度

### 个性化与榜单
- **收藏功能**：心形图标一键收藏，集中管理感兴趣的软件
- **榜单系统**：今日热门、本周飙升、编辑精选、小白入门榜、极客发烧榜
- **合集推荐**：大学生必备APP套装、Windows装机神器、PS替代软件、隐私安全工具

### 价格追踪
- 监控付费软件定价历史
- 历史最低价/最高价记录
- 黑五促销提示与购买建议

### 后台管理
- 软件库 CRUD 操作
- 数据概览面板（软件总数、免费数量、分类数量）
- 搜索与筛选管理

## 技术栈

| 技术 | 用途 |
|------|------|
| React 18 | 前端框架 |
| TypeScript | 类型安全 |
| Vite 5 | 构建工具 |
| Tailwind CSS 3 | 样式框架 |
| React Router v6 | 路由管理 |
| Zustand | 状态管理 |
| ECharts | 雷达图可视化 |

## 项目结构

```
SoftChoice/
├── index.html                  # 入口HTML
├── package.json                # 依赖配置
├── vite.config.ts              # Vite配置（含路径别名@/）
├── tsconfig.json               # TypeScript配置
├── tailwind.config.js          # Tailwind配置（自定义主题色）
├── postcss.config.js           # PostCSS配置
├── public/
│   └── favicon.svg             # 网站图标
└── src/
    ├── main.tsx                # 应用入口
    ├── App.tsx                 # 路由配置
    ├── index.css               # 全局样式 + Tailwind指令
    ├── types/
    │   └── index.ts            # 核心类型定义
    ├── data/
    │   └── software.ts         # Mock数据（25款软件）
    ├── store/
    │   └── useStore.ts         # Zustand全局状态
    ├── components/
    │   ├── Layout.tsx          # 全局布局（导航栏/搜索/页脚）
    │   ├── SoftwareCard.tsx    # 软件卡片组件
    │   └── RadarChart.tsx      # 雷达图组件（ECharts）
    └── pages/
        ├── Home.tsx            # 首页（场景入口/热门/合集/AI推荐）
        ├── SoftwareList.tsx    # 软件库（筛选/排序/列表）
        ├── SoftwareDetail.tsx  # 软件详情（信息/雷达图/替代/价格追踪）
        ├── Compare.tsx         # 对比中心（表格/雷达图/详情三视图）
        ├── Favorites.tsx       # 我的收藏
        └── Admin.tsx           # 后台管理
```

## 路由说明

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 场景入口、热门推荐、合集、AI推荐 |
| `/list` | 软件库 | 支持 `?search=`、`?category=`、`?collection=`、`?sort=` 参数 |
| `/software/:id` | 软件详情 | 完整信息、雷达图、替代软件、价格追踪 |
| `/compare` | 对比中心 | 表格/雷达图/详情三种视图切换 |
| `/favorites` | 我的收藏 | 收藏软件管理 |
| `/admin` | 后台管理 | 软件CRUD、数据概览 |

## 核心数据模型

### Software（软件）
```typescript
{
  id: string;              // 唯一标识
  name: string;            // 软件名称
  logo: string;            // Logo URL
  shortDescription: string;// 一句话简介
  description: string;     // 详细描述
  platform: Platform[];    // 支持平台
  category: Category;      // 分类
  tags: string[];          // 标签
  price: PriceType;        // 价格类型（免费/订阅/买断/免费增值）
  priceValue: string;      // 具体价格
  rating: number;          // 评分（0-5）
  reviewCount: number;     // 评价数
  developer: string;       // 开发商
  version: string;         // 版本号
  downloadCount: string;   // 下载量
  pros: string[];          // 优点
  cons: string[];          // 缺点
  capabilities: CapabilityRadar; // 五维能力值
  alternatives: string[];  // 替代软件ID列表
  openSource: boolean;     // 是否开源
  requiresVPN: boolean;    // 是否需要科学上网
  // ...更多字段
}
```

### CapabilityRadar（能力雷达）
```typescript
{
  usability: number;       // 易用性 (0-10)
  functionality: number;   // 功能性 (0-10)
  security: number;        // 安全性 (0-10)
  valueForMoney: number;   // 性价比 (0-10)
  designQuality: number;   // 界面设计 (0-10)
}
```

## 状态管理（Zustand）

全局状态通过 `useStore` hook 管理，核心状态包括：

| 状态 | 类型 | 说明 |
|------|------|------|
| `favorites` | `string[]` | 收藏的软件ID列表 |
| `compareList` | `string[]` | 对比列表（最多6个） |
| `searchQuery` | `string` | 搜索关键词 |
| `selectedPlatform` | `string` | 筛选的平台 |
| `selectedCategory` | `string` | 筛选的分类 |
| `selectedPriceType` | `string` | 筛选的价格类型 |
| `sortBy` | `string` | 排序方式 |
| `userProfile` | `UserProfile` | 用户画像（身份标签） |

## 快速开始

### 环境要求
- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

开发服务器默认运行在 `http://localhost:5173/`。

### 自定义配置

- **主题色**：修改 `tailwind.config.js` 中的 `colors.primary` 和 `colors.accent`
- **Mock数据**：编辑 `src/data/software.ts` 中的软件数据
- **类型定义**：新增字段在 `src/types/index.ts` 中扩展

## 数据说明

当前版本使用内置 Mock 数据，包含：
- **25款** 真实软件（Notion、Obsidian、VS Code、Chrome、Photoshop等）
- **4个** 推荐合集
- **5类** 榜单数据
- **3条** 价格追踪记录

后续可接入真实API（应用商店爬虫、厂商数据等）替换 Mock 数据。
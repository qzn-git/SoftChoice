# SoftChoice 项目概览

> 面向新成员/接手者的快速摸底文档。基于 `main` 分支单次提交 `b18d8d9 v1.1 架构优化` 的实际代码整理，与现有 `README.md` 存在差异（见「风险」第 1 条）。

## 1. 项目定位

「智能软件推荐平台」：按场景发现软件、多维筛选、4–6 款对比（表格/雷达图/详情）、收藏、榜单合集、价格追踪，附带管理后台（软件/分类/用户/反馈）与登录注册。

当前形态是一个 **三端 monorepo**，但三端并非同一套代码的三种壳：

| 端 | 形态 | 数据来源 |
|---|---|---|
| `web/` | 桌面优先的 Web 站点 | 调用 `backend` REST API（真实登录、收藏落库） |
| `backend/` | Express + sql.js（SQLite 文件） | 唯一的服务端与数据权威 |
| `app/` | Capacitor Android App（React SPA） | 纯本地：内置 64 条 Mock 数据 + `localStorage` |

`shared/` 为三端共享的类型、常量、工具与 Mock 数据；但 `web` 与 `app` 是两套独立页面实现（同功能双写）。

## 2. 技术栈与主要依赖

| 层 | 技术与依赖 |
|---|---|
| Web 前端 | React 18、TypeScript 5.5、Vite 5、React Router v6、Zustand 4、Tailwind CSS 3、ECharts 5 + echarts-for-react |
| 移动端 | 同上（ECharts 6）+ Capacitor 6.2（`@capacitor/android`、`cli`、`core`）、Gradle |
| 后端 | Node + Express 4、TypeScript 5.4（CommonJS）、sql.js 1.14（WASM 版 SQLite）、bcrypt 5、jsonwebtoken 9、cors、dotenv、ts-node-dev |
| 共享层 | 纯 TS 源码，通过别名 `@shared/*` 引用，无独立构建 |
| 工具链 | 无 ESLint / Prettier / 测试框架 / CI 配置 |

注意版本分叉：`web` 用 ECharts 5，`app` 用 ECharts 6；`web` 的 `package.json` 里带 `dotenv`（浏览器端无用）。

## 3. 目录结构与职责

```
SoftChoice/
├── shared/                     # 三端共享（TS 源码，无 package.json）
│   ├── types/index.ts          # 全部核心类型：Software / CapabilityRadar / User / Feedback ...
│   ├── data/software.ts        # 64 条软件 Mock + 场景/合集/榜单/价格追踪（2300 行，三端唯一数据源）
│   ├── constants/              # platform、priceType、sortOption 常量
│   ├── utils/                  # rating / date / string 小工具
│   ├── tmp-ark-test.js         # ⚠ 火山引擎 ARK 接口临时调试脚本
│   └── test-ark-api.js         # ⚠ 同上，探测 /responses 与 /chat/completions
├── backend/                    # Express API（端口 3001）
│   ├── src/index.ts            # 启动入口：建连 → 建表 → 灌种子数据 → listen
│   ├── src/config/
│   │   ├── database.ts         # sql.js 初始化、query()/execute()，每次写回整库文件
│   │   ├── initDB.ts           # 建表 DDL + 初始化 admin 与 26 个分类
│   │   └── initSoftware.ts     # 分类映射 + 从 shared/data 导入软件
│   ├── src/routes/             # auth / software / users / feedback / profile / categories
│   ├── src/middleware/auth.ts  # Bearer 校验、requireAdmin
│   ├── src/utils/jwt.ts        # 签发/校验/解码 JWT
│   ├── data/database.sqlite    # ⚠ 被提交进 Git 的运行时数据库
│   └── dist/                   # ⚠ 被提交的编译产物（含 sql-wasm.wasm、重复的 dist/backend/src/*）
├── web/                        # Web 端（端口 5173）
│   ├── src/main.tsx            # React 挂载
│   ├── src/App.tsx             # BrowserRouter 路由 + ProtectedRoute
│   ├── src/api/index.ts        # 唯一 HTTP 层：request() + auth/software/user/feedback/profile/categories API
│   ├── src/store/useStore.ts   # Zustand 全局状态（服务端数据的唯一入口）
│   ├── src/hooks/useSoftware.ts# 列表/详情/统计的取数 hook
│   ├── src/pages/              # Home、SoftwareList、SoftwareDetail、Compare、Favorites、Admin、MessageCenter、Login、Register
│   ├── src/components/         # Layout、SoftwareCard、RadarChart、AISearchDialog、CascadingSelect、MiniSelect、ConfirmModal
│   └── public/                 # 404.html、download.html、sitemap.xml、robots.txt、manifest.json
└── app/                        # Capacitor 移动端（端口 5174）
    ├── src/App.tsx             # 手写 switch 路由（useState 管理当前页），非 React Router
    ├── src/pages/              # HomePage、ListPage、DetailPage、ComparePage、FavoritesPage、ProfilePage、SettingsPage、MessageCenterPage、FeedbackPage、FeedbackAdminPage、TestPage、Login/Register/ChangePassword
    ├── src/components/         # TabBar、RadarChart、SoftwareCard、AISearchDialog
    ├── src/store/useStore.ts   # 基于 localStorage 的自实现状态（含硬编码 admin/12345 与 26 个分类）
    └── android/                # Capacitor 生成的 Android 工程（Gradle）
```

## 4. 核心模块与关键入口

**后端启动链**（[index.ts](file:///workspace/SoftChoice-g2h9dis3/backend/src/index.ts)）：`initDatabaseConnection()` → `initDatabase()`（建 7 张表 + 默认管理员 + 26 个分类）→ `initSoftwareData()`（software 表为空时灌入 shared Mock）→ `app.listen(3001)`。路由统一挂在 `/api`。

**API 面**（`/api/*`）：

- `auth`：login / register / change-password / logout / current-user（唯一无需鉴权的两组：login、register）
- `software`：`GET /`（search/platform/category/price/sort/page/limit/ids）、`GET /:id`、`POST|PUT|DELETE`（仅 admin）、`GET /category/list`、`GET /stats/categories`
- `users`：admin 专属用户 CRUD + 登录日志（含今日、清空）
- `profile`：身份标签、收藏、对比列表（对比上限 6 条）
- `feedback`：提交、按用户查询、管理员列表、回复、改状态
- `categories`：列表 + admin CRUD

**鉴权**：`Authorization: Bearer <JWT>`，payload 为 `{userId, username, role}`，默认 7 天过期；`requireAdmin` 做角色校验；前端 token 存 `localStorage.softchoice_token`。

**数据层**：sql.js 内存库，启动时读入 `.sqlite` 文件，`execute()` 后 `db.export()` 全量写回磁盘；行→驼峰对象的映射、JSON 字段 `JSON.parse` 集中在 [software.ts](file:///workspace/SoftChoice-g2h9dis3/backend/src/routes/software.ts)。

**Web 入口**：`main.tsx` → `App.tsx`（`Layout` 包裹 `Routes`；除 `/login`、`/register` 外全部经 `ProtectedRoute` 重定向登录）→ 页面通过 `useStore` 拿数据，`useStore` 只调 `src/api`。API 基址取 `VITE_API_URL`，缺省 `http://localhost:3001/api`。

**移动端入口**：`App.tsx` 以 `PageType` 字符串 + `darkMode` Context 管理导航与主题，`TabBar` 做底部导航；全部数据取自 `@shared/data/software` 与 `localStorage`（`softchoice_app_users` / `softchoice_app_current_user`），**不访问后端**。

**「AI 推荐」的真实实现**：`AISearchDialog` 内是本地关键词打分（分类词表、平台词表、免费/开源/无广告偏好、替代关系加权、评分微调），无网络请求；`setTimeout` 模拟思考延迟。

## 5. 构建 / 运行 / 测试

环境：Node ≥ 18、npm ≥ 9；Android 需 JDK + Android SDK。

```bash
# 后端（先启动，端口 3001）
cd backend && npm install
npm run dev        # ts-node-dev src/index.ts
npm run build && npm start   # tsc → node dist/index.js

# Web（端口 5173）
cd web && npm install
npm run dev        # Vite
npm run build      # tsc -b && vite build
npm run preview

# 移动端（端口 5174）
cd app && npm install
npm run dev
npm run build
npm run capacitor:sync       # cap sync → 同步到 android/
# 之后用 Android Studio 打开 app/android，或 ./gradlew assembleDebug
```

要点：

- 后端依赖 `dist/sql-wasm.wasm`（`locateFile` 指向 `backend/dist`），该文件目前靠 **提交进仓库** 保证可用；若清理 `dist`，需手工补回。
- `DB_PATH` 相对 `backend` 工作目录，默认 `./data/database.sqlite`。
- Web 的 `VITE_API_URL` 取自 `web/.env`（已提交）。
- **没有任何自动化测试**（无 test 脚本、无 vitest/jest 配置），验证只能靠手测；也没有 lint/format/CI 环节。

## 6. 代码风格与约定

- 2 空格缩进、单引号、分号结尾；TS + 函数式组件 + 默认导出组件，Hook 用 `useXxx` 命名。
- 路径别名统一：`@/*` → 本端 `src`，`@shared/*` → `shared`（tsconfig `paths` 与 Vite `resolve.alias` 双份维护）。
- 样式全部为 Tailwind 原子类，主题色集中在 `tailwind.config.js` 的 `primary`（蓝）/`accent`（品红）；`index.css` 放 Tailwind 指令与 `btn-primary` 等少量组件类。
- 注释、日志、UI 文案、接口 `message` 均为中文；客户端提示语不区分成功/失败码，统一 `res.json({ success, message, data })`。
- Zustand 单 store 承载全部状态（服务端数据 + UI 筛选条件），页面不直接 fetch。
- 类型集中定义在 `shared/types/index.ts`，页面内对接口返回值大量使用 `any`。

## 7. 明显风险与待办

**P0 — 立即处理**

1. **密钥入库**：根 `.env`（被 Git 跟踪）含 `VITE_ARK_API_KEY`（46 字符真实值）与 `VITE_API_URL`；`backend/.env` 含 `JWT_SECRET`。`.gitignore` 虽有 `*.env`，但文件已提交，历史仍可检出 → 应轮换密钥、`git rm --cached`、改用 `.env.example`。
2. **默认口令**：`initDB.ts` 自动创建 `admin / 12345`；`app` 端 `useStore.ts` 同样硬编码 `ADMIN_USER` 且用明文密码比对（还会「纠正」本地改过的 admin 密码）。
3. **`VITE_` 前缀误用**：ARK Key 放在 `VITE_` 变量里意味着一旦真正接入，密钥会被打进浏览器包；LLM 调用必须走后端代理。

**P1 — 功能/正确性**

4. 数据层单点：sql.js 为内存库 + 每次写全量 `writeFileSync`，无事务、无并发/多实例保护，进程异常即可能丢写；`execute()` 返回的 `lastInsertRowid` 实际是 `getRowsModified()`，语义错误。
5. 运行态数据入库：`backend/data/database.sqlite` 被提交，任何人可读到历史用户与 bcrypt 哈希；应移出版本库。
6. 认证较弱：无刷新令牌/吊销，`logout` 仅前端清 token；密码最小长度 4；CORS 全开放、无速率限制；列表 `limit` 未设上限。
7. 双端重复实现：`web` 与 `app` 各写一套页面、状态与分类数据（`initDB.ts` 与 `app/src/store` 的分类清单重复），修正需两边同步，建议收敛到 `shared`。
8. `app` 完全离线：用户、收藏、反馈只存 `localStorage`，与 Web 账号体系互不相通；`settings`/`FeedbackAdminPage` 等页面在本地数据模型下语义不完整。
9. 名不副实的能力：README 宣传的「AI 推荐」是关键词匹配；「价格追踪」只有 `shared/data` 中的 `priceTracking` 数据，无任何 UI 与接口消费。

**P2 — 工程质量**

10. **README 严重过期**：仍描述「单前端 + `index.html` 在根目录 + 25 款软件 + `/src` 扁平结构」，实际为三端 monorepo、64 条数据、需要登录、需先起后端。
11. 编译产物入库：38 个 `dist/` 文件、`*.tsbuildinfo`、`web/vite.config.js`/`.d.ts` 均在版本控制内；`backend/dist` 还残留 `dist/backend/src/**` 重复层级（tsconfig `include` 了 `../shared/**/*` 但未设 `rootDir`）。
12. **Web 双份 Vite 配置**：`web/vite.config.ts` 的 `@shared` 指向不存在的 `./shared`，只因 Vite 优先读 `vite.config.js`（正确指向 `../shared`）才没炸；删掉 `.js` 就会构建失败。
13. 缺 ESLint/Prettier、无测试、无 CI；`web/src/pages/Admin.tsx` 单文件 1482 行，可维护性差。
14. 调试脚本与业务代码同目录：`shared/tmp-ark-test.js`、`test-ark-api.js` 会打印 API Key 前后缀，应清理或移入独立 `scripts/`。
15. 依赖分叉：ECharts 5 / 6 并存；`web` 的 `dotenv` 属误加依赖。

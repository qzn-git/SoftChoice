"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDatabase = initDatabase;
const bcrypt_1 = __importDefault(require("bcrypt"));
const database_1 = require("./database");
const env_1 = require("./env");
function initDatabase() {
    return __awaiter(this, void 0, void 0, function* () {
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_login_at TEXT NULL
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS login_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      login_time TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      ip TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      icon TEXT DEFAULT '📁',
      description TEXT NULL,
      parent_id TEXT NULL,
      software_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS software (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      logo TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      platform TEXT NOT NULL,
      primary_category TEXT NOT NULL,
      secondary_category TEXT NOT NULL,
      tags TEXT NOT NULL,
      price TEXT NOT NULL CHECK(price IN ('免费', '订阅', '买断', '免费增值')),
      price_value TEXT NOT NULL,
      has_ads INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL,
      review_count INTEGER NOT NULL DEFAULT 0,
      release_date TEXT NOT NULL,
      last_update_date TEXT NOT NULL,
      developer TEXT NOT NULL,
      version TEXT NOT NULL,
      download_count TEXT NOT NULL,
      download_link TEXT NOT NULL,
      official_site TEXT NOT NULL,
      app_size TEXT NOT NULL,
      system_requirements TEXT NOT NULL,
      screenshots TEXT NOT NULL DEFAULT '[]',
      pros TEXT NOT NULL,
      cons TEXT NOT NULL,
      requires_vpn INTEGER NOT NULL DEFAULT 0,
      open_source INTEGER NOT NULL DEFAULT 0,
      open_source_license TEXT NULL,
      repo_url TEXT NULL,
      usability REAL NOT NULL,
      functionality REAL NOT NULL,
      security REAL NOT NULL,
      value_for_money REAL NOT NULL,
      design_quality REAL NOT NULL,
      alternatives TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NULL,
      updated_at TEXT NULL
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS user_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      identity_tags TEXT NOT NULL DEFAULT '["普通用户"]',
      favorites TEXT NOT NULL DEFAULT '[]',
      compare_list TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS feedbacks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      email TEXT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'replied', 'resolved')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
        yield (0, database_1.execute)(`
    CREATE TABLE IF NOT EXISTS feedback_replies (
      id TEXT PRIMARY KEY,
      feedback_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      admin_username TEXT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (feedback_id) REFERENCES feedbacks(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
        yield initAdminUser();
        yield initCategories();
    });
}
function initAdminUser() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!env_1.ADMIN_USERNAME || !env_1.ADMIN_PASSWORD) {
            console.warn('[初始化] 未配置 ADMIN_USERNAME / ADMIN_PASSWORD，已跳过创建初始管理员账号。请参考 backend/.env.example 配置后重启。');
            return;
        }
        const existing = yield (0, database_1.query)(`SELECT id, password FROM users WHERE username = ?`, [env_1.ADMIN_USERNAME]);
        if (existing.length === 0) {
            const hashedPassword = yield bcrypt_1.default.hash(env_1.ADMIN_PASSWORD, 10);
            yield (0, database_1.execute)(`
      INSERT INTO users (id, username, password, role, created_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `, [`admin-${Date.now()}`, env_1.ADMIN_USERNAME, hashedPassword, 'admin']);
            console.log(`[初始化] 已根据环境变量创建管理员账号：${env_1.ADMIN_USERNAME}`);
            return;
        }
        const matchesConfiguredPassword = yield bcrypt_1.default.compare(env_1.ADMIN_PASSWORD, existing[0].password);
        if (!matchesConfiguredPassword) {
            console.warn(`[初始化] 管理员账号 ${env_1.ADMIN_USERNAME} 已存在，但密码与环境变量不一致；不会自动覆盖，请使用修改密码接口或清理数据库后重启。`);
        }
    });
}
function initCategories() {
    return __awaiter(this, void 0, void 0, function* () {
        const existing = yield (0, database_1.query)(`SELECT id FROM categories WHERE id = ?`, ['cat-1']);
        if (existing.length === 0) {
            const categories = [
                { id: 'cat-1', name: '影音娱乐', icon: '🎬', description: '视频、音频、游戏娱乐类软件', parentId: null },
                { id: 'cat-1-1', name: '视频剪辑', icon: '✂️', description: '视频编辑、特效制作、剪辑', parentId: 'cat-1' },
                { id: 'cat-1-2', name: '视频播放', icon: '🎞️', description: '视频播放器、媒体中心', parentId: 'cat-1' },
                { id: 'cat-1-3', name: '游戏娱乐', icon: '🎮', description: '游戏、娱乐软件', parentId: 'cat-1' },
                { id: 'cat-1-4', name: '音乐音频', icon: '🎵', description: '音乐播放、音频编辑、录音', parentId: 'cat-1' },
                { id: 'cat-2', name: '社交通讯', icon: '💬', description: '社交、通讯类软件', parentId: null },
                { id: 'cat-2-1', name: '即时通讯', icon: '💭', description: '聊天、社交、团队协作', parentId: 'cat-2' },
                { id: 'cat-2-2', name: '社交交友', icon: '👥', description: '社交网络、交友平台', parentId: 'cat-2' },
                { id: 'cat-3', name: '新闻阅读', icon: '📰', description: '新闻、阅读类软件', parentId: null },
                { id: 'cat-3-1', name: '浏览器', icon: '🌐', description: '网页浏览、隐私保护', parentId: 'cat-3' },
                { id: 'cat-3-2', name: '阅读学习', icon: '📚', description: '电子书、阅读器、学习工具', parentId: 'cat-3' },
                { id: 'cat-6', name: '金融理财', icon: '💰', description: '金融、理财类软件', parentId: null },
                { id: 'cat-6-1', name: '财务管理', icon: '📊', description: '记账、理财、财务分析', parentId: 'cat-6' },
                { id: 'cat-7', name: '教育学习', icon: '📝', description: '教育、学习类软件', parentId: null },
                { id: 'cat-7-1', name: '笔记工具', icon: '📒', description: '笔记、知识管理、待办事项', parentId: 'cat-7' },
                { id: 'cat-7-2', name: '文档处理', icon: '📄', description: '文档编辑、表格处理、演示文稿', parentId: 'cat-7' },
                { id: 'cat-8', name: '商务办公', icon: '💼', description: '商务、办公类软件', parentId: null },
                { id: 'cat-8-1', name: '项目管理', icon: '📋', description: '任务管理、项目协作、进度追踪', parentId: 'cat-8' },
                { id: 'cat-8-2', name: '云存储', icon: '☁️', description: '云盘、文件同步、备份', parentId: 'cat-8' },
                { id: 'cat-8-3', name: '代码开发', icon: '💻', description: '代码编辑器、IDE、开发工具', parentId: 'cat-8' },
                { id: 'cat-8-4', name: '修图设计', icon: '🎨', description: '图片编辑、平面设计、UI设计', parentId: 'cat-8' },
                { id: 'cat-9', name: '便捷生活', icon: '🔧', description: '便捷生活类工具软件', parentId: null },
                { id: 'cat-9-1', name: '安全工具', icon: '🔒', description: '杀毒软件、VPN、密码管理', parentId: 'cat-9' },
                { id: 'cat-9-2', name: 'AI工具', icon: '🤖', description: 'AI助手、AI编程、AI写作', parentId: 'cat-9' },
                { id: 'cat-9-3', name: '出行导航', icon: '🗺️', description: '出行、导航类软件', parentId: 'cat-9' },
                { id: 'cat-9-4', name: '购物比价', icon: '🛒', description: '购物、比价类软件', parentId: 'cat-9' },
            ];
            for (const cat of categories) {
                yield (0, database_1.execute)(`
        INSERT INTO categories (id, name, icon, description, parent_id, software_count, created_at)
        VALUES (?, ?, ?, ?, ?, 0, datetime('now'))
      `, [cat.id, cat.name, cat.icon, cat.description, cat.parentId]);
            }
        }
    });
}

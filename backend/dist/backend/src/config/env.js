"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b, _c, _d, _e, _f;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DB_PATH = exports.PORT = exports.ARK_BASE_URL = exports.ARK_MODEL = exports.ARK_API_KEY = exports.ADMIN_PASSWORD = exports.ADMIN_USERNAME = exports.JWT_EXPIRES_IN = exports.JWT_SECRET = void 0;
exports.readRequiredEnv = readRequiredEnv;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function readRequiredEnv(name) {
    var _a;
    const value = (_a = process.env[name]) === null || _a === void 0 ? void 0 : _a.trim();
    if (!value) {
        console.error(`[启动失败] 缺少必需的环境变量 ${name}。请参考 backend/.env.example 配置 backend/.env 后重试。`);
        process.exit(1);
    }
    return value;
}
// JWT 密钥必须由环境变量提供，缺失时直接终止启动，不保留任何硬编码兜底值。
exports.JWT_SECRET = readRequiredEnv('JWT_SECRET');
exports.JWT_EXPIRES_IN = ((_a = process.env.JWT_EXPIRES_IN) === null || _a === void 0 ? void 0 : _a.trim()) || '7d';
// 初始管理员凭据：两者都配置时才会创建账号，留空则不创建，也不使用任何默认口令。
exports.ADMIN_USERNAME = ((_b = process.env.ADMIN_USERNAME) === null || _b === void 0 ? void 0 : _b.trim()) || '';
exports.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
// 火山引擎 ARK：密钥只保存在后端进程的环境变量中，绝不下发到前端。
exports.ARK_API_KEY = ((_c = process.env.ARK_API_KEY) === null || _c === void 0 ? void 0 : _c.trim()) || '';
exports.ARK_MODEL = ((_d = process.env.ARK_MODEL) === null || _d === void 0 ? void 0 : _d.trim()) || '';
exports.ARK_BASE_URL = (((_e = process.env.ARK_BASE_URL) === null || _e === void 0 ? void 0 : _e.trim()) || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/+$/, '');
exports.PORT = Number(process.env.PORT) || 3001;
exports.DB_PATH = ((_f = process.env.DB_PATH) === null || _f === void 0 ? void 0 : _f.trim()) || './data/database.sqlite';

import dotenv from 'dotenv';

dotenv.config();

export function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`[启动失败] 缺少必需的环境变量 ${name}。请参考 backend/.env.example 配置 backend/.env 后重试。`);
    process.exit(1);
  }
  return value;
}

// JWT 密钥必须由环境变量提供，缺失时直接终止启动，不保留任何硬编码兜底值。
export const JWT_SECRET = readRequiredEnv('JWT_SECRET');
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN?.trim() || '7d';

// 初始管理员凭据：两者都配置时才会创建账号，留空则不创建，也不使用任何默认口令。
export const ADMIN_USERNAME = process.env.ADMIN_USERNAME?.trim() || '';
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

// 火山引擎 ARK：密钥只保存在后端进程的环境变量中，绝不下发到前端。
export const ARK_API_KEY = process.env.ARK_API_KEY?.trim() || '';
export const ARK_MODEL = process.env.ARK_MODEL?.trim() || '';
export const ARK_BASE_URL = (process.env.ARK_BASE_URL?.trim() || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/+$/, '');

export const PORT = Number(process.env.PORT) || 3001;
export const DB_PATH = process.env.DB_PATH?.trim() || './data/database.sqlite';

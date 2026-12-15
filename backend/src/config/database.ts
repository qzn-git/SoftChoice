import initSqlJs from 'sql.js';
import path from 'path';
import fs from 'fs';
import { DB_PATH } from './env';

const dbPath = DB_PATH;
const dbDir = path.dirname(dbPath);
// 从 sql.js 包内解析 wasm 路径，避免依赖编译产物的目录层级
const sqlJsDistDir = path.dirname(require.resolve('sql.js'));

let db: any = null;

export async function initDatabaseConnection(): Promise<void> {
  const SQL = await initSqlJs({
    locateFile: (file: string) => path.join(sqlJsDistDir, file)
  });

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  let buffer: Uint8Array | undefined;
  if (fs.existsSync(dbPath)) {
    buffer = fs.readFileSync(dbPath);
  }

  db = new SQL.Database(buffer);
}

export function query(sql: string, params: any[] = []): any[] {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(sql);
  const results: any[] = [];
  
  try {
    stmt.bind(params);
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
  } finally {
    stmt.free();
  }
  
  return results;
}

export function execute(sql: string, params: any[] = []): { lastInsertRowid: number; changes: number } {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  db.run(sql, params);
  const changes = db.getRowsModified();
  
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
  
  return { lastInsertRowid: changes, changes };
}

export default db;
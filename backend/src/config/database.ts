import initSqlJs from 'sql.js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const dbPath = process.env.DB_PATH || './data/database.sqlite';
const dbDir = path.dirname(dbPath);

let db: any = null;

export async function initDatabaseConnection(): Promise<void> {
  const SQL = await initSqlJs({
    locateFile: (file: string) => {
      return path.join(__dirname, '../../dist', file);
    }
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
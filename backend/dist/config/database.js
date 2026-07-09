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
exports.initDatabaseConnection = initDatabaseConnection;
exports.query = query;
exports.execute = execute;
const sql_js_1 = __importDefault(require("sql.js"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
dotenv_1.default.config();
const dbPath = process.env.DB_PATH || './data/database.sqlite';
const dbDir = path_1.default.dirname(dbPath);
let db = null;
function initDatabaseConnection() {
    return __awaiter(this, void 0, void 0, function* () {
        const SQL = yield (0, sql_js_1.default)({
            locateFile: (file) => {
                return path_1.default.join(__dirname, '../../dist', file);
            }
        });
        if (!fs_1.default.existsSync(dbDir)) {
            fs_1.default.mkdirSync(dbDir, { recursive: true });
        }
        let buffer;
        if (fs_1.default.existsSync(dbPath)) {
            buffer = fs_1.default.readFileSync(dbPath);
        }
        db = new SQL.Database(buffer);
    });
}
function query(sql, params = []) {
    if (!db) {
        throw new Error('Database not initialized');
    }
    const stmt = db.prepare(sql);
    const results = [];
    try {
        stmt.bind(params);
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
    }
    finally {
        stmt.free();
    }
    return results;
}
function execute(sql, params = []) {
    if (!db) {
        throw new Error('Database not initialized');
    }
    db.run(sql, params);
    const changes = db.getRowsModified();
    const data = db.export();
    fs_1.default.writeFileSync(dbPath, Buffer.from(data));
    return { lastInsertRowid: changes, changes };
}
exports.default = db;

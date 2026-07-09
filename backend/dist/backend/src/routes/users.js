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
const express_1 = __importDefault(require("express"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.get('/', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const results = yield (0, database_1.query)(`SELECT id, username, role, created_at, last_login_at FROM users ORDER BY created_at DESC`);
    res.json({ success: true, data: results });
}));
router.post('/', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, password, role = 'user' } = req.body;
    if (!username || username.trim().length < 3) {
        return res.json({ success: false, message: '用户名至少需要3个字符' });
    }
    if (!password || password.length < 4) {
        return res.json({ success: false, message: '密码至少需要4个字符' });
    }
    const existing = yield (0, database_1.query)(`SELECT id FROM users WHERE username = ?`, [username.trim()]);
    if (existing.length > 0) {
        return res.json({ success: false, message: '该用户名已存在' });
    }
    const hashedPassword = yield bcrypt_1.default.hash(password, 10);
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    yield (0, database_1.execute)(`
    INSERT INTO users (id, username, password, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `, [`user-${Date.now()}`, username.trim(), hashedPassword, role, now]);
    res.json({ success: true, message: '添加用户成功' });
}));
router.put('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { password } = req.body;
    if (!password || password.length < 4) {
        return res.json({ success: false, message: '密码至少需要4个字符' });
    }
    const existing = yield (0, database_1.query)(`SELECT id FROM users WHERE id = ?`, [id]);
    if (existing.length === 0) {
        return res.json({ success: false, message: '用户不存在' });
    }
    const hashedPassword = yield bcrypt_1.default.hash(password, 10);
    yield (0, database_1.execute)(`UPDATE users SET password = ? WHERE id = ?`, [hashedPassword, id]);
    res.json({ success: true, message: '密码修改成功' });
}));
router.delete('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const existing = yield (0, database_1.query)(`SELECT role FROM users WHERE id = ?`, [id]);
    const user = existing[0];
    if (!user) {
        return res.json({ success: false, message: '用户不存在' });
    }
    if (user.role === 'admin') {
        return res.json({ success: false, message: '不能删除管理员账户' });
    }
    yield (0, database_1.execute)(`DELETE FROM users WHERE id = ?`, [id]);
    res.json({ success: true, message: '删除用户成功' });
}));
router.get('/login-logs', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const results = yield (0, database_1.query)(`SELECT * FROM login_logs ORDER BY login_time DESC LIMIT 100`);
    res.json({ success: true, data: results });
}));
router.get('/login-logs/today', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const today = new Date().toISOString().slice(0, 10);
    const results = yield (0, database_1.query)(`SELECT * FROM login_logs WHERE login_time LIKE ? ORDER BY login_time DESC`, [`${today}%`]);
    res.json({ success: true, data: results });
}));
exports.default = router;

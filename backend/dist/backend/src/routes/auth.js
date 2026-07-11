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
const jwt_1 = require("../utils/jwt");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.post('/login', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.json({ success: false, message: '请输入用户名和密码' });
    }
    const users = yield (0, database_1.query)(`SELECT * FROM users WHERE username = ?`, [username]);
    const user = users[0];
    if (!user) {
        return res.json({ success: false, message: '用户名或密码错误' });
    }
    const isPasswordValid = yield bcrypt_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        return res.json({ success: false, message: '用户名或密码错误' });
    }
    const now = new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).replace(/\//g, '-');
    const formattedNow = now.replace(/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/, '$1-$2-$3 $4:$5:$6');
    yield (0, database_1.execute)(`UPDATE users SET last_login_at = ? WHERE id = ?`, [formattedNow, user.id]);
    yield (0, database_1.execute)(`
    INSERT INTO login_logs (id, user_id, username, login_time, ip)
    VALUES (?, ?, ?, ?, ?)
  `, [`log-${Date.now()}`, user.id, user.username, formattedNow, req.ip]);
    const token = (0, jwt_1.generateToken)(user.id, user.username, user.role);
    res.json({
        success: true,
        message: '登录成功',
        token,
        user: { id: user.id, username: user.username, role: user.role },
    });
}));
router.post('/register', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, password } = req.body;
    if (!username || username.trim().length < 3) {
        return res.json({ success: false, message: '用户名至少需要3个字符' });
    }
    if (!password || password.length < 4) {
        return res.json({ success: false, message: '密码至少需要4个字符' });
    }
    const existing = yield (0, database_1.query)(`SELECT id FROM users WHERE username = ?`, [username.trim()]);
    if (existing.length > 0) {
        return res.json({ success: false, message: '该用户名已被注册' });
    }
    const hashedPassword = yield bcrypt_1.default.hash(password, 10);
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    yield (0, database_1.execute)(`
    INSERT INTO users (id, username, password, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `, [`user-${Date.now()}`, username.trim(), hashedPassword, 'user', now]);
    res.json({ success: true, message: '注册成功，请登录' });
}));
router.post('/change-password', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { oldPassword, newPassword } = req.body;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    if (!userId) {
        return res.json({ success: false, message: '请先登录' });
    }
    const users = yield (0, database_1.query)(`SELECT password FROM users WHERE id = ?`, [userId]);
    const user = users[0];
    if (!user) {
        return res.json({ success: false, message: '用户不存在' });
    }
    const isOldPasswordValid = yield bcrypt_1.default.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
        return res.json({ success: false, message: '原密码错误' });
    }
    if (newPassword.length < 4) {
        return res.json({ success: false, message: '新密码至少需要4个字符' });
    }
    if (newPassword === oldPassword) {
        return res.json({ success: false, message: '新密码不能与原密码相同' });
    }
    const hashedPassword = yield bcrypt_1.default.hash(newPassword, 10);
    yield (0, database_1.execute)(`UPDATE users SET password = ? WHERE id = ?`, [hashedPassword, userId]);
    res.json({ success: true, message: '密码修改成功' });
}));
router.post('/logout', auth_1.authenticate, (req, res) => {
    res.json({ success: true, message: '退出登录成功' });
});
router.get('/current-user', auth_1.authenticate, (req, res) => {
    var _a, _b, _c;
    res.json({
        success: true,
        data: {
            userId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId,
            username: (_b = req.user) === null || _b === void 0 ? void 0 : _b.username,
            role: (_c = req.user) === null || _c === void 0 ? void 0 : _c.role,
        },
    });
});
exports.default = router;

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
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { type, content, email } = req.body;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const username = (_b = req.user) === null || _b === void 0 ? void 0 : _b.username;
    if (!userId || !username) {
        return res.json({ success: false, message: '请先登录' });
    }
    if (!content || !content.trim()) {
        return res.json({ success: false, message: '请输入反馈内容' });
    }
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    yield (0, database_1.execute)(`
    INSERT INTO feedbacks (id, user_id, username, type, content, email, created_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [`feedback-${Date.now()}`, userId, username, type || '其他', content.trim(), email || null, now, 'pending']);
    res.json({ success: true, message: '反馈提交成功' });
}));
router.get('/', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = req.query;
    let sql = `SELECT * FROM feedbacks ORDER BY created_at DESC`;
    const params = [];
    if (status) {
        sql = `SELECT * FROM feedbacks WHERE status = ? ORDER BY created_at DESC`;
        params.push(status);
    }
    const results = yield (0, database_1.query)(sql, params);
    const feedbacks = yield Promise.all(results.map((feedback) => __awaiter(void 0, void 0, void 0, function* () {
        const replies = yield (0, database_1.query)(`SELECT * FROM feedback_replies WHERE feedback_id = ? ORDER BY created_at ASC`, [feedback.id]);
        return Object.assign(Object.assign({}, feedback), { replies: replies });
    })));
    res.json({ success: true, data: feedbacks });
}));
router.get('/user', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const results = yield (0, database_1.query)(`SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC`, [userId]);
    const feedbacks = yield Promise.all(results.map((feedback) => __awaiter(void 0, void 0, void 0, function* () {
        const replies = yield (0, database_1.query)(`SELECT * FROM feedback_replies WHERE feedback_id = ? ORDER BY created_at ASC`, [feedback.id]);
        return Object.assign(Object.assign({}, feedback), { replies: replies });
    })));
    res.json({ success: true, data: feedbacks });
}));
router.post('/:id/reply', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const { id } = req.params;
    const { content } = req.body;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const username = (_b = req.user) === null || _b === void 0 ? void 0 : _b.username;
    const role = (_c = req.user) === null || _c === void 0 ? void 0 : _c.role;
    if (!content || !content.trim()) {
        return res.json({ success: false, message: '请输入回复内容' });
    }
    const existing = yield (0, database_1.query)(`SELECT id FROM feedbacks WHERE id = ?`, [id]);
    if (existing.length === 0) {
        return res.json({ success: false, message: '反馈不存在' });
    }
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    yield (0, database_1.execute)(`
    INSERT INTO feedback_replies (id, feedback_id, user_id, username, admin_username, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [`reply-${Date.now()}`, id, userId, username, role === 'admin' ? username : null, content.trim(), now]);
    yield (0, database_1.execute)(`UPDATE feedbacks SET status = ? WHERE id = ?`, ['replied', id]);
    res.json({ success: true, message: '回复成功' });
}));
router.put('/:id/status', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { status } = req.body;
    if (!['pending', 'replied', 'resolved'].includes(status)) {
        return res.json({ success: false, message: '无效的状态值' });
    }
    const existing = yield (0, database_1.query)(`SELECT id FROM feedbacks WHERE id = ?`, [id]);
    if (existing.length === 0) {
        return res.json({ success: false, message: '反馈不存在' });
    }
    yield (0, database_1.execute)(`UPDATE feedbacks SET status = ? WHERE id = ?`, [status, id]);
    res.json({ success: true, message: '状态更新成功' });
}));
exports.default = router;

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
router.get('/', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    let results = yield (0, database_1.query)(`SELECT * FROM user_profiles WHERE user_id = ?`, [userId]);
    let profile = results[0];
    if (!profile) {
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
        yield (0, database_1.execute)(`
      INSERT INTO user_profiles (id, user_id, identity_tags, favorites, compare_list, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [`profile-${Date.now()}`, userId, JSON.stringify(['普通用户']), JSON.stringify([]), JSON.stringify([]), now, now]);
        results = yield (0, database_1.query)(`SELECT * FROM user_profiles WHERE user_id = ?`, [userId]);
        profile = results[0];
    }
    res.json({
        success: true,
        data: {
            identityTags: JSON.parse(profile.identity_tags || '["普通用户"]'),
            favorites: JSON.parse(profile.favorites || '[]'),
            compareList: JSON.parse(profile.compare_list || '[]'),
        },
    });
}));
router.put('/', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const { identityTags, favorites, compareList } = req.body;
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const existing = yield (0, database_1.query)(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
    if (existing.length > 0) {
        yield (0, database_1.execute)(`
      UPDATE user_profiles SET
        identity_tags = ?,
        favorites = ?,
        compare_list = ?,
        updated_at = ?
      WHERE user_id = ?
    `, [
            JSON.stringify(identityTags || ['普通用户']),
            JSON.stringify(favorites || []),
            JSON.stringify(compareList || []),
            now,
            userId,
        ]);
    }
    else {
        yield (0, database_1.execute)(`
      INSERT INTO user_profiles (id, user_id, identity_tags, favorites, compare_list, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
            `profile-${userId}`,
            userId,
            JSON.stringify(identityTags || ['普通用户']),
            JSON.stringify(favorites || []),
            JSON.stringify(compareList || []),
            now,
            now,
        ]);
    }
    res.json({ success: true, message: '更新成功' });
}));
router.post('/favorite/:softwareId', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const { softwareId } = req.params;
    let results = yield (0, database_1.query)(`SELECT favorites FROM user_profiles WHERE user_id = ?`, [userId]);
    let profile = results[0];
    let favorites = profile ? JSON.parse(profile.favorites || '[]') : [];
    if (favorites.includes(softwareId)) {
        favorites = favorites.filter((id) => id !== softwareId);
    }
    else {
        favorites.push(softwareId);
    }
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const existing = yield (0, database_1.query)(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
    if (existing.length > 0) {
        yield (0, database_1.execute)(`
      UPDATE user_profiles SET favorites = ?, updated_at = ? WHERE user_id = ?
    `, [JSON.stringify(favorites), now, userId]);
    }
    else {
        yield (0, database_1.execute)(`
      INSERT INTO user_profiles (id, user_id, favorites, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [`profile-${userId}`, userId, JSON.stringify(favorites), now, now]);
    }
    res.json({ success: true, message: favorites.includes(softwareId) ? '已添加收藏' : '已取消收藏' });
}));
router.post('/compare/:softwareId', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    const { softwareId } = req.params;
    let results = yield (0, database_1.query)(`SELECT compare_list FROM user_profiles WHERE user_id = ?`, [userId]);
    let profile = results[0];
    let compareList = profile ? JSON.parse(profile.compare_list || '[]') : [];
    if (compareList.includes(softwareId)) {
        compareList = compareList.filter((id) => id !== softwareId);
    }
    else {
        if (compareList.length >= 6) {
            return res.json({ success: false, message: '最多只能比较6个软件' });
        }
        compareList.push(softwareId);
    }
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const existing = yield (0, database_1.query)(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
    if (existing.length > 0) {
        yield (0, database_1.execute)(`
      UPDATE user_profiles SET compare_list = ?, updated_at = ? WHERE user_id = ?
    `, [JSON.stringify(compareList), now, userId]);
    }
    else {
        yield (0, database_1.execute)(`
      INSERT INTO user_profiles (id, user_id, compare_list, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [`profile-${userId}`, userId, JSON.stringify(compareList), now, now]);
    }
    res.json({ success: true, message: compareList.includes(softwareId) ? '已添加到对比' : '已从对比中移除' });
}));
router.delete('/compare', auth_1.authenticate, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
    yield (0, database_1.execute)(`
    UPDATE user_profiles SET compare_list = ? WHERE user_id = ?
  `, [JSON.stringify([]), userId]);
    res.json({ success: true, message: '已清空对比列表' });
}));
exports.default = router;

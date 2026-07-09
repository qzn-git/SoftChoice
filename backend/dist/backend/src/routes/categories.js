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
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const [results] = yield (0, database_1.query)(`SELECT * FROM categories ORDER BY created_at ASC`);
    res.json({ success: true, data: results });
}));
router.post('/', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, parentId } = req.body;
    if (!name || !name.trim()) {
        return res.json({ success: false, message: '分类名称不能为空' });
    }
    const [existing] = yield (0, database_1.query)(`SELECT id FROM categories WHERE name = ?`, [name.trim()]);
    if (existing.length > 0) {
        return res.json({ success: false, message: '该分类名称已存在' });
    }
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    yield (0, database_1.execute)(`
    INSERT INTO categories (id, name, icon, description, parent_id, software_count, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `, [`cat-${Date.now()}`, name.trim(), '📁', (description === null || description === void 0 ? void 0 : description.trim()) || null, parentId || null, now]);
    res.json({ success: true, message: '添加分类成功' });
}));
router.put('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { name, description } = req.body;
    if (!name || !name.trim()) {
        return res.json({ success: false, message: '分类名称不能为空' });
    }
    const [existing] = yield (0, database_1.query)(`SELECT id FROM categories WHERE name = ? AND id != ?`, [name.trim(), id]);
    if (existing.length > 0) {
        return res.json({ success: false, message: '该分类名称已存在' });
    }
    yield (0, database_1.execute)(`
    UPDATE categories SET name = ?, description = ? WHERE id = ?
  `, [name.trim(), (description === null || description === void 0 ? void 0 : description.trim()) || null, id]);
    res.json({ success: true, message: '更新分类成功' });
}));
router.delete('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const [category] = yield (0, database_1.query)(`SELECT name FROM categories WHERE id = ?`, [id]);
    if (category.length === 0) {
        return res.json({ success: false, message: '分类不存在' });
    }
    const categoryName = category[0].name;
    const [subCategories] = yield (0, database_1.query)(`SELECT name FROM categories WHERE parent_id = ?`, [id]);
    const subCategoryNames = subCategories.map((c) => c.name);
    const allCategoryNames = [categoryName, ...subCategoryNames];
    const placeholders = allCategoryNames.map(() => '?').join(',');
    const [softwareCount] = yield (0, database_1.query)(`
    SELECT COUNT(*) as count FROM software WHERE category IN (${placeholders})
  `, allCategoryNames);
    if (softwareCount[0].count > 0) {
        return res.json({ success: false, message: '该分类下存在软件，无法删除' });
    }
    yield (0, database_1.execute)(`DELETE FROM categories WHERE id = ? OR parent_id = ?`, [id, id]);
    res.json({ success: true, message: '删除分类成功' });
}));
exports.default = router;

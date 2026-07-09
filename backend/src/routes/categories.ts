import express from 'express';
import { execute, query } from '../config/database';
import { requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  const [results] = await query(`SELECT * FROM categories ORDER BY created_at ASC`);

  const categoriesMap = new Map();
  (results as any[]).forEach((cat) => {
    categoriesMap.set(cat.id, cat);
  });

  const categoriesWithCount = await Promise.all(
    (results as any[]).map(async (category) => {
      let count = 0;
      
      if (category.parent_id === null) {
        const countResult = await query(
          `SELECT COUNT(*) as count FROM software WHERE primary_category = ?`,
          [category.name]
        );
        count = countResult[0]?.count || 0;
      } else {
        const parentCategory = categoriesMap.get(category.parent_id);
        if (parentCategory) {
          const countResult = await query(
            `SELECT COUNT(*) as count FROM software WHERE primary_category = ? AND secondary_category = ?`,
            [parentCategory.name, category.name]
          );
          count = countResult[0]?.count || 0;
        }
      }
      
      return {
        ...category,
        software_count: count,
        softwareCount: count,
        parentId: category.parent_id,
      };
    })
  );

  res.json({ success: true, data: categoriesWithCount });
});

router.post('/', requireAdmin, async (req: AuthRequest, res) => {
  const { name, description, parentId } = req.body;

  if (!name || !name.trim()) {
    return res.json({ success: false, message: '分类名称不能为空' });
  }

  const [existing] = await query(`SELECT id FROM categories WHERE name = ?`, [name.trim()]);
  if ((existing as any[]).length > 0) {
    return res.json({ success: false, message: '该分类名称已存在' });
  }

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  await execute(`
    INSERT INTO categories (id, name, icon, description, parent_id, software_count, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `, [`cat-${Date.now()}`, name.trim(), '📁', description?.trim() || null, parentId || null, now]);

  res.json({ success: true, message: '添加分类成功' });
});

router.put('/:id', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    return res.json({ success: false, message: '分类名称不能为空' });
  }

  const existing = await query(`SELECT id FROM categories WHERE name = ? AND id != ?`, [name.trim(), id]);
  if (existing.length > 0) {
    return res.json({ success: false, message: '该分类名称已存在' });
  }

  await execute(`
    UPDATE categories SET name = ?, description = ? WHERE id = ?
  `, [name.trim(), description?.trim() || null, id]);

  res.json({ success: true, message: '更新分类成功' });
});

router.delete('/:id', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;

  const [category] = await query(`SELECT name, parent_id FROM categories WHERE id = ?`, [id]);
  if ((category as any[]).length === 0) {
    return res.json({ success: false, message: '分类不存在' });
  }

  const categoryData = (category as any[])[0];
  const categoryName = categoryData.name;
  const parentId = categoryData.parent_id;

  let softwareCount = 0;
  
  if (parentId === null) {
    const [countResult] = await query(
      `SELECT COUNT(*) as count FROM software WHERE primary_category = ?`,
      [categoryName]
    );
    softwareCount = (countResult as any[])[0]?.count || 0;
  } else {
    const [parentCategory] = await query(`SELECT name FROM categories WHERE id = ?`, [parentId]);
    if ((parentCategory as any[]).length > 0) {
      const parentName = (parentCategory as any[])[0].name;
      const [countResult] = await query(
        `SELECT COUNT(*) as count FROM software WHERE primary_category = ? AND secondary_category = ?`,
        [parentName, categoryName]
      );
      softwareCount = (countResult as any[])[0]?.count || 0;
    }
  }

  if (softwareCount > 0) {
    return res.json({ success: false, message: '该分类下存在软件，无法删除' });
  }

  await execute(`DELETE FROM categories WHERE id = ? OR parent_id = ?`, [id, id]);

  res.json({ success: true, message: '删除分类成功' });
});

export default router;
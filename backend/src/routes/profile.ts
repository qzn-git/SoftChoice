import express from 'express';
import { execute, query } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;

  let results = await query(`SELECT * FROM user_profiles WHERE user_id = ?`, [userId]);
  let profile = results[0];

  if (!profile) {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await execute(`
      INSERT INTO user_profiles (id, user_id, identity_tags, favorites, compare_list, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [`profile-${Date.now()}`, userId, JSON.stringify(['普通用户']), JSON.stringify([]), JSON.stringify([]), now, now]);

    results = await query(`SELECT * FROM user_profiles WHERE user_id = ?`, [userId]);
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
});

router.put('/', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;
  const { identityTags, favorites, compareList } = req.body;

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  
  const existing = await query(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
  
  if (existing.length > 0) {
    await execute(`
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
  } else {
    await execute(`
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
});

router.post('/favorite/:softwareId', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;
  const { softwareId } = req.params;

  let results = await query(`SELECT favorites FROM user_profiles WHERE user_id = ?`, [userId]);
  let profile = results[0];

  let favorites = profile ? JSON.parse(profile.favorites || '[]') : [];

  if (favorites.includes(softwareId)) {
    favorites = favorites.filter((id: string) => id !== softwareId);
  } else {
    favorites.push(softwareId);
  }

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const existing = await query(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
  
  if (existing.length > 0) {
    await execute(`
      UPDATE user_profiles SET favorites = ?, updated_at = ? WHERE user_id = ?
    `, [JSON.stringify(favorites), now, userId]);
  } else {
    await execute(`
      INSERT INTO user_profiles (id, user_id, favorites, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [`profile-${userId}`, userId, JSON.stringify(favorites), now, now]);
  }

  res.json({ success: true, message: favorites.includes(softwareId) ? '已添加收藏' : '已取消收藏' });
});

router.post('/compare/:softwareId', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;
  const { softwareId } = req.params;

  let results = await query(`SELECT compare_list FROM user_profiles WHERE user_id = ?`, [userId]);
  let profile = results[0];

  let compareList = profile ? JSON.parse(profile.compare_list || '[]') : [];

  if (compareList.includes(softwareId)) {
    compareList = compareList.filter((id: string) => id !== softwareId);
  } else {
    if (compareList.length >= 6) {
      return res.json({ success: false, message: '最多只能比较6个软件' });
    }
    compareList.push(softwareId);
  }

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const existing = await query(`SELECT id FROM user_profiles WHERE user_id = ?`, [userId]);
  
  if (existing.length > 0) {
    await execute(`
      UPDATE user_profiles SET compare_list = ?, updated_at = ? WHERE user_id = ?
    `, [JSON.stringify(compareList), now, userId]);
  } else {
    await execute(`
      INSERT INTO user_profiles (id, user_id, compare_list, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `, [`profile-${userId}`, userId, JSON.stringify(compareList), now, now]);
  }

  res.json({ success: true, message: compareList.includes(softwareId) ? '已添加到对比' : '已从对比中移除' });
});

router.delete('/compare', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;

  await execute(`
    UPDATE user_profiles SET compare_list = ? WHERE user_id = ?
  `, [JSON.stringify([]), userId]);

  res.json({ success: true, message: '已清空对比列表' });
});

export default router;
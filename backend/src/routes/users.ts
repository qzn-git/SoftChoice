import express from 'express';
import bcrypt from 'bcrypt';
import { execute, query } from '../config/database';
import { requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', requireAdmin, async (req: AuthRequest, res) => {
  const results = await query(`SELECT id, username, role, created_at, last_login_at FROM users ORDER BY created_at DESC`);

  const users = results.map((user: any) => ({
    id: user.id,
    username: user.username,
    role: user.role,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
  }));

  res.json({ success: true, data: users });
});

router.post('/', requireAdmin, async (req: AuthRequest, res) => {
  const { username, password, role = 'user' } = req.body;

  if (!username || username.trim().length < 3) {
    return res.json({ success: false, message: '用户名至少需要3个字符' });
  }
  if (!password || password.length < 4) {
    return res.json({ success: false, message: '密码至少需要4个字符' });
  }

  const existing = await query(`SELECT id FROM users WHERE username = ?`, [username.trim()]);
  if (existing.length > 0) {
    return res.json({ success: false, message: '该用户名已存在' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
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

  await execute(`
    INSERT INTO users (id, username, password, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `, [`user-${Date.now()}`, username.trim(), hashedPassword, role, formattedNow]);

  res.json({ success: true, message: '添加用户成功' });
});

router.put('/:id', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password || password.length < 4) {
    return res.json({ success: false, message: '密码至少需要4个字符' });
  }

  const existing = await query(`SELECT id FROM users WHERE id = ?`, [id]);
  if (existing.length === 0) {
    return res.json({ success: false, message: '用户不存在' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await execute(`UPDATE users SET password = ? WHERE id = ?`, [hashedPassword, id]);

  res.json({ success: true, message: '密码修改成功' });
});

router.get('/login-logs', requireAdmin, async (req: AuthRequest, res) => {
  const results = await query(`SELECT * FROM login_logs ORDER BY login_time DESC LIMIT 100`);

  const logs = results.map((log: any) => ({
    id: log.id,
    userId: log.user_id,
    username: log.username,
    loginTime: log.login_time,
    ip: log.ip,
  }));

  res.json({ success: true, data: logs });
});

router.get('/login-logs/today', requireAdmin, async (req: AuthRequest, res) => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const results = await query(`SELECT * FROM login_logs WHERE login_time LIKE ? ORDER BY login_time DESC`, [`${today}%`]);

  const logs = results.map((log: any) => ({
    id: log.id,
    userId: log.user_id,
    username: log.username,
    loginTime: log.login_time,
    ip: log.ip,
  }));

  res.json({ success: true, data: logs });
});

router.delete('/login-logs', requireAdmin, async (req: AuthRequest, res) => {
  await execute(`DELETE FROM login_logs`);
  res.json({ success: true, message: '所有登录日志已清除' });
});

router.delete('/login-logs/:id', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  await execute(`DELETE FROM login_logs WHERE id = ?`, [id]);
  res.json({ success: true, message: '登录日志已清除' });
});

router.delete('/:id', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;

  const existing = await query(`SELECT role FROM users WHERE id = ?`, [id]);
  const user = existing[0];

  if (!user) {
    return res.json({ success: false, message: '用户不存在' });
  }

  if (user.role === 'admin') {
    return res.json({ success: false, message: '不能删除管理员账户' });
  }

  await execute(`DELETE FROM users WHERE id = ?`, [id]);

  res.json({ success: true, message: '删除用户成功' });
});

export default router;
import express from 'express';
import bcrypt from 'bcrypt';
import { execute, query } from '../config/database';
import { generateToken } from '../utils/jwt';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.json({ success: false, message: '请输入用户名和密码' });
  }

  const users = await query(`SELECT * FROM users WHERE username = ?`, [username]);
  const user = users[0];

  if (!user) {
    return res.json({ success: false, message: '用户名或密码错误' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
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
  
  await execute(`UPDATE users SET last_login_at = ? WHERE id = ?`, [formattedNow, user.id]);

  await execute(`
    INSERT INTO login_logs (id, user_id, username, login_time, ip)
    VALUES (?, ?, ?, ?, ?)
  `, [`log-${Date.now()}`, user.id, user.username, formattedNow, req.ip]);

  const token = generateToken(user.id, user.username, user.role);

  res.json({
    success: true,
    message: '登录成功',
    token,
    user: { id: user.id, username: user.username, role: user.role },
  });
});

router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || username.trim().length < 3) {
    return res.json({ success: false, message: '用户名至少需要3个字符' });
  }
  if (!password || password.length < 4) {
    return res.json({ success: false, message: '密码至少需要4个字符' });
  }

  const existing = await query(`SELECT id FROM users WHERE username = ?`, [username.trim()]);
  if (existing.length > 0) {
    return res.json({ success: false, message: '该用户名已被注册' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  await execute(`
    INSERT INTO users (id, username, password, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `, [`user-${Date.now()}`, username.trim(), hashedPassword, 'user', now]);

  res.json({ success: true, message: '注册成功，请登录' });
});

router.post('/change-password', authenticate, async (req: AuthRequest, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user?.userId;

  if (!userId) {
    return res.json({ success: false, message: '请先登录' });
  }

  const users = await query(`SELECT password FROM users WHERE id = ?`, [userId]);
  const user = users[0];

  if (!user) {
    return res.json({ success: false, message: '用户不存在' });
  }

  const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
  if (!isOldPasswordValid) {
    return res.json({ success: false, message: '原密码错误' });
  }

  if (newPassword.length < 4) {
    return res.json({ success: false, message: '新密码至少需要4个字符' });
  }

  if (newPassword === oldPassword) {
    return res.json({ success: false, message: '新密码不能与原密码相同' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await execute(`UPDATE users SET password = ? WHERE id = ?`, [hashedPassword, userId]);

  res.json({ success: true, message: '密码修改成功' });
});

router.post('/logout', authenticate, (req: AuthRequest, res) => {
  res.json({ success: true, message: '退出登录成功' });
});

router.get('/current-user', authenticate, (req: AuthRequest, res) => {
  res.json({
    success: true,
    data: {
      userId: req.user?.userId,
      username: req.user?.username,
      role: req.user?.role,
    },
  });
});

export default router;
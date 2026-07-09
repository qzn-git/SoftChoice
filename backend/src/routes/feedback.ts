import express from 'express';
import { execute, query } from '../config/database';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, async (req: AuthRequest, res) => {
  const { type, content, email } = req.body;
  const userId = req.user?.userId;
  const username = req.user?.username;

  if (!userId || !username) {
    return res.json({ success: false, message: '请先登录' });
  }

  if (!content || !content.trim()) {
    return res.json({ success: false, message: '请输入反馈内容' });
  }

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  await execute(`
    INSERT INTO feedbacks (id, user_id, username, type, content, email, created_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [`feedback-${Date.now()}`, userId, username, type || '其他', content.trim(), email || null, now, 'pending']);

  res.json({ success: true, message: '反馈提交成功' });
});

router.get('/', requireAdmin, async (req: AuthRequest, res) => {
  const { status } = req.query;

  let sql = `SELECT * FROM feedbacks ORDER BY created_at DESC`;
  const params: any[] = [];

  if (status) {
    sql = `SELECT * FROM feedbacks WHERE status = ? ORDER BY created_at DESC`;
    params.push(status);
  }

  const results = await query(sql, params);

  const feedbacks = await Promise.all(
    results.map(async (feedback: any) => {
      const replies = await query(`SELECT * FROM feedback_replies WHERE feedback_id = ? ORDER BY created_at ASC`, [feedback.id]);
      return {
        ...feedback,
        replies: replies,
      };
    })
  );

  res.json({ success: true, data: feedbacks });
});

router.get('/user', authenticate, async (req: AuthRequest, res) => {
  const userId = req.user?.userId;

  const results = await query(`SELECT * FROM feedbacks WHERE user_id = ? ORDER BY created_at DESC`, [userId]);

  const feedbacks = await Promise.all(
    results.map(async (feedback: any) => {
      const replies = await query(`SELECT * FROM feedback_replies WHERE feedback_id = ? ORDER BY created_at ASC`, [feedback.id]);
      return {
        ...feedback,
        replies: replies,
      };
    })
  );

  res.json({ success: true, data: feedbacks });
});

router.post('/:id/reply', authenticate, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const userId = req.user?.userId;
  const username = req.user?.username;
  const role = req.user?.role;

  if (!content || !content.trim()) {
    return res.json({ success: false, message: '请输入回复内容' });
  }

  const existing = await query(`SELECT id FROM feedbacks WHERE id = ?`, [id]);
  if (existing.length === 0) {
    return res.json({ success: false, message: '反馈不存在' });
  }

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  await execute(`
    INSERT INTO feedback_replies (id, feedback_id, user_id, username, admin_username, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [`reply-${Date.now()}`, id, userId, username, role === 'admin' ? username : null, content.trim(), now]);

  await execute(`UPDATE feedbacks SET status = ? WHERE id = ?`, ['replied', id]);

  res.json({ success: true, message: '回复成功' });
});

router.put('/:id/status', requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'replied', 'resolved'].includes(status)) {
    return res.json({ success: false, message: '无效的状态值' });
  }

  const existing = await query(`SELECT id FROM feedbacks WHERE id = ?`, [id]);
  if (existing.length === 0) {
    return res.json({ success: false, message: '反馈不存在' });
  }

  await execute(`UPDATE feedbacks SET status = ? WHERE id = ?`, [status, id]);

  res.json({ success: true, message: '状态更新成功' });
});

export default router;
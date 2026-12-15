import express from 'express';
import { ARK_API_KEY, ARK_BASE_URL, ARK_MODEL } from '../config/env';

const router = express.Router();

const MAX_MESSAGE_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 20000;
const SYSTEM_PROMPT = '你是 SoftChoice 的软件推荐助手，请用简体中文简洁地回答用户关于软件推荐的问题。';

// ARK 密钥只在这里读取，浏览器始终只与本接口通信。
router.post('/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!message) {
    return res.status(400).json({ success: false, message: '请输入内容' });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ success: false, message: `内容不能超过 ${MAX_MESSAGE_LENGTH} 个字符` });
  }

  if (!ARK_API_KEY || !ARK_MODEL) {
    return res.status(503).json({
      success: false,
      message: '服务端未配置 AI 服务，请管理员在 backend/.env 中设置 ARK_API_KEY 与 ARK_MODEL',
    });
  }

  try {
    const upstream = await fetch(`${ARK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ARK_API_KEY}`,
      },
      body: JSON.stringify({
        model: ARK_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: message },
        ],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!upstream.ok) {
      console.error(`[AI] 上游服务返回状态 ${upstream.status}`);
      return res.status(502).json({ success: false, message: 'AI 服务暂时不可用，请稍后再试' });
    }

    const data: any = await upstream.json();
    const content = data?.choices?.[0]?.message?.content;

    if (typeof content !== 'string' || !content.trim()) {
      console.error('[AI] 上游服务返回内容为空');
      return res.status(502).json({ success: false, message: 'AI 服务返回内容为空，请稍后再试' });
    }

    res.json({ success: true, message: 'ok', data: { content: content.trim() } });
  } catch (error) {
    console.error('[AI] 调用失败:', error instanceof Error ? error.message : error);
    res.status(502).json({ success: false, message: 'AI 服务暂时不可用，请稍后再试' });
  }
});

export default router;

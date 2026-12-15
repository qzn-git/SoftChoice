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
const env_1 = require("../config/env");
const router = express_1.default.Router();
const MAX_MESSAGE_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 20000;
const SYSTEM_PROMPT = '你是 SoftChoice 的软件推荐助手，请用简体中文简洁地回答用户关于软件推荐的问题。';
// ARK 密钥只在这里读取，浏览器始终只与本接口通信。
router.post('/chat', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const message = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.message) === 'string' ? req.body.message.trim() : '';
    if (!message) {
        return res.status(400).json({ success: false, message: '请输入内容' });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({ success: false, message: `内容不能超过 ${MAX_MESSAGE_LENGTH} 个字符` });
    }
    if (!env_1.ARK_API_KEY || !env_1.ARK_MODEL) {
        return res.status(503).json({
            success: false,
            message: '服务端未配置 AI 服务，请管理员在 backend/.env 中设置 ARK_API_KEY 与 ARK_MODEL',
        });
    }
    try {
        const upstream = yield fetch(`${env_1.ARK_BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${env_1.ARK_API_KEY}`,
            },
            body: JSON.stringify({
                model: env_1.ARK_MODEL,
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
        const data = yield upstream.json();
        const content = (_d = (_c = (_b = data === null || data === void 0 ? void 0 : data.choices) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.message) === null || _d === void 0 ? void 0 : _d.content;
        if (typeof content !== 'string' || !content.trim()) {
            console.error('[AI] 上游服务返回内容为空');
            return res.status(502).json({ success: false, message: 'AI 服务返回内容为空，请稍后再试' });
        }
        res.json({ success: true, message: 'ok', data: { content: content.trim() } });
    }
    catch (error) {
        console.error('[AI] 调用失败:', error instanceof Error ? error.message : error);
        res.status(502).json({ success: false, message: 'AI 服务暂时不可用，请稍后再试' });
    }
}));
exports.default = router;

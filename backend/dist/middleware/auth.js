"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.requireAdmin = requireAdmin;
const jwt_1 = require("../utils/jwt");
function authenticate(req, res, next) {
    var _a;
    const token = (_a = req.headers.authorization) === null || _a === void 0 ? void 0 : _a.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ success: false, message: '未提供认证令牌' });
    }
    const decoded = (0, jwt_1.verifyToken)(token);
    if (!decoded) {
        return res.status(401).json({ success: false, message: '无效的认证令牌' });
    }
    req.user = {
        userId: decoded.userId,
        username: decoded.username,
        role: decoded.role,
    };
    next();
}
function requireAdmin(req, res, next) {
    authenticate(req, res, () => {
        var _a;
        if (((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin') {
            return res.status(403).json({ success: false, message: '需要管理员权限' });
        }
        next();
    });
}

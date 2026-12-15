"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRICE_COLORS = exports.PRICE_TYPES = void 0;
exports.PRICE_TYPES = [
    { value: '', label: '全部价格' },
    { value: '免费', label: '免费' },
    { value: '订阅', label: '订阅' },
    { value: '买断', label: '买断' },
    { value: '免费增值', label: '免费增值' },
];
exports.PRICE_COLORS = {
    免费: { bg: 'bg-green-50', text: 'text-green-600' },
    买断: { bg: 'bg-blue-50', text: 'text-blue-600' },
    订阅: { bg: 'bg-purple-50', text: 'text-purple-600' },
    免费增值: { bg: 'bg-amber-50', text: 'text-amber-600' },
};

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatDate = formatDate;
exports.formatRelativeTime = formatRelativeTime;
exports.getYear = getYear;
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}
function formatRelativeTime(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0)
        return '今天';
    if (days === 1)
        return '昨天';
    if (days < 7)
        return `${days}天前`;
    if (days < 30)
        return `${Math.floor(days / 7)}周前`;
    if (days < 365)
        return `${Math.floor(days / 30)}个月前`;
    return `${Math.floor(days / 365)}年前`;
}
function getYear(dateStr) {
    return new Date(dateStr).getFullYear().toString();
}

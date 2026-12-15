"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInitial = getInitial;
exports.truncate = truncate;
exports.capitalize = capitalize;
exports.formatNumber = formatNumber;
function getInitial(name) {
    return name.charAt(0);
}
function truncate(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.slice(0, maxLength) + '...';
}
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
function formatNumber(num) {
    const n = typeof num === 'string' ? parseInt(num, 10) : num;
    if (n >= 10000000) {
        return (n / 10000000).toFixed(1) + '千万';
    }
    if (n >= 10000) {
        return (n / 10000).toFixed(1) + '万';
    }
    return n.toLocaleString();
}

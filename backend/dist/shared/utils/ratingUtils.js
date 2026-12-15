"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderStars = renderStars;
exports.getRatingColor = getRatingColor;
exports.calculateAverageRating = calculateAverageRating;
function renderStars(rating) {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    for (let i = 0; i < 5; i++) {
        if (i < fullStars)
            stars.push('★');
        else if (i === fullStars && hasHalf)
            stars.push('⭑');
        else
            stars.push('☆');
    }
    return stars.join('');
}
function getRatingColor(rating) {
    if (rating >= 4.5)
        return 'text-green-500';
    if (rating >= 4.0)
        return 'text-blue-500';
    if (rating >= 3.0)
        return 'text-yellow-500';
    return 'text-red-500';
}
function calculateAverageRating(ratings) {
    if (ratings.length === 0)
        return 0;
    const sum = ratings.reduce((acc, r) => acc + r, 0);
    return Math.round((sum / ratings.length) * 10) / 10;
}

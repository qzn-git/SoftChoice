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
const database_1 = require("../config/database");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { search, platform, category, price, sort = 'rating', page = 1, limit = 20, } = req.query;
    let sql = `
    SELECT * FROM software
    WHERE 1=1
  `;
    const params = [];
    if (search) {
        sql += ` AND (name LIKE ? OR short_description LIKE ? OR description LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (platform) {
        sql += ` AND platform LIKE ?`;
        params.push(`%${platform}%`);
    }
    if (category) {
        sql += ` AND category = ?`;
        params.push(category);
    }
    if (price) {
        sql += ` AND price = ?`;
        params.push(price);
    }
    const sortMap = {
        rating: 'rating DESC',
        downloads: 'download_count DESC',
        reviews: 'review_count DESC',
        latest: 'last_update_date DESC',
    };
    const sortBy = sortMap[sort] || sortMap.rating;
    sql += ` ORDER BY ${sortBy}`;
    const offset = (Number(page) - 1) * Number(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(Number(limit), offset);
    const results = yield (0, database_1.query)(sql, params);
    const countSql = sql.replace(/ORDER BY.*/, '').replace(/LIMIT.*$/, '');
    const countResult = yield (0, database_1.query)(`SELECT COUNT(*) as total FROM (${countSql}) as t`, params.slice(0, -2));
    const total = ((_a = countResult[0]) === null || _a === void 0 ? void 0 : _a.total) || 0;
    const softwareList = results.map((item) => (Object.assign(Object.assign({}, item), { platform: JSON.parse(item.platform || '[]'), tags: JSON.parse(item.tags || '[]'), systemRequirements: JSON.parse(item.system_requirements || '[]'), screenshots: JSON.parse(item.screenshots || '[]'), pros: JSON.parse(item.pros || '[]'), cons: JSON.parse(item.cons || '[]'), alternatives: JSON.parse(item.alternatives || '[]'), capabilities: {
            usability: item.usability,
            functionality: item.functionality,
            security: item.security,
            valueForMoney: item.value_for_money,
            designQuality: item.design_quality,
        } })));
    res.json({
        success: true,
        data: {
            list: softwareList,
            total,
            page: Number(page),
            limit: Number(limit),
        },
    });
}));
router.get('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const results = yield (0, database_1.query)(`SELECT * FROM software WHERE id = ?`, [id]);
    const software = results[0];
    if (!software) {
        return res.json({ success: false, message: '软件不存在' });
    }
    const softwareData = Object.assign(Object.assign({}, software), { platform: JSON.parse(software.platform || '[]'), tags: JSON.parse(software.tags || '[]'), systemRequirements: JSON.parse(software.system_requirements || '[]'), screenshots: JSON.parse(software.screenshots || '[]'), pros: JSON.parse(software.pros || '[]'), cons: JSON.parse(software.cons || '[]'), alternatives: JSON.parse(software.alternatives || '[]'), capabilities: {
            usability: software.usability,
            functionality: software.functionality,
            security: software.security,
            valueForMoney: software.value_for_money,
            designQuality: software.design_quality,
        } });
    if (softwareData.alternatives.length > 0) {
        const altIds = softwareData.alternatives.map((alt) => `'${alt}'`).join(',');
        const altResults = yield (0, database_1.query)(`SELECT id, name, logo, rating FROM software WHERE id IN (${altIds})`);
        softwareData.alternatives = altResults.map((alt) => ({
            id: alt.id,
            name: alt.name,
            logo: alt.logo,
            rating: alt.rating,
        }));
    }
    res.json({ success: true, data: softwareData });
}));
router.post('/', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, logo, shortDescription, description, platform, category, tags, price, priceValue, hasAds, rating, reviewCount, releaseDate, lastUpdateDate, developer, version, downloadCount, downloadLink, officialSite, appSize, systemRequirements, screenshots, pros, cons, requiresVPN, openSource, openSourceLicense, repoUrl, capabilities, alternatives, } = req.body;
    if (!name || !logo || !shortDescription || !description) {
        return res.json({ success: false, message: '请填写必填字段' });
    }
    yield (0, database_1.execute)(`
    INSERT INTO software (
      id, name, logo, short_description, description, platform, category, tags,
      price, price_value, has_ads, rating, review_count, release_date,
      last_update_date, developer, version, download_count, download_link,
      official_site, app_size, system_requirements, screenshots, pros, cons,
      requires_vpn, open_source, open_source_license, repo_url,
      usability, functionality, security, value_for_money, design_quality, alternatives,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
        `software-${Date.now()}`,
        name,
        logo,
        shortDescription,
        description,
        JSON.stringify(platform || []),
        category,
        JSON.stringify(tags || []),
        price || '免费',
        priceValue || '',
        hasAds ? 1 : 0,
        rating || 0,
        reviewCount || 0,
        releaseDate || '2024-01-01',
        lastUpdateDate || new Date().toISOString().split('T')[0],
        developer || '',
        version || '1.0.0',
        downloadCount || '0',
        downloadLink || '',
        officialSite || '',
        appSize || '',
        JSON.stringify(systemRequirements || []),
        JSON.stringify(screenshots || []),
        JSON.stringify(pros || []),
        JSON.stringify(cons || []),
        requiresVPN ? 1 : 0,
        openSource ? 1 : 0,
        openSourceLicense || null,
        repoUrl || null,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.usability) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.functionality) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.security) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.valueForMoney) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.designQuality) || 0,
        JSON.stringify(alternatives || []),
        new Date().toISOString().slice(0, 19).replace('T', ' '),
        new Date().toISOString().slice(0, 19).replace('T', ' '),
    ]);
    res.json({ success: true, message: '添加软件成功' });
}));
router.put('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { name, logo, shortDescription, description, platform, category, tags, price, priceValue, hasAds, rating, reviewCount, releaseDate, lastUpdateDate, developer, version, downloadCount, downloadLink, officialSite, appSize, systemRequirements, screenshots, pros, cons, requiresVPN, openSource, openSourceLicense, repoUrl, capabilities, alternatives, } = req.body;
    const existing = yield (0, database_1.query)(`SELECT id FROM software WHERE id = ?`, [id]);
    if (existing.length === 0) {
        return res.json({ success: false, message: '软件不存在' });
    }
    yield (0, database_1.execute)(`
    UPDATE software SET
      name = ?, logo = ?, short_description = ?, description = ?,
      platform = ?, category = ?, tags = ?, price = ?, price_value = ?,
      has_ads = ?, rating = ?, review_count = ?, release_date = ?,
      last_update_date = ?, developer = ?, version = ?, download_count = ?,
      download_link = ?, official_site = ?, app_size = ?,
      system_requirements = ?, screenshots = ?, pros = ?, cons = ?,
      requires_vpn = ?, open_source = ?, open_source_license = ?, repo_url = ?,
      usability = ?, functionality = ?, security = ?, value_for_money = ?,
      design_quality = ?, alternatives = ?, updated_at = ?
    WHERE id = ?
  `, [
        name,
        logo,
        shortDescription,
        description,
        JSON.stringify(platform || []),
        category,
        JSON.stringify(tags || []),
        price || '免费',
        priceValue || '',
        hasAds ? 1 : 0,
        rating || 0,
        reviewCount || 0,
        releaseDate || '2024-01-01',
        lastUpdateDate || new Date().toISOString().split('T')[0],
        developer || '',
        version || '1.0.0',
        downloadCount || '0',
        downloadLink || '',
        officialSite || '',
        appSize || '',
        JSON.stringify(systemRequirements || []),
        JSON.stringify(screenshots || []),
        JSON.stringify(pros || []),
        JSON.stringify(cons || []),
        requiresVPN ? 1 : 0,
        openSource ? 1 : 0,
        openSourceLicense || null,
        repoUrl || null,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.usability) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.functionality) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.security) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.valueForMoney) || 0,
        (capabilities === null || capabilities === void 0 ? void 0 : capabilities.designQuality) || 0,
        JSON.stringify(alternatives || []),
        new Date().toISOString().slice(0, 19).replace('T', ' '),
        id,
    ]);
    res.json({ success: true, message: '更新软件成功' });
}));
router.delete('/:id', auth_1.requireAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const existing = yield (0, database_1.query)(`SELECT id FROM software WHERE id = ?`, [id]);
    if (existing.length === 0) {
        return res.json({ success: false, message: '软件不存在' });
    }
    yield (0, database_1.execute)(`DELETE FROM software WHERE id = ?`, [id]);
    res.json({ success: true, message: '删除软件成功' });
}));
router.get('/category/list', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const results = yield (0, database_1.query)(`SELECT * FROM categories ORDER BY created_at ASC`);
    const categories = results.map((item) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        description: item.description,
        parentId: item.parent_id,
        softwareCount: item.software_count,
        createdAt: item.created_at,
    }));
    res.json({ success: true, data: categories });
}));
router.get('/stats/categories', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const results = yield (0, database_1.query)(`
    SELECT category, COUNT(*) as count 
    FROM software 
    GROUP BY category 
    ORDER BY count DESC
  `);
    res.json({ success: true, data: results });
}));
exports.default = router;

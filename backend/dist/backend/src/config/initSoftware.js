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
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSoftwareData = initSoftwareData;
const database_1 = require("./database");
const { softwareList } = require('../../shared/data/software');
function initSoftwareData() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const existing = yield (0, database_1.query)(`SELECT COUNT(*) as count FROM software`);
        if (((_a = existing[0]) === null || _a === void 0 ? void 0 : _a.count) > 0) {
            return;
        }
        for (const software of softwareList) {
            yield (0, database_1.execute)(`
      INSERT INTO software (
        id, name, logo, short_description, description, platform, category, tags,
        price, price_value, has_ads, rating, review_count, release_date,
        last_update_date, developer, version, download_count, download_link,
        official_site, app_size, system_requirements, screenshots, pros, cons,
        requires_vpn, open_source, open_source_license, repo_url, usability,
        functionality, security, value_for_money, design_quality, alternatives
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
                software.id,
                software.name,
                software.logo,
                software.shortDescription,
                software.description,
                JSON.stringify(software.platform),
                software.category,
                JSON.stringify(software.tags),
                software.price,
                software.priceValue,
                software.hasAds ? 1 : 0,
                software.rating,
                software.reviewCount,
                software.releaseDate,
                software.lastUpdateDate,
                software.developer,
                software.version,
                software.downloadCount,
                software.downloadLink,
                software.officialSite,
                software.appSize,
                JSON.stringify(software.systemRequirements),
                JSON.stringify(software.screenshots),
                JSON.stringify(software.pros),
                JSON.stringify(software.cons),
                software.requiresVPN ? 1 : 0,
                software.openSource ? 1 : 0,
                software.openSourceLicense || '',
                software.repoUrl || '',
                software.capabilities.usability,
                software.capabilities.functionality,
                software.capabilities.security,
                software.capabilities.valueForMoney,
                software.capabilities.designQuality,
                JSON.stringify(software.alternatives),
            ]);
        }
        console.log(`已初始化 ${softwareList.length} 款软件数据`);
    });
}

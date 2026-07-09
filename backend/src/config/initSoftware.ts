import { query, execute } from './database';
const { softwareList } = require('../../../shared/data/software');

const categoryMapping: Record<string, { primary: string; secondary: string }> = {
  '笔记工具': { primary: '教育学习', secondary: '笔记工具' },
  '修图设计': { primary: '商务办公', secondary: '修图设计' },
  '即时通讯': { primary: '社交通讯', secondary: '即时通讯' },
  '代码开发': { primary: '商务办公', secondary: '代码开发' },
  '浏览器': { primary: '新闻阅读', secondary: '浏览器' },
  '视频剪辑': { primary: '影音娱乐', secondary: '视频剪辑' },
  '视频播放': { primary: '影音娱乐', secondary: '视频播放' },
  '音乐音频': { primary: '影音娱乐', secondary: '音乐音频' },
  '财务管理': { primary: '金融理财', secondary: '财务管理' },
  '理财记账': { primary: '金融理财', secondary: '理财记账' },
  '文档处理': { primary: '教育学习', secondary: '文档处理' },
  '办公软件': { primary: '商务办公', secondary: '办公软件' },
  '项目管理': { primary: '商务办公', secondary: '项目管理' },
  '社交交友': { primary: '社交通讯', secondary: '社交交友' },
  '安全工具': { primary: '便捷生活', secondary: '安全工具' },
  '密码管理': { primary: '便捷生活', secondary: '密码管理' },
  '杀毒软件': { primary: '便捷生活', secondary: '杀毒软件' },
  'VPN': { primary: '便捷生活', secondary: 'VPN' },
  '云存储': { primary: '商务办公', secondary: '云存储' },
  '设计工具': { primary: '商务办公', secondary: '设计工具' },
  '写作工具': { primary: '教育学习', secondary: '写作工具' },
  '待办清单': { primary: '教育学习', secondary: '待办清单' },
};

function getPrimaryCategory(category: string): string {
  return categoryMapping[category]?.primary || '其他';
}

function getSecondaryCategory(category: string): string {
  return categoryMapping[category]?.secondary || category;
}

export async function initSoftwareData(): Promise<void> {
  const existing = await query(`SELECT COUNT(*) as count FROM software`);
  if (existing[0]?.count > 0) {
    return;
  }

  const now = new Date().toISOString();
  
  for (const software of softwareList) {
    const primaryCategory = getPrimaryCategory(software.category);
    const secondaryCategory = getSecondaryCategory(software.category);
    
    const values = [
      software.id,
      software.name,
      software.logo,
      software.shortDescription,
      software.description,
      JSON.stringify(software.platform),
      primaryCategory,
      secondaryCategory,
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
      now,
      now,
    ];
    
    const placeholders = values.map(() => '?').join(', ');
    
    await execute(`
      INSERT INTO software (
        id, name, logo, short_description, description, platform, primary_category, 
        secondary_category, tags, price, price_value, has_ads, rating, review_count, 
        release_date, last_update_date, developer, version, download_count, download_link,
        official_site, app_size, system_requirements, screenshots, pros, cons,
        requires_vpn, open_source, open_source_license, repo_url, usability,
        functionality, security, value_for_money, design_quality, alternatives,
        created_at, updated_at
      ) VALUES (${placeholders})
    `, values);
  }

  console.log(`已初始化 ${softwareList.length} 款软件数据`);
}
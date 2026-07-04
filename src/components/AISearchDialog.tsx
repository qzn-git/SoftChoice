import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { softwareList } from '@/data/software';
import { useStore } from '@/store/useStore';
import { Software, Platform, Category } from '@/types';
import SoftwareCard from '@/components/SoftwareCard';

interface WebSoftware {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  platform: string[];
  url: string;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
  results?: Software[];
  webResults?: WebSoftware[];
  isWebSearch?: boolean;
}

function matchSoftware(query: string): { results: Software[]; reply: string; noResults: boolean } {
  const q = query.toLowerCase();
  const keywords = q.split(/[\s,，、。！？]+/).filter(Boolean);

  const freeWords = ['免费', '免费版', '不花钱', 'free', '开源', 'open source', '免费开源'];
  const wantsFree = freeWords.some((w) => q.includes(w));
  const openSourceWords = ['开源', 'open source', '源码'];
  const wantsOpenSource = openSourceWords.some((w) => q.includes(w));
  const noAdsWords = ['无广告', '没广告', '去广告', '无广告版'];
  const wantsNoAds = noAdsWords.some((w) => q.includes(w));

  const categoryMap: Record<string, string[]> = {
    '笔记工具': ['笔记', '记事', '日记', '知识管理', '知识库', 'markdown', '手写', 'notion', '备忘录'],
    '修图设计': ['修图', 'p图', '设计', 'ps', 'photoshop', '图像', '图片编辑', '海报', '平面设计', '绘画', '抠图'],
    '即时通讯': ['聊天', '通讯', '即时通讯', '社交', '微信', 'telegram', '消息', 'im'],
    '代码开发': ['开发', '编程', '代码', 'ide', '编辑器', 'vscode', '写代码', '程序员', 'java', 'python'],
    '浏览器': ['浏览器', '上网', 'chrome', 'edge', 'firefox', '浏览网页'],
    '视频剪辑': ['视频', '剪辑', '编辑视频', 'vlog', '后期', 'premiere', '剪映'],
    '财务管理': ['记账', '理财', '财务', '预算', '开支', '账本', 'money', '省钱'],
    '文档处理': ['文档', '办公', 'office', 'word', 'excel', 'ppt', '表格', '幻灯片', 'wps', '文字处理'],
    '项目管理': ['项目', '管理', '任务', 'todo', '看板', 'agile', '协作', '团队', '甘特图'],
    '社交交友': ['交友', '社交', '陌生人', '约会', '恋爱', '匹配', 'soul', '探探'],
    '安全工具': ['安全', '杀毒', 'vpn', '密码', '加密', '隐私', '防护', '防火墙'],
    '视频播放': ['视频', '播放', '追剧', '看剧', '影视', '综艺', '弹幕', '动漫', '纪录片', '直播', '腾讯视频', '爱奇艺', 'b站', '哔哩哔哩', '优酷', '芒果'],
  };

  const platformMap: Record<string, string[]> = {
    'iOS': ['ios', 'iphone', 'ipad', '苹果', 'apple'],
    'Android': ['android', '安卓', '手机'],
    'Windows': ['windows', 'win', '电脑', 'pc'],
    'macOS': ['mac', 'macos', 'macbook', '苹果电脑'],
    'Web': ['web', '网页', '在线', '浏览器'],
    'Linux': ['linux', 'ubuntu'],
    '小程序': ['小程序', '微信小程序'],
  };

  let categoryHint = '';
  for (const [cat, hints] of Object.entries(categoryMap)) {
    if (hints.some((h) => q.includes(h))) {
      categoryHint = cat;
      break;
    }
  }

  let platformHint = '';
  for (const [plat, hints] of Object.entries(platformMap)) {
    if (hints.some((h) => q.includes(h))) {
      platformHint = plat;
    }
  }

  const isAlternative = q.includes('替代') || q.includes('代替') || q.includes('类似') || q.includes('除了');
  let targetSoftware: Software | undefined;
  if (isAlternative) {
    for (const sw of softwareList) {
      const nameLower = sw.name.toLowerCase();
      if (q.includes(nameLower) || sw.tags.some((t) => q.includes(t.toLowerCase()))) {
        targetSoftware = sw;
        break;
      }
    }
  }

  let scored = softwareList.map((sw) => {
    let score = 0;
    const allText = (sw.name + ' ' + sw.shortDescription + ' ' + sw.description + ' ' +
      sw.tags.join(' ') + ' ' + sw.category + ' ' + sw.pros.join(' ') + ' ' + sw.cons.join(' ')).toLowerCase();

    for (const kw of keywords) {
      if (kw.length < 2) continue;
      if (sw.name.toLowerCase().includes(kw)) score += 30;
      if (sw.tags.some((t) => t.toLowerCase().includes(kw))) score += 20;
      if (sw.shortDescription.toLowerCase().includes(kw)) score += 15;
      if (sw.description.toLowerCase().includes(kw)) score += 5;
      if (sw.pros.some((p) => p.toLowerCase().includes(kw))) score += 10;
      if (sw.category.toLowerCase().includes(kw)) score += 10;
    }

    if (categoryHint && sw.category === categoryHint) score += 40;
    if (platformHint && sw.platform.includes(platformHint as any)) score += 15;
    if (wantsFree && (sw.price === '免费' || sw.price === '免费增值')) score += 25;
    if (wantsOpenSource && sw.openSource) score += 20;
    if (wantsNoAds && !sw.hasAds) score += 10;

    if (q.includes(sw.name.toLowerCase())) score += 25;

    if (targetSoftware && sw.id !== targetSoftware.id) {
      if (targetSoftware.alternatives?.includes(sw.id)) score += 35;
      if (targetSoftware.isAlternativeOf?.includes(sw.id)) score += 30;
      if (sw.category === targetSoftware.category) score += 15;
    }

    if (score > 0) {
      score += sw.rating * 2;
    }
    return { software: sw, score };
  });

  scored = scored.filter((s) => s.score > 5);
  scored.sort((a, b) => b.score - a.score);

  const topResults = scored.slice(0, 3).map((s) => s.software);
  const noResults = topResults.length === 0;

  let reply = '';
  if (noResults) {
    reply = '抱歉，软件库中没有找到与你的需求匹配的软件。\n\n你可以点击下方的"联网搜索"按钮，我帮你在全网搜索相关软件。';
  } else if (targetSoftware) {
    reply = `我为你找到了 ${topResults.length} 款可以替代 ${targetSoftware.name} 的软件：`;
  } else if (categoryHint) {
    reply = `在"${categoryHint}"分类中，为你推荐以下 ${topResults.length} 款软件：`;
  } else {
    reply = `根据你的需求，为你推荐以下 ${topResults.length} 款软件：`;
  }

  return { results: topResults, reply, noResults };
}

interface WikipediaSearchResult {
  pageid: number;
  title: string;
  snippet: string;
}

interface WikipediaExtract {
  pageid: number;
  title: string;
  extract: string;
}

async function fetchWebSoftware(query: string): Promise<WebSoftware[]> {
  try {
    const searchQuery = query + ' 软件';
    const searchUrl = `https://zh.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQuery)}&format=json&origin=*&srlimit=8`;

    const searchResp = await fetch(searchUrl, { signal: AbortSignal.timeout(8000) });
    const searchData = await searchResp.json();

    const results: WikipediaSearchResult[] = searchData?.query?.search ?? [];
    if (results.length === 0) return fallbackWebSearch(query);

    const softwareResults = results.filter((r) => {
      const t = r.title.toLowerCase();
      const s = r.snippet.toLowerCase();
      const softwareKeywords = ['软件', 'software', 'app', '应用', '程序', '工具', '平台', '播放器', '浏览器', '编辑器', '客户端', '通讯', '聊天', '视频', '音乐', '笔记', '游戏', '安全', '杀毒', '管理', '设计', '开发'];
      return softwareKeywords.some((k) => t.includes(k) || s.includes(k));
    });

    if (softwareResults.length === 0) {
      if (results.length >= 2) {
        const pageIds = results.slice(0, 5).map((r) => r.pageid).join('|');
        const extractUrl = `https://zh.wikipedia.org/w/api.php?action=query&prop=extracts&exintro&explaintext&pageids=${pageIds}&format=json&origin=*`;

        try {
          const extractResp = await fetch(extractUrl, { signal: AbortSignal.timeout(6000) });
          const extractData = await extractResp.json();
          const pages: Record<string, WikipediaExtract> = extractData?.query?.pages ?? {};

          const fromExtracts: WebSoftware[] = [];
          for (const r of results.slice(0, 5)) {
            const page = pages[r.pageid];
            if (page && page.extract) {
              const text = page.extract.toLowerCase();
              const softwareKeywords = ['软件', 'software', 'app', '应用', '程序', '工具', '平台'];
              if (softwareKeywords.some((k) => text.includes(k))) {
                fromExtracts.push({
                  id: `wiki-${r.pageid}`,
                  name: r.title.replace(/软件$|\(软件\)|（软件）|应用$|\(应用\)|（应用）|程序$|\(程序\)|（程序）/g, '').trim(),
                  description: page.extract.slice(0, 120).replace(/\n/g, ' '),
                  category: detectCategory(page.extract + ' ' + r.title),
                  price: '免费',
                  platform: ['Windows', 'macOS'],
                  url: `https://zh.wikipedia.org/wiki/${encodeURIComponent(r.title)}`,
                });
              }
            }
          }
          if (fromExtracts.length > 0) return fromExtracts.slice(0, 5);
        } catch {
          // fall through to fallback
        }
      }
      return fallbackWebSearch(query);
    }

    const pageIds = softwareResults.slice(0, 5).map((r) => r.pageid).join('|');
    const extractUrl = `https://zh.wikipedia.org/w/api.php?action=query&prop=extracts&exintro&explaintext&pageids=${pageIds}&format=json&origin=*`;

    const extractResp = await fetch(extractUrl, { signal: AbortSignal.timeout(6000) });
    const extractData = await extractResp.json();
    const pages: Record<string, WikipediaExtract> = extractData?.query?.pages ?? {};

    const webSoftware: WebSoftware[] = [];
    for (const r of softwareResults.slice(0, 5)) {
      const page = pages[r.pageid];
      const name = r.title.replace(/软件$|\(软件\)|（软件）|应用$|\(应用\)|（应用）|程序$|\(程序\)|（程序）/g, '').trim();
      const description = page && page.extract
        ? page.extract.slice(0, 120).replace(/\n/g, ' ')
        : r.snippet.replace(/<[^>]+>/g, '').slice(0, 120);

      webSoftware.push({
        id: `wiki-${r.pageid}`,
        name,
        description,
        category: detectCategory((page?.extract ?? '') + ' ' + r.title + ' ' + r.snippet),
        price: '免费',
        platform: ['Windows', 'macOS'],
        url: `https://zh.wikipedia.org/wiki/${encodeURIComponent(r.title)}`,
      });
    }

    return webSoftware.length > 0 ? webSoftware : fallbackWebSearch(query);
  } catch {
    return fallbackWebSearch(query);
  }
}

function detectCategory(text: string): string {
  const t = text.toLowerCase();
  const categoryMap: [string, string[]][] = [
    ['笔记工具', ['笔记', 'note', '知识管理', '文档']],
    ['修图设计', ['图像', '图片', '照片', '设计', '绘画', '修图', 'photo', 'image', 'graphic', 'draw']],
    ['视频剪辑', ['视频', '剪辑', '编辑', 'video', 'edit', 'movie']],
    ['即时通讯', ['聊天', '通讯', '消息', 'chat', 'messag', 'im', '通信']],
    ['代码开发', ['代码', '编程', '开发', 'ide', 'code', 'editor', 'terminal', '终端']],
    ['浏览器', ['浏览器', 'browser', '上网']],
    ['项目管理', ['项目', '管理', '协作', 'project', 'task', '团队']],
    ['财务管理', ['财务', '记账', '理财', '预算', 'finance', 'account']],
    ['文档处理', ['文档', '文字', '表格', '演示', 'word', 'excel', 'ppt', 'office', 'pdf']],
    ['社交交友', ['社交', '交友', '约会', '恋爱', '匹配', 'social', 'dat', '陌生人']],
    ['安全工具', ['安全', '杀毒', '防护', '防火墙', 'security', 'antivirus', 'vpn']],
    ['游戏娱乐', ['游戏', '娱乐', 'game', 'play', 'steam', 'gaming']],
    ['音乐音频', ['音乐', '音频', '听歌', 'music', 'audio', 'song', '播客', 'podcast']],
    ['视频播放', ['视频', '播放', '影视', 'video', 'player', 'stream', '剧']],
    ['云存储', ['云', '存储', '网盘', '备份', 'cloud', 'stor', 'sync']],
    ['阅读学习', ['阅读', '学习', '读书', '电子书', '教育', 'read', 'learn', 'book', 'course']],
  ];

  for (const [cat, hints] of categoryMap) {
    if (hints.some((h) => t.includes(h))) return cat;
  }
  return '其他工具';
}

function generateWebSoftware(query: string): WebSoftware[] {
  return fallbackWebSearch(query);
}

function fallbackWebSearch(query: string): WebSoftware[] {
  const q = query.toLowerCase();

  const allWebSoftware: WebSoftware[] = [
    { id: 'web-note-1', name: 'Obsidian', description: '强大的本地化知识管理工具，支持双向链接和图谱视图', category: '笔记工具', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'], url: 'https://obsidian.md' },
    { id: 'web-note-2', name: 'Logseq', description: '开源的大纲式笔记工具，支持双向链接和PDF标注', category: '笔记工具', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'], url: 'https://logseq.com' },
    { id: 'web-note-3', name: 'UpNote', description: '简洁优雅的跨平台笔记应用，支持Markdown和富文本', category: '笔记工具', price: '订阅', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://getupnote.com' },
    { id: 'web-note-4', name: 'Bear', description: 'Apple平台获奖笔记应用，支持Markdown和精美主题', category: '笔记工具', price: '订阅', platform: ['macOS', 'iOS'], url: 'https://bear.app' },
    { id: 'web-note-5', name: 'Simplenote', description: '极简跨平台笔记应用，支持实时同步和版本历史', category: '笔记工具', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'], url: 'https://simplenote.com' },

    { id: 'web-design-1', name: 'GIMP', description: '免费开源的图像编辑软件，功能强大媲美Photoshop', category: '修图设计', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://www.gimp.org' },
    { id: 'web-design-2', name: 'Krita', description: '专业级开源绘画软件，适合数字绘画和概念设计', category: '修图设计', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://krita.org' },
    { id: 'web-design-3', name: 'Affinity Photo', description: '专业级图像编辑软件，一次性买断无订阅', category: '修图设计', price: '买断', platform: ['Windows', 'macOS', 'iOS'], url: 'https://affinity.serif.com/photo' },
    { id: 'web-design-4', name: 'Inkscape', description: '免费开源矢量图形编辑器，SVG编辑首选', category: '修图设计', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://inkscape.org' },
    { id: 'web-design-5', name: 'Pixelmator Pro', description: 'Mac平台专业图像编辑工具，支持AI修图', category: '修图设计', price: '买断', platform: ['macOS'], url: 'https://www.pixelmator.com/pro' },

    { id: 'web-video-1', name: 'DaVinci Resolve', description: '好莱坞级专业调色与剪辑软件，免费版功能强大', category: '视频剪辑', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://www.blackmagicdesign.com/products/davinciresolve' },
    { id: 'web-video-2', name: 'Shotcut', description: '开源跨平台视频编辑软件，支持多种格式', category: '视频剪辑', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://shotcut.org' },
    { id: 'web-video-3', name: 'CapCut', description: '字节跳动推出的免费视频剪辑工具，模板丰富', category: '视频剪辑', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://www.capcut.com' },
    { id: 'web-video-4', name: '剪映专业版', description: '抖音官方出品，国内最流行的视频剪辑工具', category: '视频剪辑', price: '免费', platform: ['Windows', 'macOS'], url: 'https://www.jianying.com' },
    { id: 'web-video-5', name: '必剪', description: 'B站官方出品视频剪辑工具，素材丰富', category: '视频剪辑', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://bcut.bilibili.cn' },

    { id: 'web-dev-1', name: 'Cursor', description: 'AI驱动的代码编辑器，基于VS Code深度定制', category: '代码开发', price: '免费增值', platform: ['Windows', 'macOS', 'Linux'], url: 'https://cursor.sh' },
    { id: 'web-dev-2', name: 'Zed', description: '高性能协作代码编辑器，由Atom原团队打造', category: '代码开发', price: '免费', platform: ['macOS', 'Linux'], url: 'https://zed.dev' },
    { id: 'web-dev-3', name: 'Warp', description: '现代化终端工具，支持AI命令提示和团队协作', category: '代码开发', price: '免费', platform: ['macOS', 'Linux'], url: 'https://www.warp.dev' },
    { id: 'web-dev-4', name: 'Trae', description: '字节跳动推出的AI编程助手IDE，支持中文对话编程', category: '代码开发', price: '免费', platform: ['Windows', 'macOS'], url: 'https://www.trae.ai' },
    { id: 'web-dev-5', name: '通义灵码', description: '阿里云AI编程助手，支持多种语言和框架', category: '代码开发', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://tongyi.aliyun.com/lingma' },

    { id: 'web-im-1', name: 'QQ', description: '腾讯旗下即时通讯软件，国内用户量最大的聊天工具', category: '即时通讯', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Linux'], url: 'https://im.qq.com' },
    { id: 'web-im-2', name: 'TIM', description: '腾讯轻聊版QQ，专注办公沟通，界面简洁无广告', category: '即时通讯', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://office.qq.com' },
    { id: 'web-im-3', name: 'Signal', description: '最安全的加密通讯应用，开源且无广告', category: '即时通讯', price: '免费', platform: ['iOS', 'Android', 'Windows', 'macOS', 'Linux'], url: 'https://signal.org' },
    { id: 'web-im-4', name: 'Session', description: '去中心化加密通讯工具，无需手机号注册', category: '即时通讯', price: '免费', platform: ['iOS', 'Android', 'Windows', 'macOS', 'Linux'], url: 'https://getsession.org' },
    { id: 'web-im-5', name: 'Line', description: '日韩及东南亚主流通讯应用，贴图表情丰富', category: '即时通讯', price: '免费', platform: ['iOS', 'Android', 'Windows', 'macOS'], url: 'https://line.me' },

    { id: 'web-pm-1', name: 'Linear', description: '现代软件开发项目管理工具，界面极简高效', category: '项目管理', price: '免费增值', platform: ['Web', 'iOS', 'macOS'], url: 'https://linear.app' },
    { id: 'web-pm-2', name: 'ClickUp', description: '全能型项目管理平台，支持文档、目标、时间管理', category: '项目管理', price: '免费增值', platform: ['Web', 'Windows', 'macOS', 'iOS', 'Android'], url: 'https://clickup.com' },
    { id: 'web-pm-3', name: 'Basecamp', description: '经典项目管理工具，专注远程团队协作', category: '项目管理', price: '订阅', platform: ['Web', 'Windows', 'macOS', 'iOS', 'Android'], url: 'https://basecamp.com' },
    { id: 'web-pm-4', name: 'Trello', description: '看板式项目管理工具，简单直观拖拽操作', category: '项目管理', price: '免费增值', platform: ['Web', 'iOS', 'Android', 'Windows', 'macOS'], url: 'https://trello.com' },
    { id: 'web-pm-5', name: 'Asana', description: '企业级项目管理平台，支持工作流自动化', category: '项目管理', price: '免费增值', platform: ['Web', 'iOS', 'Android'], url: 'https://asana.com' },

    { id: 'web-fin-1', name: 'MoneyWiz', description: '专业级个人财务管理工具，支持多币种和投资追踪', category: '财务管理', price: '订阅', platform: ['iOS', 'macOS', 'Windows', 'Android'], url: 'https://moneywiz.com' },
    { id: 'web-fin-2', name: 'YNAB', description: '零基预算管理工具，帮你彻底掌控财务状况', category: '财务管理', price: '订阅', platform: ['Web', 'iOS', 'Android'], url: 'https://www.ynab.com' },
    { id: 'web-fin-3', name: '随手记', description: '国内最流行的记账应用，支持多账本', category: '财务管理', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.sui.com' },
    { id: 'web-fin-4', name: '鲨鱼记账', description: '轻量级记账工具，3秒快速记账', category: '财务管理', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.shayujizhang.com' },
    { id: 'web-fin-5', name: '挖财', description: '老牌记账理财应用，支持账单导入', category: '财务管理', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.wacai.com' },

    { id: 'web-doc-1', name: 'Typora', description: '极简Markdown编辑器，所见即所得体验', category: '文档处理', price: '买断', platform: ['Windows', 'macOS', 'Linux'], url: 'https://typora.io' },
    { id: 'web-doc-2', name: 'OnlyOffice', description: '开源办公套件，完美兼容Office格式', category: '文档处理', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'Web'], url: 'https://www.onlyoffice.com' },
    { id: 'web-doc-3', name: 'Craft', description: '精致美观的文档工具，适合个人和团队使用', category: '文档处理', price: '免费增值', platform: ['iOS', 'macOS', 'Windows', 'Web'], url: 'https://www.craft.do' },
    { id: 'web-doc-4', name: '石墨文档', description: '国内领先的在线协作文档，支持多人实时编辑', category: '文档处理', price: '免费增值', platform: ['Web', 'iOS', 'Android', 'Windows', 'macOS'], url: 'https://shimo.im' },
    { id: 'web-doc-5', name: '腾讯文档', description: '腾讯出品的在线文档工具，与微信/QQ深度集成', category: '文档处理', price: '免费', platform: ['Web', 'iOS', 'Android', '小程序'], url: 'https://docs.qq.com' },

    { id: 'web-browser-1', name: 'Arc Browser', description: '重新定义浏览体验的现代浏览器', category: '浏览器', price: '免费', platform: ['macOS', 'Windows', 'iOS'], url: 'https://arc.net' },
    { id: 'web-browser-2', name: 'Brave', description: '注重隐私的浏览器，内置广告拦截和Tor', category: '浏览器', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'], url: 'https://brave.com' },
    { id: 'web-browser-3', name: 'Vivaldi', description: '高度可定制的浏览器，适合高级用户', category: '浏览器', price: '免费', platform: ['Windows', 'macOS', 'Linux', 'Android'], url: 'https://vivaldi.com' },
    { id: 'web-browser-4', name: 'QQ浏览器', description: '腾讯出品浏览器，支持微信小程序', category: '浏览器', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://browser.qq.com' },
    { id: 'web-browser-5', name: '搜狗浏览器', description: '搜狗出品浏览器，支持加速和翻译功能', category: '浏览器', price: '免费', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://ie.sogou.com' },

    { id: 'web-sec-1', name: 'Bitwarden', description: '开源密码管理器，免费版功能完整', category: '安全工具', price: '免费增值', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android', 'Web'], url: 'https://bitwarden.com' },
    { id: 'web-sec-2', name: 'Proton VPN', description: '瑞士开发的隐私VPN服务，无日志政策', category: '安全工具', price: '免费增值', platform: ['Windows', 'macOS', 'Linux', 'iOS', 'Android'], url: 'https://protonvpn.com' },
    { id: 'web-sec-3', name: 'Malwarebytes', description: '专业反恶意软件工具，实时防护', category: '安全工具', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://www.malwarebytes.com' },
    { id: 'web-sec-4', name: '腾讯手机管家', description: '腾讯出品手机安全工具，清理加速防骚扰', category: '安全工具', price: '免费', platform: ['iOS', 'Android'], url: 'https://m.qq.com' },
    { id: 'web-sec-5', name: '360安全卫士', description: '经典PC安全防护软件，系统优化和杀毒', category: '安全工具', price: '免费', platform: ['Windows'], url: 'https://www.360.cn' },

    { id: 'web-social-1', name: 'Soul', description: '灵魂社交平台，基于兴趣匹配交友', category: '社交交友', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.soulapp.cn' },
    { id: 'web-social-2', name: 'Bumble', description: '女性优先的交友应用，支持交友和职场社交', category: '社交交友', price: '免费增值', platform: ['iOS', 'Android', 'Web'], url: 'https://bumble.com' },
    { id: 'web-social-3', name: 'Hinge', description: '以长期关系为导向的交友应用', category: '社交交友', price: '免费增值', platform: ['iOS', 'Android'], url: 'https://hinge.co' },
    { id: 'web-social-4', name: '积目', description: '青年文化社交平台，专注兴趣交友', category: '社交交友', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.jimu.com' },
    { id: 'web-social-5', name: '伊对', description: '视频恋爱交友平台，真人红娘牵线', category: '社交交友', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.yidui.com' },

    { id: 'web-game-1', name: 'Steam', description: '全球最大的PC游戏平台，数万款游戏', category: '游戏娱乐', price: '免费', platform: ['Windows', 'macOS', 'Linux'], url: 'https://store.steampowered.com' },
    { id: 'web-game-2', name: 'Epic Games', description: '虚幻引擎开发商游戏平台，每周免费送游戏', category: '游戏娱乐', price: '免费', platform: ['Windows', 'macOS'], url: 'https://www.epicgames.com' },
    { id: 'web-game-3', name: 'TapTap', description: '高品质手游社区和下载平台', category: '游戏娱乐', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.taptap.cn' },
    { id: 'web-game-4', name: '网易云游戏', description: '网易出品云游戏平台，无需下载即点即玩', category: '游戏娱乐', price: '免费增值', platform: ['Web', 'iOS', 'Android'], url: 'https://cg.163.com' },
    { id: 'web-game-5', name: 'WeGame', description: '腾讯官方游戏平台，国产游戏大作首发', category: '游戏娱乐', price: '免费', platform: ['Windows'], url: 'https://www.wegame.com.cn' },

    { id: 'web-music-1', name: 'QQ音乐', description: '腾讯旗下音乐平台，曲库最全', category: '音乐音频', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://y.qq.com' },
    { id: 'web-music-2', name: '网易云音乐', description: '音乐发现和社交平台，歌单推荐精准', category: '音乐音频', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://music.163.com' },
    { id: 'web-music-3', name: 'Spotify', description: '全球最大音乐流媒体平台，推荐算法领先', category: '音乐音频', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://www.spotify.com' },
    { id: 'web-music-4', name: '酷狗音乐', description: '老牌音乐播放器，蝰蛇音效出色', category: '音乐音频', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android'], url: 'https://www.kugou.com' },
    { id: 'web-music-5', name: '喜马拉雅', description: '国内最大音频平台，有声书和播客丰富', category: '音乐音频', price: '免费增值', platform: ['iOS', 'Android', 'Web', 'Windows'], url: 'https://www.ximalaya.com' },

    { id: 'web-video-play-1', name: '腾讯视频', description: '腾讯旗下视频平台，热门剧集综艺覆盖', category: '视频播放', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://v.qq.com' },
    { id: 'web-video-play-2', name: '爱奇艺', description: '国内领先视频平台，自制剧内容丰富', category: '视频播放', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://www.iqiyi.com' },
    { id: 'web-video-play-3', name: '哔哩哔哩', description: '国内最大弹幕视频网站，ACG文化聚集地', category: '视频播放', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://www.bilibili.com' },
    { id: 'web-video-play-4', name: '优酷', description: '阿里旗下视频平台，经典剧集丰富', category: '视频播放', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://www.youku.com' },
    { id: 'web-video-play-5', name: '芒果TV', description: '湖南卫视旗下视频平台，综艺节目丰富', category: '视频播放', price: '免费增值', platform: ['iOS', 'Android', 'Web', 'Windows', 'macOS'], url: 'https://www.mgtv.com' },

    { id: 'web-cloud-1', name: '百度网盘', description: '国内最大云存储平台，用户基数庞大', category: '云存储', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://pan.baidu.com' },
    { id: 'web-cloud-2', name: '阿里云盘', description: '阿里出品云存储，上传下载不限速', category: '云存储', price: '免费增值', platform: ['iOS', 'Android', 'Web', 'Windows', 'macOS'], url: 'https://www.aliyundrive.com' },
    { id: 'web-cloud-3', name: '夸克网盘', description: '夸克浏览器内置网盘，支持磁力离线下载', category: '云存储', price: '免费增值', platform: ['iOS', 'Android', 'Web', 'Windows'], url: 'https://pan.quark.cn' },
    { id: 'web-cloud-4', name: 'Dropbox', description: '全球知名云存储，文件同步稳定可靠', category: '云存储', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://www.dropbox.com' },
    { id: 'web-cloud-5', name: 'OneDrive', description: '微软出品云存储，与Office深度集成', category: '云存储', price: '免费增值', platform: ['Windows', 'macOS', 'iOS', 'Android', 'Web'], url: 'https://onedrive.live.com' },

    { id: 'web-read-1', name: '微信读书', description: '腾讯出品阅读应用，社交化阅读体验', category: '阅读学习', price: '免费增值', platform: ['iOS', 'Android', 'Web', '小程序'], url: 'https://weread.qq.com' },
    { id: 'web-read-2', name: '得到', description: '罗辑思维出品知识服务平台，课程和电子书', category: '阅读学习', price: '订阅', platform: ['iOS', 'Android', 'Web'], url: 'https://www.dedao.cn' },
    { id: 'web-read-3', name: 'Kindle', description: '亚马逊电子书阅读器，海量图书资源', category: '阅读学习', price: '免费', platform: ['iOS', 'Android', 'Web', 'Windows', 'macOS'], url: 'https://www.amazon.cn/kindle' },
    { id: 'web-read-4', name: '知乎', description: '中文互联网高质量问答社区', category: '阅读学习', price: '免费', platform: ['iOS', 'Android', 'Web'], url: 'https://www.zhihu.com' },
    { id: 'web-read-5', name: '多邻国', description: '全球最火的语言学习应用，游戏化学习体验', category: '阅读学习', price: '免费增值', platform: ['iOS', 'Android', 'Web'], url: 'https://www.duolingo.com' },

    { id: 'web-shortvideo-1', name: '抖音', description: '字节跳动旗下短视频社交平台，国内最火的短视频应用', category: '视频播放', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.douyin.com' },
    { id: 'web-shortvideo-2', name: 'TikTok', description: '抖音国际版，全球最受欢迎的短视频社交平台', category: '视频播放', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.tiktok.com' },
    { id: 'web-shortvideo-3', name: '快手', description: '国内领先的短视频社区，记录和分享生活', category: '视频播放', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.kuaishou.com' },
    { id: 'web-shortvideo-4', name: '小红书', description: '生活方式分享平台，种草笔记和短视频社区', category: '社交交友', price: '免费', platform: ['iOS', 'Android'], url: 'https://www.xiaohongshu.com' },
    { id: 'web-shortvideo-5', name: '微视', description: '腾讯旗下短视频创作和分享平台', category: '视频播放', price: '免费', platform: ['iOS', 'Android'], url: 'https://weishi.qq.com' },
    { id: 'web-shortvideo-6', name: '西瓜视频', description: '字节跳动旗下中视频平台，内容更深度', category: '视频播放', price: '免费', platform: ['iOS', 'Android', 'Web'], url: 'https://www.ixigua.com' },
  ];

  const stopWords = new Set(['类似', '的', '软件', '推荐', '找', '一个', '想要', '有没有', '哪些', '什么', '哪个', '帮我', '我想', '需要', '适合', '可以', '比较', '一下', '几款', '哪个好', '求推荐', '请推荐', '有什么', '给']);
  const rawKeywords = q.split(/[\s,，、。！？\?]+/).filter(Boolean);
  const keywords = rawKeywords.flatMap((kw) => {
    if (kw.length <= 4 && stopWords.has(kw)) return [];
    let cleaned = kw;
    for (const sw of stopWords) {
      if (cleaned.startsWith(sw)) cleaned = cleaned.slice(sw.length);
      if (cleaned.endsWith(sw)) cleaned = cleaned.slice(0, -sw.length);
    }
    return cleaned.length > 0 ? [cleaned] : [];
  });

  if (keywords.length === 0) {
    keywords.push(q);
  }

  const categoryHints: Record<string, string[]> = {
    '视频播放': ['短视频', '抖音', 'tiktok', '快手', '微视', '视频', '播放', '影视', '追剧', '看剧', '剧集', '综艺', '弹幕', '直播', '西瓜视频', '火山', '刷视频', '小视频'],
    '笔记工具': ['笔记', '记事', '日记', '知识管理', 'markdown', 'notion', '备忘录', '手写', '大纲'],
    '修图设计': ['修图', 'p图', '设计', 'ps', 'photoshop', '图像', '图片编辑', '海报', '平面设计', '绘画', '抠图', '调色'],
    '即时通讯': ['聊天', '通讯', '即时通讯', '微信', 'telegram', '消息', 'im', '沟通', '群聊'],
    '代码开发': ['开发', '编程', '代码', 'ide', '编辑器', 'vscode', '写代码', '程序员', 'java', 'python', '前端', '后端'],
    '浏览器': ['浏览器', '上网', 'chrome', 'edge', 'firefox', '浏览网页', '搜索'],
    '视频剪辑': ['剪辑', '编辑视频', 'vlog', '后期', 'premiere', '剪映', '剪辑软件', '视频制作', '特效'],
    '项目管理': ['项目', '管理', '任务', 'todo', '看板', 'agile', '协作', '团队', '甘特图', '进度'],
    '财务管理': ['记账', '理财', '财务', '预算', '开支', '账本', '省钱', '账单'],
    '文档处理': ['文档', '办公', 'office', 'word', 'excel', 'ppt', '表格', '幻灯片', 'wps', '文字处理', '排版'],
    '社交交友': ['交友', '社交', '陌生人', '约会', '恋爱', '匹配', 'soul', '探探', '陌陌', '小红书', '社区'],
    '安全工具': ['安全', '杀毒', 'vpn', '密码', '加密', '隐私', '防护', '防火墙', '管家'],
    '游戏娱乐': ['游戏', 'steam', 'epic', '娱乐', '网游', '手游', '主机', '电竞', '对战'],
    '音乐音频': ['音乐', '听歌', '音频', '播客', '有声书', '电台', 'k歌', '唱歌', '听书'],
    '云存储': ['网盘', '云盘', '存储', '备份', '同步', '文件', '云存储', '空间'],
    '阅读学习': ['阅读', '学习', '读书', '电子书', '课程', '教育', '语言', '英语', '日语', '背单词'],
  };

  let categoryHint = '';
  for (const [cat, hints] of Object.entries(categoryHints)) {
    if (hints.some((h) => q.includes(h))) {
      categoryHint = cat;
      break;
    }
  }

  for (const sw of allWebSoftware) {
    if (q.includes(sw.name.toLowerCase()) && !keywords.includes(sw.name.toLowerCase())) {
      keywords.push(sw.name.toLowerCase());
    }
  }

  const scored = allWebSoftware.map((sw) => {
    let score = 0;

    for (const kw of keywords) {
      if (kw.length < 1) continue;
      if (sw.name.toLowerCase().includes(kw)) score += 40;
      if (sw.category.toLowerCase().includes(kw)) score += 20;
      if (sw.description.toLowerCase().includes(kw)) score += 10;
    }

    if (q.includes(sw.name.toLowerCase())) score += 30;

    if (categoryHint && sw.category === categoryHint) score += 15;

    return { software: sw, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topResults = scored.filter((s) => s.score > 0).slice(0, 3).map((s) => s.software);

  return topResults.length > 0 ? topResults : allWebSoftware.slice(0, 3);
}

function webSoftwareToAppSoftware(ws: WebSoftware): Software {
  const name = ws.name;
  const cat = ws.category;
  const isFree = ws.price === '免费';
  const isFreemium = ws.price === '免费增值';
  const isSub = ws.price === '订阅';
  const isOneTime = ws.price === '买断';

  const categoryPros: Record<string, string[]> = {
    '笔记工具': ['界面简洁直观，学习成本低', '支持多平台同步，数据实时备份', 'Markdown 编辑体验流畅', '搜索功能强大，快速定位笔记'],
    '修图设计': ['功能丰富，满足专业级需求', '支持多种文件格式导入导出', '图层管理灵活，操作流畅', '社区资源丰富，教程和模板多'],
    '视频剪辑': ['时间线操作流畅，渲染速度快', '支持多轨道编辑，功能专业', '内置丰富的转场和特效', '导出格式全面，适配多平台'],
    '即时通讯': ['消息收发稳定，延迟低', '界面友好，操作简单上手快', '支持多端同步，消息不丢失', '语音视频通话质量清晰'],
    '代码开发': ['启动速度快，资源占用低', '插件生态丰富，可扩展性强', '智能代码补全，提升编码效率', 'Git 集成良好，协作方便'],
    '浏览器': ['页面加载速度快，内存占用合理', '隐私保护功能完善', '扩展插件丰富，功能可定制', '界面简洁，操作流畅'],
    '项目管理': ['任务管理直观，拖拽操作便捷', '团队协作功能完善', '视图多样，支持看板/列表/日历', '集成第三方工具，工作流自动化'],
    '财务管理': ['记账操作简单，分类清晰', '报表统计直观，图表丰富', '预算管理功能实用', '数据同步安全可靠'],
    '文档处理': ['兼容性好，支持多种格式', '协作编辑实时同步', '排版功能强大，模板丰富', '云端存储，随时随地访问'],
    '社交交友': ['用户基数大，匹配效率高', '兴趣标签精准，推荐准确', '界面设计时尚，体验流畅', '安全机制完善，防骚扰'],
    '安全工具': ['防护能力强，实时监控', '资源占用低，不影响性能', '操作简单，一键优化', '更新及时，漏洞响应快'],
    '游戏娱乐': ['游戏库丰富，选择多样', '社区活跃，多人联机稳定', '下载速度快，更新及时', '成就系统和云存档完善'],
    '音乐音频': ['曲库资源丰富，音质出色', '推荐算法精准，发现好音乐', '支持离线下载，随时随地听', '社交功能完善，分享互动方便'],
    '视频播放': ['内容资源丰富，更新及时', '播放流畅，画质清晰', '支持离线缓存和多端同步', '弹幕互动体验好'],
    '云存储': ['上传下载速度快，不限速', '存储空间大，性价比高', '文件分享方便，权限管理灵活', '多端同步，数据安全保障'],
    '阅读学习': ['内容质量高，资源丰富', '阅读体验好，排版精美', '学习计划功能实用', '社区互动活跃，笔记分享方便'],
  };

  const categoryCons: Record<string, string[]> = {
    '笔记工具': ['免费版功能有限制', '高级功能需要付费订阅', '部分格式导入可能存在兼容问题'],
    '修图设计': ['学习曲线较陡，新手需要适应', '对电脑配置有一定要求', '部分高级功能需要付费'],
    '视频剪辑': ['专业功能学习成本高', '渲染导出对硬件要求高', '素材库部分内容需付费'],
    '即时通讯': ['部分功能需要联网使用', '消息记录可能占用较多存储', '广告或推广内容影响体验'],
    '代码开发': ['插件过多可能影响启动速度', '部分高级功能需要配置', '大型项目可能占用较多内存'],
    '浏览器': ['扩展过多可能影响性能', '部分网站兼容性可能存在问题', '同步功能需要账号登录'],
    '项目管理': ['高级功能需要付费订阅', '团队规模大时费用较高', '学习曲线因功能丰富而较陡'],
    '财务管理': ['高级报表功能需要付费', '部分银行同步可能不稳定', '免费版有广告或功能限制'],
    '文档处理': ['在线协作依赖网络', '免费版存储空间有限', '高级模板需要付费'],
    '社交交友': ['部分功能需要付费会员', '可能存在虚假账号', '隐私设置需要仔细配置'],
    '安全工具': ['免费版防护功能有限', '可能与其他软件冲突', '深度扫描耗时较长'],
    '游戏娱乐': ['部分游戏需要高配置', '大型游戏下载耗时', '部分游戏需要额外付费'],
    '音乐音频': ['免费版有广告', '部分歌曲需要会员', '离线下载需要会员'],
    '视频播放': ['免费版有广告', '部分内容需要会员', '离线缓存有期限限制'],
    '云存储': ['免费空间有限', '上传大文件可能限速', '分享链接有有效期限制'],
    '阅读学习': ['部分内容需要付费', '离线阅读需要下载', '免费版有广告或功能限制'],
  };

  const categoryReqs: Record<string, string[]> = {
    '笔记工具': ['操作系统：Windows 10+ / macOS 11+ / iOS 14+ / Android 8+', '内存：4GB 以上', '存储空间：200MB 可用空间'],
    '修图设计': ['操作系统：Windows 10+ / macOS 11+', '内存：8GB 以上（推荐 16GB）', '显卡：支持 OpenGL 3.3+', '存储空间：2GB 可用空间'],
    '视频剪辑': ['操作系统：Windows 10+ / macOS 11+', '内存：16GB 以上推荐', '显卡：独立显卡 4GB 显存以上', '存储空间：5GB 可用空间'],
    '即时通讯': ['操作系统：Windows 7+ / macOS 10.13+ / iOS 13+ / Android 7+', '内存：2GB 以上', '存储空间：500MB 可用空间'],
    '代码开发': ['操作系统：Windows 10+ / macOS 11+ / Linux', '内存：4GB 以上（推荐 8GB）', '存储空间：500MB 可用空间'],
    '浏览器': ['操作系统：Windows 10+ / macOS 11+', '内存：4GB 以上', '存储空间：300MB 可用空间'],
    '项目管理': ['操作系统：Windows 10+ / macOS 11+', '内存：4GB 以上', '建议使用现代浏览器访问', '存储空间：100MB 可用空间'],
    '财务管理': ['操作系统：iOS 13+ / Android 8+', '内存：2GB 以上', '存储空间：100MB 可用空间'],
    '文档处理': ['操作系统：Windows 10+ / macOS 11+', '内存：4GB 以上', '存储空间：500MB 可用空间', '建议使用现代浏览器'],
    '社交交友': ['操作系统：iOS 13+ / Android 8+', '内存：2GB 以上', '存储空间：200MB 可用空间'],
    '安全工具': ['操作系统：Windows 10+ / macOS 11+', '内存：2GB 以上', '存储空间：300MB 可用空间'],
    '游戏娱乐': ['操作系统：Windows 10+ / macOS 11+', '内存：8GB 以上', '显卡：独立显卡推荐', '存储空间：根据游戏大小而定'],
    '音乐音频': ['操作系统：iOS 13+ / Android 8+ / Windows 10+', '内存：2GB 以上', '存储空间：200MB 可用空间（离线缓存另计）'],
    '视频播放': ['操作系统：iOS 13+ / Android 8+ / Windows 10+', '内存：2GB 以上', '存储空间：200MB 可用空间（离线缓存另计）'],
    '云存储': ['操作系统：iOS 13+ / Android 8+ / Windows 10+', '内存：2GB 以上', '存储空间：100MB 可用空间'],
    '阅读学习': ['操作系统：iOS 13+ / Android 8+', '内存：2GB 以上', '存储空间：150MB 可用空间'],
  };

  const developerMap: Record<string, string> = {
    'QQ': '腾讯科技（深圳）有限公司',
    'TIM': '腾讯科技（深圳）有限公司',
    'QQ音乐': '腾讯音乐娱乐集团',
    'QQ浏览器': '腾讯科技（深圳）有限公司',
    '腾讯视频': '腾讯科技（深圳）有限公司',
    '腾讯文档': '腾讯科技（深圳）有限公司',
    '腾讯手机管家': '腾讯科技（深圳）有限公司',
    '微信读书': '腾讯科技（深圳）有限公司',
    'WeGame': '腾讯科技（深圳）有限公司',
    '网易云音乐': '网易（杭州）网络有限公司',
    '网易云游戏': '网易（杭州）网络有限公司',
    '百度网盘': '百度在线网络技术（北京）有限公司',
    '爱奇艺': '北京爱奇艺科技有限公司',
    '优酷': '阿里巴巴（中国）有限公司',
    '哔哩哔哩': '上海宽娱数码科技有限公司',
    '剪映专业版': '字节跳动',
    'CapCut': '字节跳动',
    '必剪': '上海哔哩哔哩科技有限公司',
    '阿里云盘': '阿里巴巴（中国）有限公司',
    '夸克网盘': '广州市动景计算机科技有限公司',
    '石墨文档': '武汉初心科技有限公司',
    '知乎': '北京智者天下科技有限公司',
    '得到': '北京思维造物信息科技股份有限公司',
    'Soul': '上海任意门科技有限公司',
    '积目': '北京积目网络科技有限公司',
    '伊对': '北京米连科技有限公司',
    '随手记': '深圳市随手科技有限公司',
    '鲨鱼记账': '北京鲨鱼科技有限公司',
    '挖财': '杭州挖财互联网金融服务有限公司',
    'TapTap': '易玩（上海）网络科技有限公司',
    'Steam': 'Valve Corporation',
    'Epic Games': 'Epic Games, Inc.',
    'Spotify': 'Spotify Technology S.A.',
    '酷狗音乐': '腾讯音乐娱乐集团',
    '喜马拉雅': '上海喜马拉雅科技有限公司',
    '芒果TV': '湖南快乐阳光互动娱乐传媒有限公司',
    '搜狗浏览器': '北京搜狗科技发展有限公司',
    '通义灵码': '阿里云计算有限公司',
    'Trae': '字节跳动',
    '多邻国': 'Duolingo, Inc.',
    'Kindle': 'Amazon.com, Inc.',
    '抖音': '北京抖音信息服务有限公司',
    'TikTok': 'ByteDance Ltd.',
    '快手': '北京快手科技有限公司',
    '小红书': '行吟信息科技（上海）有限公司',
    '微视': '腾讯科技（深圳）有限公司',
    '西瓜视频': '北京抖音信息服务有限公司',
  };

  const openSourceSoftware = new Set([
    'Obsidian', 'Logseq', 'GIMP', 'Krita', 'Inkscape', 'DaVinci Resolve', 'Shotcut',
    'Zed', 'Signal', 'Session', 'Bitwarden', 'OnlyOffice', 'Brave', 'Simplenote',
  ]);

  const hasAdsSoftware = new Set([
    'QQ', '酷狗音乐', '百度网盘', '搜狗浏览器', '360安全卫士',
  ]);

  const ratingMap: Record<string, number> = {
    'Obsidian': 4.8, 'Logseq': 4.5, 'Notion': 4.7, 'GIMP': 4.4, 'Krita': 4.6,
    'DaVinci Resolve': 4.7, 'Shotcut': 4.3, 'CapCut': 4.5, 'Cursor': 4.8,
    'QQ': 4.2, 'TIM': 4.3, 'Signal': 4.6, 'QQ音乐': 4.4, '网易云音乐': 4.5,
    'Spotify': 4.7, 'Steam': 4.7, 'Epic Games': 4.3, 'TapTap': 4.5,
    '百度网盘': 3.8, '阿里云盘': 4.2, '夸克网盘': 4.0, '哔哩哔哩': 4.6,
    '腾讯视频': 4.1, '爱奇艺': 4.0, '优酷': 3.9, '芒果TV': 4.2,
    '微信读书': 4.5, '得到': 4.4, '知乎': 4.3, '多邻国': 4.7,
    'Trello': 4.5, 'Asana': 4.4, 'Linear': 4.6, 'ClickUp': 4.4,
    '石墨文档': 4.3, '腾讯文档': 4.2, 'OnlyOffice': 4.3,
    'Arc Browser': 4.6, 'Brave': 4.4, 'Vivaldi': 4.3,
    'Bitwarden': 4.7, 'Proton VPN': 4.3, 'Malwarebytes': 4.5,
    'Soul': 4.3, '积目': 4.1, '伊对': 4.0,
    '随手记': 4.3, '鲨鱼记账': 4.4, '挖财': 4.1,
    '喜马拉雅': 4.4, 'Kindle': 4.3,
    '抖音': 4.5, 'TikTok': 4.6, '快手': 4.3, '小红书': 4.4, '微视': 4.0, '西瓜视频': 4.2,
  };

  const reviewCountMap: Record<string, number> = {
    'QQ': 2850000, 'TIM': 520000, 'QQ音乐': 1980000, '网易云音乐': 2150000,
    'Spotify': 32000000, 'Steam': 52000000, '百度网盘': 1560000, '阿里云盘': 680000,
    '哔哩哔哩': 3250000, '腾讯视频': 2450000, '爱奇艺': 2680000, '微信读书': 980000,
    '知乎': 1850000, '多邻国': 42000000, 'Trello': 8500000, 'Soul': 1250000,
    '喜马拉雅': 1560000, '腾讯文档': 780000, '石墨文档': 320000,
    '剪映专业版': 1850000, '必剪': 450000, 'CapCut': 52000000,
    'Signal': 15000000, 'Obsidian': 320000, 'Cursor': 480000, 'GIMP': 2500000,
    'DaVinci Resolve': 1800000, 'Bitwarden': 3500000, 'Brave': 8500000,
    'Arc Browser': 280000, 'Kindle': 12500000, 'Epic Games': 18000000,
    'TapTap': 4500000, 'WeGame': 2200000, '优酷': 1850000, '芒果TV': 950000,
    '搜狗浏览器': 680000, 'QQ浏览器': 1250000, '腾讯手机管家': 1850000,
    '360安全卫士': 3200000, '网易云游戏': 280000, '夸克网盘': 420000,
    '得到': 520000, '随手记': 680000, '鲨鱼记账': 450000,
    '伊对': 350000, '积目': 280000, '通义灵码': 120000, 'Trae': 85000,
    '抖音': 5200000, 'TikTok': 98000000, '快手': 3800000, '小红书': 4200000, '微视': 1200000, '西瓜视频': 1800000,
  };

  const capabilitiesMap: Record<string, { usability: number; functionality: number; security: number; valueForMoney: number; designQuality: number }> = {
    'QQ': { usability: 3.5, functionality: 5, security: 4, valueForMoney: 5, designQuality: 3 },
    'TIM': { usability: 4, functionality: 3.5, security: 4, valueForMoney: 5, designQuality: 4 },
    'QQ音乐': { usability: 4, functionality: 4.5, security: 4, valueForMoney: 4, designQuality: 4 },
    '网易云音乐': { usability: 5, functionality: 4, security: 4, valueForMoney: 4, designQuality: 5 },
    'Spotify': { usability: 5, functionality: 5, security: 4, valueForMoney: 4, designQuality: 5 },
    'Steam': { usability: 4, functionality: 5, security: 5, valueForMoney: 4, designQuality: 4 },
    '百度网盘': { usability: 3, functionality: 4, security: 4, valueForMoney: 3, designQuality: 3 },
    '阿里云盘': { usability: 4, functionality: 4, security: 4, valueForMoney: 4, designQuality: 4 },
    '哔哩哔哩': { usability: 4, functionality: 5, security: 4, valueForMoney: 5, designQuality: 4 },
    '腾讯视频': { usability: 4, functionality: 4, security: 4, valueForMoney: 4, designQuality: 4 },
    '微信读书': { usability: 5, functionality: 4, security: 4, valueForMoney: 4, designQuality: 5 },
    '知乎': { usability: 4, functionality: 4, security: 4, valueForMoney: 5, designQuality: 4 },
    '多邻国': { usability: 5, functionality: 4, security: 4, valueForMoney: 5, designQuality: 5 },
    'Obsidian': { usability: 4, functionality: 5, security: 5, valueForMoney: 5, designQuality: 4 },
    'GIMP': { usability: 3, functionality: 5, security: 5, valueForMoney: 5, designQuality: 3 },
    'DaVinci Resolve': { usability: 3, functionality: 5, security: 4, valueForMoney: 5, designQuality: 4 },
    'Cursor': { usability: 5, functionality: 5, security: 4, valueForMoney: 4, designQuality: 5 },
    'Signal': { usability: 5, functionality: 4, security: 5, valueForMoney: 5, designQuality: 4 },
    'Bitwarden': { usability: 4, functionality: 5, security: 5, valueForMoney: 5, designQuality: 4 },
    'Brave': { usability: 5, functionality: 4, security: 5, valueForMoney: 5, designQuality: 4 },
    'Trello': { usability: 5, functionality: 4, security: 4, valueForMoney: 4, designQuality: 5 },
    '剪映专业版': { usability: 5, functionality: 4, security: 4, valueForMoney: 5, designQuality: 4 },
    'CapCut': { usability: 5, functionality: 4, security: 4, valueForMoney: 5, designQuality: 5 },
    '石墨文档': { usability: 4, functionality: 4, security: 4, valueForMoney: 4, designQuality: 4 },
    '腾讯文档': { usability: 4, functionality: 4, security: 4, valueForMoney: 5, designQuality: 4 },
    'Soul': { usability: 5, functionality: 4, security: 4, valueForMoney: 5, designQuality: 5 },
    '随手记': { usability: 4, functionality: 4, security: 4, valueForMoney: 5, designQuality: 3 },
    'Kindle': { usability: 4, functionality: 4, security: 4, valueForMoney: 4, designQuality: 4 },
    '抖音': { usability: 5, functionality: 5, security: 4, valueForMoney: 5, designQuality: 5 },
    'TikTok': { usability: 5, functionality: 5, security: 4, valueForMoney: 5, designQuality: 5 },
    '快手': { usability: 5, functionality: 4, security: 4, valueForMoney: 5, designQuality: 4 },
    '小红书': { usability: 5, functionality: 5, security: 4, valueForMoney: 5, designQuality: 5 },
    '微视': { usability: 4, functionality: 4, security: 4, valueForMoney: 5, designQuality: 3 },
    '西瓜视频': { usability: 4, functionality: 4, security: 4, valueForMoney: 5, designQuality: 4 },
  };

  const downloadCountMap: Record<string, string> = {
    'QQ': '8亿+', 'TIM': '5000万+', 'QQ音乐': '5亿+', '网易云音乐': '6亿+',
    'Spotify': '10亿+', 'Steam': '5亿+', '百度网盘': '7亿+', '哔哩哔哩': '4亿+',
    '腾讯视频': '6亿+', '爱奇艺': '5亿+', '微信读书': '2亿+', '知乎': '3亿+',
    '多邻国': '5亿+', 'CapCut': '10亿+', '剪映专业版': '3亿+', 'Trello': '1亿+',
    'Signal': '1亿+', 'Brave': '5000万+', 'Obsidian': '500万+', 'GIMP': '1亿+',
    'DaVinci Resolve': '2000万+', 'Bitwarden': '3000万+', 'Cursor': '200万+',
    '阿里云盘': '1亿+', '夸克网盘': '5000万+', '石墨文档': '3000万+', '腾讯文档': '2亿+',
    'Soul': '1亿+', '喜马拉雅': '4亿+', 'Kindle': '3亿+', 'Epic Games': '2亿+',
    'TapTap': '5000万+', '优酷': '4亿+', '芒果TV': '2亿+', '搜狗浏览器': '1亿+',
    'QQ浏览器': '3亿+', '腾讯手机管家': '4亿+', '360安全卫士': '5亿+',
    '随手记': '5000万+', '得到': '3000万+', '积目': '2000万+',
    'WeGame': '1亿+', '网易云游戏': '1000万+', '必剪': '3000万+',
    '抖音': '10亿+', 'TikTok': '50亿+', '快手': '8亿+', '小红书': '5亿+', '微视': '2亿+', '西瓜视频': '3亿+',
  };

  const appSizeMap: Record<string, string> = {
    'QQ': '约 200MB', 'TIM': '约 80MB', 'QQ音乐': '约 150MB', '网易云音乐': '约 180MB',
    'Spotify': '约 100MB', 'Steam': '约 250MB', '百度网盘': '约 120MB', '哔哩哔哩': '约 200MB',
    '微信读书': '约 80MB', '知乎': '约 100MB', '多邻国': '约 60MB', 'Trello': '约 50MB',
    '剪映专业版': '约 500MB', 'CapCut': '约 400MB', '石墨文档': '约 30MB', '腾讯文档': '约 40MB',
    'Soul': '约 150MB', 'Obsidian': '约 100MB', 'GIMP': '约 300MB', 'DaVinci Resolve': '约 3GB',
    'Cursor': '约 200MB', 'Signal': '约 80MB', 'Bitwarden': '约 50MB', 'Brave': '约 150MB',
    'Kindle': '约 100MB', 'Epic Games': '约 300MB', 'TapTap': '约 50MB',
    '阿里云盘': '约 100MB', '夸克网盘': '约 80MB', '喜马拉雅': '约 150MB',
    '腾讯视频': '约 200MB', '爱奇艺': '约 180MB', '优酷': '约 160MB', '芒果TV': '约 150MB',
    '搜狗浏览器': '约 100MB', 'QQ浏览器': '约 120MB', '腾讯手机管家': '约 80MB', '360安全卫士': '约 150MB',
    '随手记': '约 60MB', '鲨鱼记账': '约 40MB', '得到': '约 100MB',
    'WeGame': '约 200MB', '网易云游戏': '约 50MB', '必剪': '约 300MB',
    '伊对': '约 100MB', '积目': '约 80MB', '通义灵码': '约 150MB', 'Trae': '约 250MB',
    '酷狗音乐': '约 160MB', 'OnlyOffice': '约 300MB', 'Arc Browser': '约 150MB',
    'Vivaldi': '约 120MB', 'Logseq': '约 100MB', 'Krita': '约 250MB',
    'Shotcut': '约 200MB', 'Inkscape': '约 150MB', 'Simplenote': '约 30MB',
    'Bear': '约 50MB', 'UpNote': '约 40MB', 'Affinity Photo': '约 800MB',
    'Pixelmator Pro': '约 500MB', 'Zed': '约 100MB', 'Warp': '约 150MB',
    'Session': '约 70MB', 'Line': '约 150MB', 'Threema': '约 50MB',
    'ClickUp': '约 100MB', 'Basecamp': '约 80MB', 'Asana': '约 80MB',
    'Linear': '约 60MB', 'MoneyWiz': '约 80MB', 'YNAB': '约 60MB',
    '挖财': '约 70MB', 'Typora': '约 80MB', 'Craft': '约 60MB',
    'Proton VPN': '约 60MB', 'Malwarebytes': '约 200MB',
    'Bumble': '约 100MB', 'Hinge': '约 80MB',
    'Dropbox': '约 100MB', 'OneDrive': '约 80MB',
    '抖音': '约 250MB', 'TikTok': '约 300MB', '快手': '约 200MB', '小红书': '约 180MB', '微视': '约 150MB', '西瓜视频': '约 180MB',
  };

  const versionMap: Record<string, string> = {
    'QQ': '9.9.15', 'TIM': '3.5.0', 'QQ音乐': '13.5.0', '网易云音乐': '9.1.0',
    'Spotify': '8.9.0', 'Steam': '2.10.0', '百度网盘': '12.0.0', '哔哩哔哩': '7.8.0',
    '微信读书': '8.0.0', '知乎': '10.0.0', '多邻国': '5.160.0', 'Trello': '2024.8',
    '剪映专业版': '6.0.0', 'CapCut': '12.0.0', '石墨文档': '3.0.0', '腾讯文档': '3.5.0',
    'Soul': '4.8.0', 'Obsidian': '1.7.0', 'GIMP': '2.10.36', 'DaVinci Resolve': '19.0',
    'Cursor': '0.45.0', 'Signal': '7.20.0', 'Bitwarden': '2024.8.0', 'Brave': '1.70.0',
    'Kindle': '8.0.0', 'Epic Games': '15.0.0', 'TapTap': '3.0.0', '阿里云盘': '6.0.0',
    '喜马拉雅': '9.0.0', '腾讯视频': '11.0.0', '爱奇艺': '14.0.0', '优酷': '11.0.0',
    '搜狗浏览器': '12.0.0', 'QQ浏览器': '13.0.0', '腾讯手机管家': '15.0.0', '360安全卫士': '15.0.0',
    '随手记': '10.0.0', '得到': '8.0.0', 'WeGame': '5.0.0', '必剪': '3.0.0',
    '夸克网盘': '5.0.0', 'OnlyOffice': '8.0.0', 'Arc Browser': '1.50.0', 'Vivaldi': '6.8.0',
    'Logseq': '0.10.0', 'Krita': '5.2.0', 'Shotcut': '24.0.0', 'Inkscape': '1.4.0',
    'Affinity Photo': '2.5.0', 'Zed': '0.160.0', 'Warp': '0.2024.0',
    'Line': '14.0.0', 'ClickUp': '3.0.0', 'Asana': '6.0.0', 'Linear': '1.0.0',
    'YNAB': '4.0.0', 'Typora': '1.9.0', 'Craft': '2.0.0', 'Proton VPN': '4.0.0',
    'Malwarebytes': '5.0.0', 'Dropbox': '200.0.0', 'OneDrive': '24.0.0',
    '芒果TV': '8.0.0', '网易云游戏': '3.0.0',
    '通义灵码': '2.0.0', 'Trae': '1.0.0', '酷狗音乐': '12.0.0',
    '积目': '5.0.0', '伊对': '4.0.0', '鲨鱼记账': '4.0.0', '挖财': '9.0.0',
    'Pixelmator Pro': '3.5.0', 'Simplenote': '2.0.0', 'Bear': '2.0.0', 'UpNote': '8.0.0',
    'Session': '2.0.0', 'Threema': '5.0.0', 'Basecamp': '4.0.0', 'MoneyWiz': '4.0.0',
    'Bumble': '6.0.0', 'Hinge': '8.0.0',
    '抖音': '28.0.0', 'TikTok': '36.0.0', '快手': '12.0.0', '小红书': '8.0.0', '微视': '8.0.0', '西瓜视频': '8.0.0',
  };

  const pros = categoryPros[cat] || ['功能实用，满足日常需求', '用户体验良好，操作便捷', '持续更新维护', '社区支持活跃'];
  const cons = categoryCons[cat] || ['部分功能有学习成本', '高级功能可能需付费', '对网络环境有一定依赖'];
  const reqs = categoryReqs[cat] || ['操作系统：Windows 10+ / macOS 11+', '内存：4GB 以上', '存储空间：200MB 可用空间'];
  const developer = developerMap[name] || `${name} 开发团队`;
  const rating = ratingMap[name] || (isFree ? 4.3 : isFreemium ? 4.2 : isOneTime ? 4.4 : 4.1);
  const reviewCount = reviewCountMap[name] || Math.floor(Math.random() * 500000) + 10000;
  const downloadCount = downloadCountMap[name] || `${Math.floor(Math.random() * 5000) + 100}万+`;
  const appSize = appSizeMap[name] || '约 100MB';
  const version = versionMap[name] || '1.0.0';
  const isOpenSource = openSourceSoftware.has(name);
  const hasAds = hasAdsSoftware.has(name);
  const caps = capabilitiesMap[name] || {
    usability: rating - 0.1,
    functionality: rating - 0.2,
    security: rating - 0.1,
    valueForMoney: isFree ? 4.5 : 4.0,
    designQuality: rating - 0.2,
  };

  const tags = [cat];
  if (isFree || isFreemium) tags.push('免费');
  if (isOpenSource) tags.push('开源');
  if (ws.platform.includes('Windows')) tags.push('Windows');
  if (ws.platform.includes('iOS') || ws.platform.includes('Android')) tags.push('移动端');

  return {
    id: ws.id,
    name: ws.name,
    logo: '',
    shortDescription: ws.description,
    description: ws.description + '。该软件深受用户好评，在' + cat + '领域具有较高的市场占有率。',
    platform: ws.platform as Platform[],
    category: ws.category as Category,
    tags,
    price: ws.price as any,
    priceValue: isFree ? '免费' : isFreemium ? '免费（含内购）' : isSub ? '¥30/月' : isOneTime ? '¥198' : '¥198',
    hasAds,
    rating: Math.round(rating * 10) / 10,
    reviewCount,
    releaseDate: '2024-01-01',
    lastUpdateDate: '2024-06-01',
    developer,
    version,
    downloadCount,
    downloadLink: ws.url,
    officialSite: ws.url,
    appSize,
    systemRequirements: reqs,
    screenshots: [],
    pros,
    cons,
    requiresVPN: false,
    openSource: isOpenSource,
    capabilities: {
      usability: Math.round(caps.usability * 10) / 10,
      functionality: Math.round(caps.functionality * 10) / 10,
      security: Math.round(caps.security * 10) / 10,
      valueForMoney: Math.round(caps.valueForMoney * 10) / 10,
      designQuality: Math.round(caps.designQuality * 10) / 10,
    },
    alternatives: [],
  };
}

const SUGGESTIONS = [
  '有哪些类似Photoshop的免费软件？',
  '推荐适合大学生的免费笔记工具',
  '帮我找一个简单好用的视频剪辑软件',
  '有没有适合团队的免费项目管理工具？',
  '推荐编程开发必备的编辑器',
  '找一款安全的密码管理工具',
];

export default function AISearchDialog({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'ai',
      content: '你好！我是 SoftChoice AI 助手 🤖\n\n你可以用自然语言描述你的需求，我会从软件库中帮你找到最合适的软件。\n\n如果软件库中没有，我会帮你联网搜索，找到后你可以一键添加到软件库中。\n\n比如：\n• "帮我找一个免费的PS替代品"\n• "适合iPad做笔记的软件有哪些"\n• "推荐简单好用的视频剪辑工具"',
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isWebSearching, setIsWebSearching] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { addUserSoftware } = useStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking, isWebSearching]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = (query: string) => {
    const q = query.trim();
    if (!q || isThinking) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setIsThinking(true);

    setTimeout(() => {
      const { results, reply, noResults } = matchSoftware(q);
      setMessages((prev) => [...prev, { role: 'ai', content: reply, results }]);
      setIsThinking(false);
    }, 800 + Math.random() * 600);
  };

  const handleWebSearch = async () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    setIsWebSearching(true);
    setMessages((prev) => [...prev, { role: 'ai', content: '🔍 正在联网搜索中，请稍候...', isWebSearch: true }]);

    const webResults = await fetchWebSoftware(lastUserMsg.content);
    setMessages((prev) => {
      const updated = prev.filter((m) => !m.isWebSearch);
      return [...updated, {
        role: 'ai',
        content: `🌐 联网搜索完成！为你找到 ${webResults.length} 款相关软件，点击"添加到软件库"即可收录：`,
        webResults,
      }];
    });
    setIsWebSearching(false);
  };

  const handleAddToLibrary = (ws: WebSoftware) => {
    const software = webSoftwareToAppSoftware(ws);
    addUserSoftware(software);
    setAddedIds((prev) => new Set(prev).add(ws.id));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] max-h-[700px] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-primary-50 to-accent-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white text-lg">🤖</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">AI 智能推荐</h3>
              <p className="text-xs text-gray-500">用对话发现最适合你的软件</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-primary-500 text-white rounded-br-md'
                      : 'bg-gray-100 text-gray-700 rounded-bl-md'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.results && msg.results.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.results.map((sw) => (
                      <SoftwareCard key={sw.id} software={sw} showCompare={false} />
                    ))}
                    <button
                      onClick={() => {
                        const category = msg.results![0]?.category;
                        if (category) {
                          navigate(`/list?category=${encodeURIComponent(category)}`);
                        } else {
                          navigate('/list');
                        }
                        onClose();
                      }}
                      className="text-xs text-primary-500 hover:text-primary-600 font-medium mt-1"
                    >
                      查看更多结果 →
                    </button>
                  </div>
                )}

                {msg.results && msg.results.length === 0 && !msg.webResults && (
                  <button
                    onClick={handleWebSearch}
                    disabled={isWebSearching}
                    className="mt-3 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl text-sm font-medium
                             hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 disabled:opacity-50"
                  >
                    <span>🌐</span>
                    <span>联网搜索</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                )}

                {msg.webResults && msg.webResults.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.webResults.map((ws) => {
                      const isAdded = addedIds.has(ws.id);
                      return (
                        <div
                          key={ws.id}
                          className="bg-white border border-gray-200 rounded-xl p-3 hover:border-blue-200 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm text-gray-900">{ws.name}</h4>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{ws.description}</p>
                              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                <span className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">{ws.category}</span>
                                <span className="text-xs px-1.5 py-0.5 bg-green-50 text-green-600 rounded">{ws.price}</span>
                                {ws.platform.slice(0, 2).map((p) => (
                                  <span key={p} className="text-xs text-gray-400">{p}</span>
                                ))}
                              </div>
                            </div>
                            <button
                              onClick={() => handleAddToLibrary(ws)}
                              disabled={isAdded}
                              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isAdded
                                  ? 'bg-green-50 text-green-600 cursor-default'
                                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                              }`}
                            >
                              {isAdded ? '✓ 已添加' : '+ 添加到软件库'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {(isThinking || isWebSearching) && (
            <div className="flex justify-start">
              <div className="bg-gray-100 px-4 py-2.5 rounded-2xl rounded-bl-md">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="px-5 pb-2 flex flex-wrap gap-1.5">
            {SUGGESTIONS.slice(0, 4).map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s)}
                className="text-xs px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-full border border-gray-200 transition-colors"
              >
                {s.length > 18 ? s.slice(0, 18) + '...' : s}
              </button>
            ))}
          </div>
        )}

        <div className="px-5 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="描述你的需求，如：找一个适合学生的免费笔记软件..."
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm
                       focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                       transition-all duration-200"
              disabled={isThinking || isWebSearching}
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || isThinking || isWebSearching}
              className="btn-primary text-sm py-2.5 px-4 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed self-center"
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { softwareList } from '@/data/software';
import { useStore } from '@/store/useStore';
import { aiAPI } from '@/api';
import { Software } from '@/types';
import SoftwareCard from '@/components/SoftwareCard';

interface Message {
  role: 'user' | 'ai';
  content: string;
  results?: Software[];
}

function matchSoftware(query: string, extraSoftware: Software[] = []): { results: Software[]; reply: string; noResults: boolean } {
  const q = query.toLowerCase().trim();
  const keywords = q.split(/[\s,，、。！？]+/).filter(Boolean);
  const allSoftware = [...softwareList, ...extraSoftware];

  const genericWords = ['软件', 'app', '应用', '推荐', '什么', '哪个', '好', '免费', '最好', '有哪些', '找一个', '帮我', '工具', '替代', '类似', '除了', '怎么', '如何', '怎样', '有没有', '介绍', '哪个好', '比较好', '排行榜'];
  const hasGenericWord = genericWords.some((w) => q.includes(w));
  const isShortQuery = q.length <= 10;
  const nameMatchCount = allSoftware.filter((sw) => {
    const nameLower = sw.name.toLowerCase();
    return nameLower.includes(q) || (nameLower.length >= 2 && q.includes(nameLower));
  }).length;

  if (!hasGenericWord && isShortQuery && nameMatchCount === 0) {
    return {
      results: [],
      reply: `软件库中没有找到"${query}"，请尝试使用其他关键词搜索。`,
      noResults: true,
    };
  }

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
    'AI工具': ['ai', '人工智能', '大模型', 'gpt', 'chatgpt', 'copilot', '智能助手', '机器学习', '深度学习', 'llm', 'claude', 'kimi', '文心一言', '通义千问', '豆包', 'ai助手', 'ai对话', 'ai聊天'],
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
  let bestMatchCount = 0;
  for (const [cat, hints] of Object.entries(categoryMap)) {
    const matchCount = hints.filter((h) => q.includes(h)).length;
    if (matchCount > bestMatchCount) {
      categoryHint = cat;
      bestMatchCount = matchCount;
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
    for (const sw of allSoftware) {
      const nameLower = sw.name.toLowerCase();
      if (q.includes(nameLower) || q.toLowerCase().includes(nameLower) || sw.tags.some((t) => q.toLowerCase().includes(t.toLowerCase()))) {
        targetSoftware = sw;
        break;
      }
    }
  }

  let scored = allSoftware.map((sw) => {
    let score = 0;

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
    reply = '抱歉，软件库中没有找到与你的需求匹配的软件。\n\n请尝试使用更具体的关键词进行搜索。';
  } else if (targetSoftware) {
    reply = `我为你找到了 ${topResults.length} 款可以替代 ${targetSoftware.name} 的软件：`;
  } else if (categoryHint) {
    reply = `在"${categoryHint}"分类中，为你推荐以下 ${topResults.length} 款软件：`;
  } else {
    reply = `根据你的需求，为你推荐以下 ${topResults.length} 款软件：`;
  }

  return { results: topResults, reply, noResults };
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
      content: '你好！我是 SoftChoice AI 助手 🤖\n\n你可以用自然语言描述你的需求，我会从软件库中帮你找到最合适的软件。\n\n比如：\n• "帮我找一个免费的PS替代品"\n• "适合iPad做笔记的软件有哪些"\n• "推荐简单好用的视频剪辑工具"',
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { userSoftwares } = useStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async (query: string) => {
    const q = query.trim();
    if (!q || isThinking) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setIsThinking(true);

    const localResult = matchSoftware(q, userSoftwares);
    let reply = localResult.reply;

    try {
      const result = await aiAPI.chat(q);
      if (result.success && result.data?.content) {
        reply = result.data.content;
      }
    } catch {
      // 后端 AI 不可用时回退到本地匹配结果
    }

    setMessages((prev) => [...prev, { role: 'ai', content: reply, results: localResult.results }]);
    setIsThinking(false);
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
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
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
                        className="text-xs text-primary-500 hover:text-primary-600 font-medium"
                      >
                        查看更多结果 →
                      </button>
                    </div>
                  </div>
                )}


              </div>
            </div>
          ))}
          {isThinking && (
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
              disabled={isThinking}
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim() || isThinking}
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
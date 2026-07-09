import { useState, useContext } from 'react';
import { DarkModeContext } from '@/App';

interface Props {
  onBack: () => void;
}

export default function SettingsPage({ onBack }: Props) {
  const { darkMode, setDarkMode } = useContext(DarkModeContext);
  const [notifications, setNotifications] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const settingsGroups = [
    {
      title: '通用设置',
      items: [
        {
          icon: '🔔',
          label: '消息通知',
          description: '接收软件更新和推荐通知',
          type: 'toggle' as const,
          value: notifications,
          onChange: () => setNotifications(!notifications),
        },
        {
          icon: '🌙',
          label: '深色模式',
          description: '切换深色/浅色主题',
          type: 'toggle' as const,
          value: darkMode,
          onChange: () => setDarkMode(!darkMode),
        },
        {
          icon: '🔄',
          label: '自动刷新',
          description: '自动更新软件数据',
          type: 'toggle' as const,
          value: autoRefresh,
          onChange: () => setAutoRefresh(!autoRefresh),
        },
      ],
    },
    {
      title: '关于',
      items: [
        {
          icon: '📱',
          label: '版本信息',
          description: 'SoftChoice v1.0.0',
          type: 'text' as const,
        },
        {
          icon: '📜',
          label: '用户协议',
          description: '查看用户服务协议',
          type: 'link' as const,
        },
        {
          icon: '🔒',
          label: '隐私政策',
          description: '查看隐私保护政策',
          type: 'link' as const,
        },
      ],
    },
  ];

  const renderToggle = (value: boolean, onChange: () => void) => (
    <button
      onClick={onChange}
      className={`w-12 h-6 rounded-full transition-all ${
        value ? 'bg-blue-500' : 'bg-gray-300'
      }`}
    >
      <div
        className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform ${
          value ? 'translate-x-6' : 'translate-x-0.5'
        }`}
      />
    </button>
  );

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 flex items-center gap-4 ${darkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-100'}`}>
        <button
          onClick={onBack}
          className={`w-8 h-8 flex items-center justify-center ${darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <span className="text-xl">←</span>
        </button>
        <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>设置</span>
      </header>

      <div className="px-4 py-4">
        {settingsGroups.map((group) => (
          <div key={group.title} className="mb-6">
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              {group.title}
            </h3>
            <div className={`rounded-2xl shadow-sm overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
              {group.items.map((item, index) => {
                const isAboutGroup = group.title === '关于';
                return (
                  <div
                    key={item.label}
                    className={`w-full flex items-center gap-4 px-4 py-4 ${
                      index !== group.items.length - 1 ? (darkMode ? 'border-b border-gray-700' : 'border-b border-gray-50') : ''
                    } ${!isAboutGroup && item.type !== 'toggle' ? `cursor-pointer hover:bg-gray-50 transition-colors ${darkMode ? 'hover:bg-gray-700' : ''}` : ''}`}
                    onClick={() => !isAboutGroup && item.type === 'link' && alert(`${item.label}功能开发中`)}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <div className="flex-1 text-left">
                      <span className={`font-medium ${isAboutGroup ? (darkMode ? 'text-gray-400' : 'text-gray-600') : (darkMode ? 'text-gray-200' : 'text-gray-700')}`}>{item.label}</span>
                      <p className={`text-xs mt-0.5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{item.description}</p>
                    </div>
                    {item.type === 'toggle' && (
                      renderToggle(item.value, item.onChange!)
                    )}
                    {!isAboutGroup && item.type === 'link' && (
                      <span className={darkMode ? 'text-gray-500' : 'text-gray-300'}>›</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
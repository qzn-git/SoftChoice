import { useState } from 'react';
import { useStore } from '../store/useStore';

interface Props {
  onBack: () => void;
}

export default function FeedbackPage({ onBack }: Props) {
  const [type, setType] = useState('bug');
  const [content, setContent] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const submitFeedback = useStore((state) => state.submitFeedback);

  const handleSubmit = () => {
    setError('');
    const result = submitFeedback(type, content, email);
    if (result.success) {
      setSubmitted(true);
      setTimeout(() => {
        onBack();
      }, 2000);
    } else {
      setError(result.message);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">反馈提交成功</h3>
        <p className="text-gray-500">感谢您的反馈，我们会尽快处理</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="sticky top-0 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 z-40 flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700"
        >
          <span className="text-xl">←</span>
        </button>
        <span className="font-semibold text-gray-900">反馈建议</span>
      </header>

      <div className="px-4 py-4">
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">反馈类型</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'bug', label: 'Bug', icon: '🐛' },
                { id: 'feature', label: '功能', icon: '✨' },
                { id: 'suggest', label: '建议', icon: '💡' },
                { id: 'other', label: '其他', icon: '📝' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setType(item.id)}
                  className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    type === item.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <span className="block text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">反馈内容</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请详细描述您的问题或建议..."
              className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
            />
          </div>

          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">联系方式（选填）</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="您的邮箱地址"
              className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className={`w-full py-3 rounded-xl text-sm font-medium transition-all ${
              content.trim()
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            提交反馈
          </button>
        </div>
      </div>
    </div>
  );
}